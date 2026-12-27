import { randomUUID } from "node:crypto";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { generateAmbientScore } from "@/lib/ambient-score";
import { frenchVoices, synthesizeFrenchVoice, type FrenchVoice } from "@/lib/local-audio";
import { FPS, MAX_CUSTOM_DURATION_SECONDS, MIN_CUSTOM_DURATION_SECONDS } from "@/lib/video-settings";
import { denyStudioAccess } from "@/lib/studio-auth.mjs";

export const maxDuration = 300;

type AudioRequest = {
  text: string;
  voice: FrenchVoice;
  durationSeconds: number;
};

function isAudioRequest(value: unknown): value is AudioRequest {
  if (!value || typeof value !== "object") return false;
  const request = value as Record<string, unknown>;

  return (
    typeof request.text === "string" &&
    request.text.trim().length > 2 &&
    request.text.length <= 5_000 &&
    frenchVoices.some((voice) => voice === request.voice) &&
    typeof request.durationSeconds === "number" &&
    Number.isInteger(request.durationSeconds) &&
    Number(request.durationSeconds) >= MIN_CUSTOM_DURATION_SECONDS &&
    Number(request.durationSeconds) <= MAX_CUSTOM_DURATION_SECONDS
  );
}

export async function POST(request: Request) {
  const denied = denyStudioAccess(request);
  if (denied) return denied;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Le format de la demande audio est invalide." }, { status: 400 });
  }
  if (!isAudioRequest(body)) {
    return Response.json(
      { error: "Le texte, la voix ou la durée de la prévisualisation est invalide." },
      { status: 400 },
    );
  }
  if (process.platform !== "darwin") {
    return Response.json(
      { error: "La voix locale et afconvert nécessitent macOS ; aucune voix distante n'est utilisée." },
      { status: 501 },
    );
  }

  const runtimeDir = path.join(process.cwd(), "public", "zadar-runtime");
  const id = randomUUID();
  const voiceFile = path.join(runtimeDir, `preview-${id}-voice.wav`);
  const musicFile = path.join(runtimeDir, `preview-${id}-score.wav`);

  try {
    await mkdir(runtimeDir, { recursive: true });
    const voiceDurationSeconds = await synthesizeFrenchVoice(
      body.text.trim(),
      body.voice,
      voiceFile,
    );
    if (voiceDurationSeconds > body.durationSeconds + 0.25) {
      await rm(voiceFile, { force: true });
      return Response.json(
        {
          error: `La narration dure ${voiceDurationSeconds.toFixed(1)} s et dépasse le film de ${body.durationSeconds} s.`,
        },
        { status: 400 },
      );
    }

    await generateAmbientScore(body.durationSeconds, musicFile);
    return Response.json({
      voicePath: `/api/audio-file/${path.basename(voiceFile)}`,
      musicPath: `/api/audio-file/${path.basename(musicFile)}`,
      voiceDurationSeconds,
      voiceDurationInFrames: Math.ceil(voiceDurationSeconds * FPS),
      durationSeconds: body.durationSeconds,
    });
  } catch (error) {
    await Promise.all([
      rm(voiceFile, { force: true }),
      rm(musicFile, { force: true }),
    ]);
    const detail = error instanceof Error ? error.message : "Erreur locale inconnue.";
    return Response.json(
      { error: `Impossible de préparer la voix et le thème local : ${detail}` },
      { status: 500 },
    );
  }
}
