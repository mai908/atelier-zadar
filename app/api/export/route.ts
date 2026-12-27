import { randomUUID } from "node:crypto";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import type {
  FilmDurationSetting,
  FilmFormat,
  FilmMedia,
  FilmStyle,
  MediaAsset,
} from "@/lib/media-types";
import { frenchVoices, synthesizeFrenchVoice, type FrenchVoice } from "@/lib/local-audio";
import { generateAmbientScore } from "@/lib/ambient-score";
import { getFilmDurationFrames, getFilmDurationSeconds, FPS } from "@/lib/video-settings";
import { verifyRenderedAudio } from "@/lib/video-verification";
import { filmStyles } from "@/lib/project-model";
import { readProjectState } from "@/lib/project-storage";
import { denyStudioAccess } from "@/lib/studio-auth.mjs";

const validDurations = new Set<FilmDurationSetting>([30, 45, 60, "auto", "custom"]);
const validFormats = new Set<FilmFormat>(["landscape", "portrait"]);

export const maxDuration = 300;

type ExportRequest = {
  duration: FilmDurationSetting;
  customDurationSeconds?: number;
  format: FilmFormat;
  projectId: string;
  mediaIds: string[];
  narration: string;
  voice: FrenchVoice;
  voiceVolume: number;
  musicVolume: number;
  style: FilmStyle;
};

function isExportRequest(value: unknown): value is ExportRequest {
  if (!value || typeof value !== "object") return false;
  const request = value as Record<string, unknown>;

  return (
    validDurations.has(request.duration as FilmDurationSetting) &&
    validFormats.has(request.format as FilmFormat) &&
    typeof request.projectId === "string" &&
    Array.isArray(request.mediaIds) &&
    request.mediaIds.length > 0 &&
    request.mediaIds.every((id) => typeof id === "string") &&
    typeof request.narration === "string" &&
    request.narration.trim().length > 2 &&
    request.narration.length <= 5_000 &&
    frenchVoices.some((voice) => voice === request.voice) &&
    typeof request.voiceVolume === "number" &&
    request.voiceVolume >= 0 &&
    request.voiceVolume <= 1 &&
    typeof request.musicVolume === "number" &&
    request.musicVolume >= 0 &&
    request.musicVolume <= 1 &&
    request.voiceVolume + request.musicVolume > 0 &&
    filmStyles.some((style) => style.id === request.style) &&
    (request.customDurationSeconds === undefined ||
      (typeof request.customDurationSeconds === "number" &&
        Number.isInteger(request.customDurationSeconds) &&
        Number(request.customDurationSeconds) >= 30 &&
        Number(request.customDurationSeconds) <= 60))
  );
}

function buildFilmMedia(assets: MediaAsset[], selectedIds: Set<string>): FilmMedia[] {
  const pairedAfter = new Set(
    assets
      .filter(
        (asset) =>
          asset.stage === "before" &&
          asset.comparisonAssetId &&
          selectedIds.has(asset.comparisonAssetId),
      )
      .map((asset) => asset.comparisonAssetId as string),
  );

  return assets
    .filter((asset) => !pairedAfter.has(asset.id))
    .map((asset) => {
      const after = asset.comparisonAssetId
        ? assets.find((candidate) => candidate.id === asset.comparisonAssetId)
        : undefined;
      return {
        path: asset.path,
        kind: asset.kind,
        stage: asset.stage,
        captureDate: asset.captureDate,
        ...(after && selectedIds.has(after.id) ? { comparePath: after.path } : {}),
      };
    });
}

