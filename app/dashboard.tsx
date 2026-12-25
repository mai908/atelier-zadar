"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { filmStyles, projectStages, captureInfo } from "@/lib/project-model";
import { narrationByCategory } from "@/lib/story";
import { FPS, getFilmDurationSeconds } from "@/lib/video-settings";
import type {
  FilmDurationSetting,
  FilmFormat,
  FilmStyle,
  MediaAsset,
  MediaManifest,
  MediaProject,
  ProjectCategory,
} from "@/lib/media-types";

const FilmPlayer = dynamic(() => import("@/components/FilmPlayer"), {
  ssr: false,
  loading: () => <div className="empty-preview"><span>✦</span><p>Préparation de la salle de montage…</p></div>,
});

const durationOptions: Array<{ value: FilmDurationSetting; title: string; caption: string }> = [
  { value: 30, title: "30 s", caption: "TEASER" },
  { value: 45, title: "45 s", caption: "SIGNATURE" },
  { value: 60, title: "60 s", caption: "MANIFESTE" },
  { value: "auto", title: "Auto", caption: "PROJET COMPLET" },
];
const voiceOptions = ["Marie"] as const;
type VoiceName = (typeof voiceOptions)[number];
type AudioTracks = {
  voicePath: string;
  musicPath: string;
  voiceDurationInFrames: number;
  audioKey: string;
};

function mediaUrl(assetPath: string) {
  return `/${assetPath.split("/").map(encodeURIComponent).join("/")}`;
}

function formatBytes(bytes: number) {
  if (bytes < 1_000_000) return `${Math.round(bytes / 1_000)} Ko`;
  return `${(bytes / 1_000_000).toFixed(1)} Mo`;
}

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function chronological(assets: MediaAsset[]) {
  return assets.toSorted((left, right) => {
    const leftDate = captureInfo(left.path).sortKey ?? "9999";
    const rightDate = captureInfo(right.path).sortKey ?? "9999";
    return leftDate.localeCompare(rightDate, "fr") || left.name.localeCompare(right.name, "fr");
  });
}

function defaultMediaIds(project: MediaProject, manifest: MediaManifest) {
  const assetsById = new Map(manifest.assets.map((asset) => [asset.id, asset]));
  const assets = project.assetIds
    .map((id) => assetsById.get(id))
    .filter((asset): asset is MediaAsset => asset !== undefined && asset.renderable)
    .filter((asset) => project.category === "brand" ? asset.representative : !asset.duplicateOf);
  return chronological(assets).map((asset) => asset.id);
}

export default function Dashboard({ manifest: initialManifest }: { manifest: MediaManifest }) {
  const firstCandidate = initialManifest.projects.find((project) => project.category === "project");
  const [manifest, setManifest] = useState(initialManifest);
  const [category, setCategory] = useState<ProjectCategory>("project");
  const [projectId, setProjectId] = useState(firstCandidate?.id ?? "brand");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [duration, setDuration] = useState<FilmDurationSetting>("auto");
  const [customDuration, setCustomDuration] = useState(60);
  const [format, setFormat] = useState<FilmFormat>("landscape");
  const [style, setStyle] = useState<FilmStyle>("luxury");
  const [search, setSearch] = useState("");
  const [showAllMedia, setShowAllMedia] = useState(false);
  const [inspectedId, setInspectedId] = useState("");
  const [projectNameDraft, setProjectNameDraft] = useState("");
  const [newProjectName, setNewProjectName] = useState("");
  const [projectMessage, setProjectMessage] = useState("");
  const [narration, setNarration] = useState(narrationByCategory.project);
  const [voice, setVoice] = useState<VoiceName>("Marie");
  const [voiceVolume, setVoiceVolume] = useState(0.9);
  const [musicVolume, setMusicVolume] = useState(0.55);
  const [audioTracks, setAudioTracks] = useState<AudioTracks | null>(null);
  const [audioStatus, setAudioStatus] = useState("Préparation du mixage local…");
  const [audioRefresh, setAudioRefresh] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState("");
  const [exportUrl, setExportUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [beforeId, setBeforeId] = useState("");
  const [afterId, setAfterId] = useState("");
  const [mergeTargets, setMergeTargets] = useState<Record<string, string>>({});
  const dragId = useRef<string | null>(null);

  const activeProject = manifest.projects.find((project) => project.id === projectId) ??
    manifest.projects.find((project) => project.category === "project") ??
    manifest.projects.find((project) => project.id === "brand")!;
  const selectableProjects = manifest.projects.filter((project) => project.category === "project");
  const projectAssets = useMemo(() => {
    const members = new Set(activeProject.assetIds);
    return manifest.assets.filter((asset) => members.has(asset.id));
  }, [activeProject.assetIds, manifest.assets]);
  const selectableAssets = useMemo(
    () => manifest.assets.filter((asset) => asset.renderable),
    [manifest.assets],
  );
  const selectedAssets = useMemo(() => {
    const byId = new Map(selectableAssets.map((asset) => [asset.id, asset]));
    return selectedIds.map((id) => byId.get(id)).filter((asset): asset is MediaAsset => asset !== undefined);
  }, [selectableAssets, selectedIds]);
  const inspectedAsset = manifest.assets.find((asset) => asset.id === inspectedId) ?? null;
  const libraryAssets = showAllMedia ? manifest.assets : projectAssets;
  const filteredAssets = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase("fr");
    return chronological(libraryAssets.filter((asset) => {
      if (!needle) return true;
      return `${asset.name} ${asset.path}`.toLocaleLowerCase("fr").includes(needle);
    }));
  }, [libraryAssets, search]);
  const candidateImages = chronological(
    projectAssets.filter((asset) => asset.renderable && asset.kind === "image"),
  );
  const beforeAsset = candidateImages.find((asset) => asset.id === beforeId);
  const comparisonCandidates = beforeAsset
    ? candidateImages.filter((asset) => asset.id !== beforeId && asset.projectId === beforeAsset.projectId)
    : [];

  let durationSeconds = 30;
  let durationError = "";
  try {
    durationSeconds = getFilmDurationSeconds(duration, selectedAssets.length, customDuration);
  } catch (error) {
    durationError = error instanceof Error ? error.message : "La durée est invalide.";
  }
  const durationInFrames = durationSeconds * FPS;
  const compositionWidth = format === "landscape" ? 1920 : 1080;
  const compositionHeight = format === "landscape" ? 1080 : 1920;
  const audioKey = `${narration}\u0000${voice}\u0000${durationSeconds}`;
  const audioReady = audioTracks?.audioKey === audioKey;
  const assetsById = new Map(selectedAssets.map((asset) => [asset.id, asset]));
  const pairedAfterIds = new Set(
    selectedAssets
      .filter((asset) => asset.comparisonAssetId && assetsById.has(asset.comparisonAssetId))
      .map((asset) => asset.comparisonAssetId!),
  );
  const filmMedia = selectedAssets
    .filter((asset) => !pairedAfterIds.has(asset.id))
    .map((asset) => {
      const after = asset.comparisonAssetId ? assetsById.get(asset.comparisonAssetId) : undefined;
      return {
        path: asset.path,
        kind: asset.kind,
        stage: asset.stage,
        captureDate: asset.captureDate,
        ...(after ? { comparePath: after.path } : {}),
      };
    });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/media", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("La médiathèque n’a pas pu être actualisée.");
        return (await response.json()) as MediaManifest;
      })
      .then((freshManifest) => {
        if (cancelled) return;
        setManifest(freshManifest);
        if (!freshManifest.projects.some((project) => project.id === projectId)) {
          setProjectId(freshManifest.projects.find((project) => project.category === "project")?.id ?? "brand");
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setProjectMessage(error instanceof Error ? error.message : "Erreur de lecture de la médiathèque.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [projectId]);

  useEffect(() => {
    if (!activeProject.approved || activeProject.category !== "project") {
      return;
    }
    if (durationError) {
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setAudioStatus("Génération locale de la voix et du thème…");
      try {
        const response = await fetch("/api/audio", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: narration, voice, durationSeconds }),
        });
        const result = (await response.json()) as {
          error?: string;
          voicePath?: string;
          musicPath?: string;
          voiceDurationInFrames?: number;
        };
        if (!response.ok || !result.voicePath || !result.musicPath || result.voiceDurationInFrames === undefined) {
          throw new Error(result.error ?? "Le mixage de prévisualisation n’a pas abouti.");
        }
        if (cancelled) return;
        setAudioTracks({
          voicePath: result.voicePath,
          musicPath: result.musicPath,
          voiceDurationInFrames: result.voiceDurationInFrames,
          audioKey,
        });
        setAudioStatus("Voix française et thème original prêts · son actif à la lecture.");
      } catch (error) {
        if (!cancelled) {
          setAudioTracks(null);
          setAudioStatus(error instanceof Error ? error.message : "Erreur de génération audio.");
        }
      }
    }, 850);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [activeProject.approved, activeProject.category, audioKey, audioRefresh, durationError, durationSeconds, narration, voice]);

  function chooseProject(nextProject: MediaProject, nextCategory = nextProject.category) {
    setCategory(nextCategory);
    setProjectId(nextProject.id);
    setSelectedIds(nextProject.approved ? defaultMediaIds(nextProject, manifest) : []);
    setStyle(nextProject.style);
    setNarration(narrationByCategory[nextProject.category]);
    setProjectNameDraft(nextProject.name);
    setShowAllMedia(false);
    setSearch("");
    setBeforeId("");
    setAfterId("");
    setExportUrl("");
    setProjectMessage("");
  }

  function toggleAsset(asset: MediaAsset) {
    if (!asset.renderable || !activeProject.assetIds.includes(asset.id)) return;
    setExportUrl("");
    setInspectedId(asset.id);
    setSelectedIds((current) =>
      current.includes(asset.id) ? current.filter((id) => id !== asset.id) : [...current, asset.id],
    );
  }

  function reorderSelection(sourceId: string, targetId: string) {
    if (sourceId === targetId) return;
    setSelectedIds((current) => {
      const sourceIndex = current.indexOf(sourceId);
      const targetIndex = current.indexOf(targetId);
      if (sourceIndex < 0 || targetIndex < 0) return current;
      const next = [...current];
      next.splice(sourceIndex, 1);
      next.splice(targetIndex, 0, sourceId);
      return next;
    });
    setExportUrl("");
  }

  async function mutateProject(payload: Record<string, unknown>) {
    setIsSaving(true);
    setProjectMessage("");
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as {
        error?: string;
        manifest?: MediaManifest;
        createdProjectId?: string;
      };
      if (!response.ok || !result.manifest) {
        throw new Error(result.error ?? "La modification du projet a échoué.");
      }
      setManifest(result.manifest);
      setProjectMessage("Modification enregistrée localement.");
      return result;
    } catch (error) {
      setProjectMessage(error instanceof Error ? error.message : "Erreur lors de l’enregistrement.");
      return null;
    } finally {
      setIsSaving(false);
    }
  }

  async function saveStyle(nextStyle: FilmStyle) {
    setStyle(nextStyle);
    setExportUrl("");
    await mutateProject({ action: "style", projectId: activeProject.id, style: nextStyle });
  }

  async function saveRename() {
    const result = await mutateProject({
      action: "rename",
      projectId: activeProject.id,
      name: projectNameDraft,
    });
    if (result?.manifest) {
      const updated = result.manifest.projects.find((project) => project.id === activeProject.id);
      if (updated) setProjectNameDraft(updated.name);
    }
  }

  async function createProject() {
    const result = await mutateProject({
      action: "create",
      name: newProjectName,
      style: "luxury",
    });
    if (result?.createdProjectId) {
      const created = result.manifest?.projects.find((project) => project.id === result.createdProjectId);
      if (created) {
        chooseProject(created, "project");
        setShowAllMedia(true);
      }
      setNewProjectName("");
    }
  }

  async function saveStage(asset: MediaAsset, stage: string) {
    const result = await mutateProject({ action: "stage", mediaId: asset.id, stage });
    if (result?.manifest) setExportUrl("");
  }

  async function assignAsset(asset: MediaAsset, nextProjectId: string) {
    const result = await mutateProject({ action: "assign", mediaId: asset.id, projectId: nextProjectId });
    if (!result?.manifest) return;
    if (nextProjectId !== activeProject.id) {
      setSelectedIds((current) => current.filter((id) => id !== asset.id));
    } else if (asset.renderable) {
      setSelectedIds((current) => current.includes(asset.id) ? current : [...current, asset.id]);
    }
    setExportUrl("");
  }

  async function saveComparison() {
    if (!beforeId || !afterId) return;
    const result = await mutateProject({ action: "comparison", beforeId, afterId });
    if (result?.manifest) {
      setSelectedIds((current) => [...new Set([...current, beforeId, afterId])]);
      setExportUrl("");
    }
  }

  async function mergeCandidate(source: MediaProject) {
    const targetId = mergeTargets[source.id];
    if (!targetId) return;
    const result = await mutateProject({
      action: "merge",
      sourceProjectId: source.id,
      targetProjectId: targetId,
    });
    if (!result?.manifest) return;
    const target = result.manifest.projects.find((project) => project.id === targetId);
    if (target) {
      setCategory("project");
      setProjectId(target.id);
      setSelectedIds([]);
      setStyle(target.style);
      setNarration(narrationByCategory.project);
      setProjectNameDraft(target.name);
    }
    setMergeTargets({});
    setExportUrl("");
  }

  async function setCandidateApproval(project: MediaProject, approved: boolean) {
    const result = await mutateProject({
      action: "approve",
      projectId: project.id,
      approved,
    });
    if (!result?.manifest) return;
    const updated = result.manifest.projects.find((item) => item.id === project.id);
    if (!updated) return;
    if (approved) {
      setCategory("project");
      setProjectId(updated.id);
      setSelectedIds(defaultMediaIds(updated, result.manifest));
      setStyle(updated.style);
      setNarration(narrationByCategory.project);
      setProjectNameDraft(updated.name);
    } else if (projectId === updated.id) {
      setSelectedIds([]);
      setAudioTracks(null);
    }
    setExportUrl("");
  }

  async function exportFilm() {
    setIsExporting(true);
    setExportMessage("");
    setExportUrl("");

    try {
      const response = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          duration,
          customDurationSeconds: duration === "custom" ? customDuration : undefined,
          format,
          projectId: activeProject.id,
          mediaIds: selectedIds,
          narration,
          voice,
          voiceVolume,
          musicVolume,
          style,
        }),
      });
      const result = (await response.json()) as {
        error?: string;
        url?: string;
        filename?: string;
        duration?: number;
        mediaCount?: number;
        audioVerification?: { audioCodec: string; audioRms: number; audioSampleRate: number };
      };
      if (!response.ok || !result.url || !result.filename || !result.audioVerification) {
        throw new Error(result.error ?? "Le rendu et son contrôle audio n’ont pas abouti.");
      }

      setExportUrl(result.url);
      setExportMessage(
        `Film vérifié · ${result.mediaCount} médias · ${formatDuration(result.duration ?? durationSeconds)} · ` +
        `${result.audioVerification.audioCodec.toUpperCase()} ${result.audioVerification.audioSampleRate} Hz · ` +
        `RMS ${result.audioVerification.audioRms}.`,
      );
      const download = document.createElement("a");
      download.href = result.url;
      download.download = result.filename;
      document.body.append(download);
      download.click();
      download.remove();
    } catch (error) {
      setExportMessage(error instanceof Error ? error.message : "Erreur inattendue pendant l’export.");
    } finally {
      setIsExporting(false);
    }
  }

  const projectStyleLabel = filmStyles.find((item) => item.id === activeProject.style)?.label ?? "Architecture de luxe";
  const candidateAssetMap = new Map(manifest.assets.map((asset) => [asset.id, asset]));

  return (
    <main className="studio-shell">
      <header className="topbar">
        <Link className="brand-lockup" href="/" aria-label="ZADAR Studio">
          <span className="brand-symbol">
            {manifest.logoPath && (
              <Image src={mediaUrl(manifest.logoPath)} alt="" width={40} height={40} unoptimized />
            )}
          </span>
          <span className="brand-wordmark">ZADAR <i>STUDIO</i></span>
        </Link>
        <div className="topbar-meta">
          <span className="status-dot" />
          <span>STUDIO DE PRODUCTION</span>
          <span className="topbar-separator">/</span>
          <span>FRANCE</span>
        </div>
        <div className="topbar-right">
          <span className="topbar-version">V.02</span>
          <span className="avatar">Z</span>
        </div>
      </header>

      <section className="intro">
        <div className="intro-overline"><span>ATELIER CRÉATIF</span><span>—</span><span>VALIDATION DES GROUPES</span></div>
        <h1>Chaque chantier.<br /><em>Son propre récit.</em></h1>
        <p>Examinez les séances source et leurs images avant toute production. Aucun regroupement automatique, aucun film lancé sans validation.</p>
        <div className="intro-index">01 <span>—</span> {String(selectableProjects.length).padStart(2, "0")}</div>
      </section>

      <section className="candidate-review" aria-labelledby="candidate-review-title">
        <div className="candidate-review-heading">
          <div>
            <span className="section-kicker">01 / MÉDIATHÈQUE SOURCE · {manifest.summary.imageCount} PHOTOS · {manifest.summary.videoCount} VIDÉOS</span>
            <h2 id="candidate-review-title">Groupes proposés</h2>
            <p>{selectableProjects.length} séances datées provisoires · {manifest.summary.unsupportedCount} fichiers illisibles signalés · les originaux restent intacts</p>
          </div>
          <span className="candidate-review-count">{selectableProjects.filter((project) => project.approved).length} / {selectableProjects.length} VALIDÉS</span>
        </div>
        <div className="candidate-review-warning" role="note">
          Les neuf groupes affichés sont des séances de prise de vue, pas neuf projets confirmés. Les noms et dates ne prouvent pas qu’il s’agit de réalisations distinctes. Fusionnez manuellement uniquement les séances qui appartiennent au même chantier, puis approuvez le groupe final.
        </div>
        <div className="candidate-grid">
          {selectableProjects.map((project, index) => {
            const assets = chronological(project.assetIds
              .map((id) => candidateAssetMap.get(id))
              .filter((asset): asset is MediaAsset => asset !== undefined));
            return (
              <article className={`candidate-card ${project.approved ? "candidate-card-approved" : ""}`} key={project.id}>
                <header className="candidate-card-heading">
                  <div>
                    <span className="section-kicker">SÉANCE {String(index + 1).padStart(2, "0")} · {project.confidence === "low" ? "À IDENTIFIER" : "À CONFIRMER"}</span>
                    <h3>{project.name}</h3>
                    <p>{project.mediaCount} fichiers · {project.renderableCount} exploitables · source {project.source === "capture-date" ? "date du nom de fichier" : project.source}</p>
                  </div>
                  <span className="candidate-approval">{project.approved ? "GROUPE APPROUVÉ" : "PROVISOIRE"}</span>
                </header>
                <div className="candidate-thumbnails" aria-label={`Tous les médias du groupe ${project.name}`}>
                  {assets.map((asset) => (
                    <figure className="candidate-thumbnail" key={asset.id} title={`${asset.path}${asset.issue ? ` · ${asset.issue}` : ""}`}>
                      <div className="candidate-thumbnail-image">
                        {asset.renderable && asset.kind === "image" ? (
                          <Image src={mediaUrl(asset.path)} alt="" width={200} height={140} unoptimized loading="lazy" />
                        ) : (
                          <span className="candidate-thumbnail-placeholder">
                            {asset.kind === "video" ? "▶" : "!"}
                            {!asset.renderable && <small>APERÇU INDISPONIBLE</small>}
                          </span>
                        )}
                      </div>
                      <figcaption>
                        <span>{asset.name}</span>
                        <small>{asset.captureDate ?? "DATE INCONNUE"}{asset.issue ? ` · ${asset.issue}` : ""}</small>
                      </figcaption>
                    </figure>
                  ))}
                </div>
                <div className="candidate-card-actions">
                  <button type="button" className="plain-action" onClick={() => chooseProject(project)}>
                    {project.approved ? "Ouvrir le montage" : "Sélectionner"}
                  </button>
                  <label className="candidate-merge">
                    <span>FUSIONNER CETTE SÉANCE DANS</span>
                    <select
                      className="studio-select"
                      value={mergeTargets[project.id] ?? ""}
                      onChange={(event) => setMergeTargets((current) => ({ ...current, [project.id]: event.target.value }))}
                      aria-label={`Groupe cible pour ${project.name}`}
                    >
                      <option value="">Ne pas fusionner</option>
                      {selectableProjects.filter((target) => target.id !== project.id).map((target) => (
                        <option key={target.id} value={target.id}>{target.name}</option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    className="plain-action candidate-merge-button"
                    disabled={isSaving || !mergeTargets[project.id] || project.assetIds.length === 0}
                    onClick={() => void mergeCandidate(project)}
                  >
                    Fusionner le groupe entier
                  </button>
                  <button
                    type="button"
                    className={`candidate-approve ${project.approved ? "is-approved" : ""}`}
                    disabled={isSaving || project.renderableCount === 0}
                    onClick={() => void setCandidateApproval(project, !project.approved)}
                  >
                    {project.approved ? "Retirer l’approbation" : "Approuver ce groupe"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {activeProject.approved ? <div className="workspace">
        <section className="preview-column" aria-label="Aperçu du film">
          <div className="preview-heading">
            <div>
              <span className="section-kicker">01 / MONITOR</span>
              <h2>{activeProject.name}</h2>
            </div>
            <span className="live-tag"><i /> APERÇU EN DIRECT</span>
          </div>

          <div className={`player-frame ${format === "portrait" ? "player-frame-portrait" : ""}`}>
            {selectedAssets.length && !durationError ? (
              <FilmPlayer
                media={filmMedia}
                durationInFrames={durationInFrames}
                width={compositionWidth}
                height={compositionHeight}
                voicePath={audioReady ? audioTracks.voicePath : ""}
                musicPath={audioReady ? audioTracks.musicPath : ""}
                voiceDurationInFrames={audioReady ? audioTracks.voiceDurationInFrames : 0}
                voiceVolume={voiceVolume}
                musicVolume={musicVolume}
                logoPath={manifest.logoPath ?? ""}
                projectName={activeProject.name}
                style={style}
              />
            ) : (
              <div className="empty-preview">
                <span>{durationError ? "!" : "+"}</span>
                <p>{durationError || "Choisissez au moins un média de ce projet pour lancer l’aperçu."}</p>
              </div>
            )}
            <div className="preview-format">
              {format === "landscape" ? "16:9" : "9:16"} <span>·</span> {formatDuration(durationSeconds)}
            </div>
          </div>

          <div className="preview-caption">
            <div className="caption-index"><span className="caption-bar" />{String(selectedAssets.length).padStart(2, "0")} PLANS · {formatDuration(durationSeconds)}</div>
            <p>{projectStyleLabel} <b>·</b> {audioReady ? "SON ACTIF" : "PRÉPARATION DU SON"}</p>
          </div>

          <section className="timeline-section">
            <div className="library-heading">
              <div>
                <span className="section-kicker">02 / MONTAGE CHRONOLOGIQUE</span>
                <h2>Timeline du projet</h2>
                <p>Glissez les plans pour réordonner · {selectedAssets.length} sélectionnés</p>
              </div>
              <button
                type="button"
                className={`plain-action ${showAllMedia ? "is-active" : ""}`}
                onClick={() => setShowAllMedia((current) => !current)}
              >
                {showAllMedia ? "Voir le projet" : "Toute la médiathèque"}
              </button>
            </div>
            <div className="timeline-track" aria-label="Ordre de montage, glisser pour réorganiser">
              {selectedAssets.map((asset, index) => (
                <button
                  type="button"
                  className="timeline-item"
                  key={asset.id}
                  draggable
                  title={`${asset.name} · ${asset.captureDate ?? "date inconnue"} · glisser pour réordonner`}
                  onDragStart={() => { dragId.current = asset.id; }}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    if (dragId.current) reorderSelection(dragId.current, asset.id);
                    dragId.current = null;
                  }}
                  onDragEnd={() => { dragId.current = null; }}
                  onClick={() => setInspectedId(asset.id)}
                >
                  {asset.kind === "image" ? (
                    <Image src={mediaUrl(asset.path)} alt="" width={90} height={68} unoptimized />
                  ) : <span className="asset-video-icon">▶</span>}
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {asset.stage !== "unclassified" && <i>{projectStages.find((stage) => stage.id === asset.stage)?.label}</i>}
                </button>
              ))}
              {selectedAssets.length === 0 && <span className="no-selection">Ajoutez des plans depuis la médiathèque.</span>}
            </div>
          </section>

          <section className="before-after-editor">
            <div>
              <span className="section-kicker">03 / COMPARAISON</span>
              <h2>Avant / après</h2>
              <p>Choisissez deux vues du même projet. Le film les présentera ensemble, avec leurs perspectives d’origine.</p>
            </div>
            <div className="comparison-controls">
              <label>
                <span>AVANT</span>
                <select
                  value={beforeId}
                  onChange={(event) => {
                    setBeforeId(event.target.value);
                    setAfterId("");
                  }}
                >
                  <option value="">Choisir une photo</option>
                  {candidateImages.map((asset) => <option key={asset.id} value={asset.id}>{asset.name}</option>)}
                </select>
              </label>
              <label>
                <span>APRÈS</span>
                <select value={afterId} onChange={(event) => setAfterId(event.target.value)}>
                  <option value="">Choisir une photo</option>
                  {comparisonCandidates.map((asset) => (
                    <option key={asset.id} value={asset.id}>{asset.name}</option>
                  ))}
                </select>
              </label>
              <button type="button" className="plain-action" disabled={!beforeId || !afterId || isSaving} onClick={saveComparison}>
                Associer et ajouter
              </button>
            </div>
          </section>

          <div className="library">
            <div className="library-heading">
              <div>
                <span className="section-kicker">04 / MÉDIATHÈQUE COMPLÈTE</span>
                <h2>{showAllMedia ? "Tous les médias d’origine" : "Médias du projet"}</h2>
                <p>
                  {manifest.summary.imageCount} photos · {manifest.summary.videoCount} vidéos ·{" "}
                  {manifest.summary.duplicateCount} copies exactes · {manifest.summary.similarCount} paires similaires ·{" "}
                  {manifest.summary.excludedLogoCount + manifest.summary.excludedFrameworkCount} fichiers de marque / framework exclus
                </p>
              </div>
              <label className="search-field">
                <span className="search-icon" aria-hidden="true">⌕</span>
                <input
                  type="search"
                  placeholder="Rechercher un fichier"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  aria-label="Rechercher un fichier média"
                />
              </label>
            </div>

            {filteredAssets.length ? (
              <div className="asset-grid">
                {filteredAssets.map((asset) => {
                  const selected = selectedIds.includes(asset.id);
                  const belongsToProject = activeProject.assetIds.includes(asset.id);
                  return (
                    <article className={`asset-card ${selected ? "asset-card-selected" : ""}`} key={asset.id}>
                      <button
                        type="button"
                        className="asset-toggle"
                        aria-pressed={selected}
                        disabled={!asset.renderable || !belongsToProject}
                        onClick={() => toggleAsset(asset)}
                        title={belongsToProject ? asset.name : "Classez d’abord ce média dans le projet pour l’ajouter"}
                      >
                        <span className="asset-thumbnail">
                          {asset.renderable && asset.kind === "image" ? (
                            <Image
                              src={mediaUrl(asset.path)}
                              alt=""
                              width={160}
                              height={122}
                              unoptimized
                              loading="lazy"
                            />
                          ) : (
                            <span className="asset-placeholder">{asset.kind === "video" ? "▶" : "!"}</span>
                          )}
                          {asset.qualityScore !== null && <span className="asset-quality">{asset.qualityScore}</span>}
                          {!asset.renderable && <span className="asset-unsupported">NON PRIS EN CHARGE</span>}
                          {asset.duplicateOf && <span className="asset-exact-copy">COPIE EXACTE</span>}
                          {asset.similarTo.length > 0 && <span className="asset-similarity">IMAGE SIMILAIRE</span>}
                          <span className="asset-select-mark">{selected ? "✓" : "+"}</span>
                        </span>
                        <span className="asset-name">{asset.name}</span>
                        <span className="asset-meta">{asset.captureDate ?? "DATE INCONNUE"} · {formatBytes(asset.fileSize)}</span>
                      </button>
                      <button
                        type="button"
                        className={`asset-inspect ${inspectedId === asset.id ? "is-active" : ""}`}
                        onClick={() => setInspectedId(asset.id)}
                        aria-label={`Inspecter et classer ${asset.name}`}
                      >
                        {inspectedId === asset.id ? "ÉDITION" : "CLASSER"}
                      </button>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="library-empty">Aucun média ne correspond à cette recherche.</div>
            )}
            <div className="library-footnote">
              <span>LES COPIES EXACTES RESTENT ACCESSIBLES · LES IMAGES SIMILAIRES NE SONT PAS SUPPRIMÉES</span>
              <span>{filteredAssets.length} / {manifest.assets.length} MÉDIAS</span>
            </div>
          </div>
        </section>

        <aside className="control-panel" aria-label="Paramètres du film">
          <div className="panel-title">
            <div>
              <span className="section-kicker">05 / ÉDITION</span>
              <h2>Le film</h2>
            </div>
            <span className="panel-edition">Z—02</span>
          </div>

          <div className="control-block project-control">
            <div className="control-label"><span>Projet actif</span><span>{activeProject.mediaCount} MÉDIAS SOURCE</span></div>
            <select
              className="studio-select"
              value={activeProject.id}
              onChange={(event) => {
                const next = manifest.projects.find((project) => project.id === event.target.value);
                if (next) chooseProject(next);
              }}
            >
              {selectableProjects.map((project) => (
                <option key={project.id} value={project.id}>{project.name} · {project.renderableCount}</option>
              ))}
            </select>
            {activeProject.needsReview && (
              <p className="review-warning">Classement provisoire · {activeProject.confidence === "low" ? "faible confiance" : "à confirmer"}. La date ou les dossiers ne prouvent pas qu’il s’agit d’un seul chantier.</p>
            )}
            <p className="project-description">{activeProject.description}</p>
            {activeProject.category === "project" && (
              <div className="rename-row">
                <input
                  value={projectNameDraft}
                  onChange={(event) => setProjectNameDraft(event.target.value)}
                  aria-label="Nom de la réalisation"
                  maxLength={80}
                />
                <button type="button" className="plain-action" disabled={isSaving} onClick={saveRename}>Renommer</button>
              </div>
            )}
          </div>

          <div className="control-block">
            <div className="control-label"><span>Durée</span><span>ADAPTÉE AU MONTAGE</span></div>
            <div className="duration-options duration-options-extended">
              {durationOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`duration-option ${duration === option.value ? "is-active" : ""}`}
                  aria-pressed={duration === option.value}
                  onClick={() => { setDuration(option.value); setExportUrl(""); }}
                >
                  <strong>{option.title}</strong><span>{option.caption}</span>
                </button>
              ))}
              <button
                type="button"
                className={`duration-option ${duration === "custom" ? "is-active" : ""}`}
                aria-pressed={duration === "custom"}
                onClick={() => { setDuration("custom"); setExportUrl(""); }}
              >
                <strong>Perso</strong><span>30 — 60 s</span>
              </button>
            </div>
            {duration === "custom" && (
              <label className="custom-duration">
                <span>DURÉE EN SECONDES</span>
                <input
                  type="number"
                  min={30}
                  max={60}
                  step={1}
                  value={customDuration}
                  onChange={(event) => setCustomDuration(Number(event.target.value))}
                />
              </label>
            )}
            <p className="duration-readout">
              {formatDuration(durationSeconds)} · {selectedAssets.length} plans inclus · {duration === "auto" ? "2,4 s par plan" : "durée choisie"}
            </p>
            {durationError && <p className="export-status export-error">{durationError}</p>}
          </div>

          <div className="control-block">
            <div className="control-label"><span>Format</span><span>CADRAGE DE SORTIE</span></div>
            <div className="format-options">
              <button
                type="button"
                className={`format-option ${format === "landscape" ? "is-active" : ""}`}
                aria-pressed={format === "landscape"}
                onClick={() => { setFormat("landscape"); setExportUrl(""); }}
              >
                <span className="format-glyph format-glyph-wide" />
                <span><b>Horizontal</b><small>16:9 · Écran</small></span>
              </button>
              <button
                type="button"
                className={`format-option ${format === "portrait" ? "is-active" : ""}`}
                aria-pressed={format === "portrait"}
                onClick={() => { setFormat("portrait"); setExportUrl(""); }}
              >
                <span className="format-glyph format-glyph-tall" />
                <span><b>Vertical</b><small>9:16 · Mobile</small></span>
              </button>
            </div>
          </div>

          <div className="control-block style-block">
            <div className="control-label"><span>Direction artistique</span><span>SUGGESTION : {filmStyles.find((item) => item.id === activeProject.recommendedStyle)?.label.toLocaleUpperCase("fr")}</span></div>
            <div className="style-options">
              {filmStyles.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`style-option ${style === item.id ? "is-active" : ""}`}
                  aria-pressed={style === item.id}
                  onClick={() => void saveStyle(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {inspectedAsset && (
            <div className="control-block inspector-block">
              <div className="control-label"><span>Classement manuel</span><span>{inspectedAsset.width ?? "—"} × {inspectedAsset.height ?? "—"}</span></div>
              <p className="inspector-filename">{inspectedAsset.name}</p>
              <p className="inspector-path">{inspectedAsset.path} · {formatBytes(inspectedAsset.fileSize)}</p>
              {inspectedAsset.issue && <p className="inspector-issue">{inspectedAsset.issue}</p>}
              <label className="stacked-select">
                <span>PROJET DE RÉALISATION</span>
                <select
                  className="studio-select"
                  value={inspectedAsset.projectId}
                  onChange={(event) => void assignAsset(inspectedAsset, event.target.value)}
                  disabled={isSaving}
                >
                  {manifest.projects.filter((project) => project.category === "project").map((project) => (
                    <option key={project.id} value={project.id}>{project.name}</option>
                  ))}
                </select>
              </label>
              <label className="stacked-select">
                <span>ÉTAPE VÉRIFIÉE PAR L’ÉDITEUR</span>
                <select
                  className="studio-select"
                  value={inspectedAsset.stage}
                  onChange={(event) => void saveStage(inspectedAsset, event.target.value)}
                  disabled={isSaving}
                >
                  {projectStages.map((stage) => <option key={stage.id} value={stage.id}>{stage.label}</option>)}
                </select>
              </label>
            </div>
          )}

          {category === "project" && (
            <div className="control-block create-project-block">
              <div className="control-label"><span>Correction des groupes</span><span>MANUEL</span></div>
              <div className="rename-row">
                <input
                  value={newProjectName}
                  onChange={(event) => setNewProjectName(event.target.value)}
                  placeholder="Créer une réalisation"
                  aria-label="Nom du nouveau projet"
                  maxLength={80}
                />
                <button type="button" className="plain-action" disabled={isSaving || !newProjectName.trim()} onClick={createProject}>Créer</button>
              </div>
            </div>
          )}

          <div className="control-block narration-block">
            <div className="control-label"><span>Voix & récit</span><span>FRANÇAIS · LOCAL</span></div>
            <label className="stacked-select">
              <span>VOIX MACOS</span>
              <select className="studio-select" value={voice} onChange={(event) => setVoice(event.target.value as VoiceName)}>
                {voiceOptions.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>
            <label className="narration-editor">
              <span>ÉDITER LE TEXTE DE LA VOIX OFF</span>
              <textarea value={narration} maxLength={5000} onChange={(event) => setNarration(event.target.value)} />
            </label>
            <div className="audio-status-row">
              <span className={`status-dot ${audioReady ? "" : "status-dot-pending"}`} />
              <span>{audioStatus}</span>
              <button type="button" className="audio-refresh" onClick={() => setAudioRefresh((value) => value + 1)}>↻</button>
            </div>
          </div>

          <div className="control-block audio-control-block">
            <div className="control-label"><span>Mixage sonore</span><span>THÈME ORIGINAL · LOCAL</span></div>
            <label className="volume-control">
              <span>Voix <b>{Math.round(voiceVolume * 100)}%</b></span>
              <input type="range" min={0} max={1} step={0.05} value={voiceVolume} onChange={(event) => setVoiceVolume(Number(event.target.value))} />
            </label>
            <label className="volume-control">
              <span>Musique <b>{Math.round(musicVolume * 100)}%</b></span>
              <input type="range" min={0} max={0.8} step={0.05} value={musicVolume} onChange={(event) => setMusicVolume(Number(event.target.value))} />
            </label>
            <p className="sound-limitation">Thème ambiant original avec baisse sous la voix. Aucune musique externe ni prise de son de chantier n’est présente dans les sources.</p>
          </div>

          <div className="selection-block">
            <div className="control-label">
              <span>Montage</span>
              <span>{selectedAssets.length} PLANS</span>
            </div>
            <div className="montage-track"><span style={{ width: `${selectedAssets.length ? 100 : 0}%` }} /></div>
          </div>

          <div className="export-area">
            <button
              type="button"
              className="export-button"
              onClick={exportFilm}
              disabled={isExporting || isSaving || selectedAssets.length === 0 || !audioReady || Boolean(durationError)}
            >
              <span>{isExporting ? "COMPOSITION & CONTRÔLE AUDIO…" : "GÉNÉRER LE FILM"}</span>
              <span className={isExporting ? "export-spinner" : "export-arrow"}>{isExporting ? "" : "↗"}</span>
            </button>
            <p className="export-note">MP4 · H.264 + AAC · 30 FPS <span>—</span> RENDU LOCAL</p>
            {isExporting && <p className="export-status">Voix française, thème synchronisé, rendu du montage complet puis contrôle FFprobe / signal PCM…</p>}
            {projectMessage && !isExporting && <p className="project-status" role="status">{projectMessage}</p>}
            {exportMessage && !isExporting && (
              <p className={`export-status ${exportUrl ? "export-success" : "export-error"}`} role="status">
                {exportMessage}
                {exportUrl && <a href={exportUrl} download> Télécharger à nouveau</a>}
              </p>
            )}
          </div>
          <div className="panel-footer">
            <span>LES ORIGINAUX RESTENT INTACTS · EXPORTS VÉRIFIÉS</span>
            <span>↗</span>
          </div>
        </aside>
      </div> : (
        <section className="review-gate" aria-live="polite">
          <span className="section-kicker">PRODUCTION VERROUILLÉE</span>
          <h2>Aucun film ne sera produit avant votre validation.</h2>
          <p>Fusionnez les séances qui appartiennent au même projet, puis approuvez un groupe final. Les aperçus, la voix et les exports restent désactivés jusque-là.</p>
        </section>
      )}

      <footer className="page-footer">
        <span>ZADAR <i>STUDIO</i> <b>© 2026</b></span>
        <span>MENUISERIE · RÉNOVATION · CONSTRUCTION</span>
        <span>FAIT AVEC PRÉCISION <b>—</b> EN FRANCE</span>
      </footer>
    </main>
  );
}