export async function POST(request: Request) {
  const denied = denyStudioAccess(request);
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Le format de la demande est invalide." }, { status: 400 });
  }

  if (!isExportRequest(body)) {
    return Response.json(
      { error: "Choisissez un projet, une durée, un format, des médias et un mixage audio valides." },
      { status: 400 },
    );
  }

  const { manifest } = await readProjectState();
  const project = manifest.projects.find((item) => item.id === body.projectId);
  if (!project) {
    return Response.json({ error: "Le projet demandé n'existe pas." }, { status: 404 });
  }
  if (project.category !== "project" || !project.approved) {
    return Response.json(
      { error: "L’export est réservé aux projets de réalisation explicitement approuvés." },
      { status: 403 },
    );
  }

  const uniqueIds = [...new Set(body.mediaIds)];
  const assetsById = new Map(manifest.assets.map((asset) => [asset.id, asset]));
  const projectAssetIds = new Set(project.assetIds);
  const selectedAssets = uniqueIds
    .map((id) => assetsById.get(id))
    .filter((asset): asset is MediaAsset => asset !== undefined && asset.renderable);

  if (
    selectedAssets.length !== uniqueIds.length ||
    selectedAssets.some((asset) => !projectAssetIds.has(asset.id))
  ) {
    return Response.json(
      { error: "La sélection contient un média absent, inexploitable ou appartenant à un autre projet." },
      { status: 400 },
    );
  }
  if (!manifest.logoPath) {
    return Response.json({ error: "Le logo ZADAR n'a pas été détecté dans le dossier public." }, { status: 500 });
  }
  if (process.platform !== "darwin") {
    return Response.json(
      { error: "La voix locale française nécessite macOS et la commande say." },
      { status: 501 },
    );
  }

  let durationSeconds: number;
  try {
    durationSeconds = getFilmDurationSeconds(
      body.duration,
      selectedAssets.length,
      body.customDurationSeconds,
    );
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "La durée demandée est invalide." },
      { status: 400 },
    );
  }

  if (body.voiceVolume + body.musicVolume <= 0) {
    return Response.json({ error: "Activez la voix ou la musique avant l'export." }, { status: 400 });
  }

  const publicDir = path.join(process.cwd(), "public");
  const runtimeDir = path.join(publicDir, "zadar-runtime");
  const bundleDir = await mkdtemp(path.join(os.tmpdir(), "zadar-remotion-"));
  const id = randomUUID();
  const voiceFile = path.join(runtimeDir, `${id}-voice.wav`);
  const musicFile = path.join(runtimeDir, `${id}-score.wav`);
  const exportDir = path.join(publicDir, "exports");
  const outputFile = path.join(exportDir, `zadar-film-${id}.mp4`);

  try {
    await mkdir(runtimeDir, { recursive: true });
    await mkdir(exportDir, { recursive: true });
    const voiceDurationSeconds = await synthesizeFrenchVoice(body.narration.trim(), body.voice, voiceFile);
    if (voiceDurationSeconds > durationSeconds + 0.25) {
      return Response.json(
        {
          error: `La narration dure ${voiceDurationSeconds.toFixed(1)} s et dépasse le film de ${durationSeconds} s.`,
        },
        { status: 400 },
      );
    }

    await generateAmbientScore(durationSeconds, musicFile);

    const serveUrl = await bundle(
      path.join(process.cwd(), "remotion", "index.tsx"),
      () => undefined,
      {
        outDir: path.join(bundleDir, "bundle"),
        rootDir: process.cwd(),
        publicDir,
        symlinkPublicDir: true,
        enableCaching: false,
      },
    );
    const compositionId =
      body.duration === "auto" || body.duration === "custom"
        ? `Zadar-dynamic-${body.format}`
        : `Zadar-${body.duration}-${body.format}`;
    const inputProps = {
      media: buildFilmMedia(selectedAssets, new Set(uniqueIds)),
      voicePath: `zadar-runtime/${path.basename(voiceFile)}`,
      musicPath: `zadar-runtime/${path.basename(musicFile)}`,
      voiceDurationInFrames: Math.ceil(voiceDurationSeconds * FPS),
      voiceVolume: body.voiceVolume,
      musicVolume: body.musicVolume,
      logoPath: manifest.logoPath,
      projectName: project.name,
      style: body.style,
      durationInFrames: getFilmDurationFrames(body.duration, selectedAssets.length, body.customDurationSeconds),
    };
    const composition = await selectComposition({ serveUrl, id: compositionId, inputProps });

    await renderMedia({
      serveUrl,
      composition,
      inputProps,
      codec: "h264",
      crf: 19,
      audioCodec: "aac",
      audioBitrate: "192k",
      outputLocation: outputFile,
      overwrite: false,
      concurrency: 2,
    });

    const audioVerification = await verifyRenderedAudio(outputFile, durationSeconds);
    return Response.json({
      url: `/exports/${path.basename(outputFile)}`,
      filename: path.basename(outputFile),
      duration: durationSeconds,
      format: body.format,
      mediaCount: selectedAssets.length,
      audioVerification,
    });
  } catch (error) {
    await rm(outputFile, { force: true });
    const detail = error instanceof Error ? error.message : "Erreur inconnue pendant le rendu.";
    return Response.json(
      { error: `Le rendu ou la vérification FFmpeg a échoué : ${detail}` },
      { status: 500 },
    );
  } finally {
    await Promise.all([
      rm(bundleDir, { recursive: true, force: true }),
      rm(voiceFile, { force: true }),
      rm(musicFile, { force: true }),
    ]);
  }
}
