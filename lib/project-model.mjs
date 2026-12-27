export const projectStages = [
  { id: "unclassified", label: "À classer" },
  { id: "before", label: "Avant travaux" },
  { id: "preparation", label: "Préparation du chantier" },
  { id: "workshop", label: "Atelier / fabrication" },
  { id: "assembly", label: "Assemblage" },
  { id: "installation", label: "Installation" },
  { id: "technical-detail", label: "Détail technique" },
  { id: "finishing", label: "Finitions" },
  { id: "after", label: "Après travaux" },
];

export const filmStyles = [
  { id: "luxury", label: "Architecture de luxe" },
  { id: "artisan", label: "Documentaire artisanal" },
  { id: "transformation", label: "Transformation chantier" },
  { id: "editorial", label: "Éditorial architectural" },
];

const workshopSessionDates = new Set(["2025-07-21", "2026-05-06"]);
const styleBySession = new Map([
  ["2025-01-12", "luxury"],
  ["2025-03-05", "editorial"],
  ["2025-07-20", "luxury"],
  ["2025-07-21", "artisan"],
  ["2025-07-27", "transformation"],
  ["2025-10-05", "luxury"],
  ["2025-12-09", "editorial"],
  ["2026-05-06", "artisan"],
  ["2026-05-07", "transformation"],
]);

export function captureInfo(assetPath) {
  const filename = assetPath.split("/").at(-1) ?? assetPath;
  const match = filename.match(/(?:^|[^0-9])(20\d{2})-(\d{2})-(\d{2})(?:-(\d{2})-(\d{2})-(\d{2}))?/);

  if (!match) return { date: null, sortKey: null };
  const [, year, month, day, hour = "00", minute = "00", second = "00"] = match;
  const date = `${year}-${month}-${day}`;
  return { date, sortKey: `${date}T${hour}:${minute}:${second}` };
}

function safeProjectId(folder) {
  const slug = folder
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `folder-${slug || "racine"}`;
}

function recommendedStyle(sessionDate) {
  return styleBySession.get(sessionDate) ?? "luxury";
}

function humanDate(date) {
  if (!date) return null;
  const [year, month, day] = date.split("-");
  return `${day}.${month}.${year}`;
}

export function createProjects(assets, overrides = {}) {
  const groups = new Map();
  const manualProjects = overrides.projects ?? {};

  for (const asset of assets) {
    const folder = asset.sourceFolder && asset.sourceFolder !== "." ? asset.sourceFolder : null;
    const { date } = captureInfo(asset.path);
    const projectId = overrides.assetProjects?.[asset.id] ??
      (folder ? safeProjectId(folder) : date ? `session-${date}` : "session-unclassified");
    asset.projectId = projectId;
    asset.captureDate = asset.captureDate ?? date;
    asset.stage = overrides.assetStages?.[asset.id] ?? asset.stage ?? "unclassified";
    asset.comparisonAssetId = overrides.comparisons?.[asset.id] ?? asset.comparisonAssetId ?? null;

    if (!groups.has(projectId)) {
      const manualProject = manualProjects[projectId];
      const createdManually = manualProject?.created === true;
      const source = createdManually ? "manual" : folder ? "source-folder" : "capture-date";
      const style = manualProject?.style ?? recommendedStyle(date);
      groups.set(projectId, {
        id: projectId,
        name: manualProject?.name ?? (folder
          ? `Dossier · ${folder}`
          : date
            ? `Séance à vérifier · ${humanDate(date)}`
            : "Séance sans date · à identifier"),
        category: "project",
        assetIds: [],
        source,
        confidence: createdManually ? "high" : folder ? "medium" : "low",
        needsReview: !createdManually,
        recommendedStyle: recommendedStyle(date),
        style,
        approved: overrides.approvedProjects?.[projectId] === true,
        description: createdManually
          ? "Groupe créé ou corrigé manuellement."
          : folder
            ? "Groupe déduit du dossier source ; confirmez qu'il s'agit d'un seul projet."
            : date
              ? "Groupe provisoire déduit du nom de fichier. Une date de prise de vue ne prouve pas qu'il s'agit d'un projet unique."
              : "Aucune date exploitable dans le nom du fichier ; classez ce média manuellement.",
      });
    }

    groups.get(projectId).assetIds.push(asset.id);
  }

  for (const [id, project] of Object.entries(manualProjects)) {
    if (groups.has(id)) continue;
    groups.set(id, {
      id,
      name: project.name,
      category: "project",
      assetIds: [],
      source: "manual",
      confidence: "high",
      needsReview: false,
      recommendedStyle: project.style ?? "luxury",
      style: project.style ?? "luxury",
      approved: overrides.approvedProjects?.[id] === true,
      description: "Projet créé manuellement.",
    });
  }

  const byId = new Map(assets.map((asset) => [asset.id, asset]));
  const brandAssets = assets.filter((asset) => asset.renderable);
  const workshopAssets = assets.filter((asset) => {
    const { date } = captureInfo(asset.path);
    return asset.renderable &&
      (workshopSessionDates.has(date) || asset.sourceFolder === "media/atelier");
  });
  const curated = [
    {
      id: "brand",
      name: manualProjects.brand?.name ?? "Film principal de la marque",
      category: "brand",
      assetIds: brandAssets.map((asset) => asset.id),
      source: "brand-curation",
      confidence: "medium",
      needsReview: true,
      recommendedStyle: "luxury",
      style: manualProjects.brand?.style ?? "luxury",
      approved: false,
      description: "Sélection représentative multi-projets, réservée au film de marque.",
    },
    {
      id: "workshop",
      name: manualProjects.workshop?.name ?? "Documentaire de l’atelier · sélection à confirmer",
      category: "workshop",
      assetIds: workshopAssets.map((asset) => asset.id),
      source: "visual-candidates",
      confidence: "low",
      needsReview: true,
      recommendedStyle: "artisan",
      style: manualProjects.workshop?.style ?? "artisan",
      approved: false,
      description: "Candidats visuels issus des séances atelier repérées ; sélection manuelle requise, aucune analyse IA.",
    },
  ];
  const sessionSortKey = (project) => project.assetIds
    .map((id) => byId.get(id)?.path)
    .filter(Boolean)
    .map((assetPath) => captureInfo(assetPath).sortKey)
    .filter(Boolean)
    .toSorted()[0] ?? "9999";

  return [
    ...curated.map((project) => ({
      ...project,
      mediaCount: project.assetIds.length,
      renderableCount: project.assetIds.filter((id) => byId.get(id)?.renderable).length,
    })),
    ...[...groups.values()]
      .toSorted(
        (left, right) =>
          sessionSortKey(left).localeCompare(sessionSortKey(right)) ||
          left.name.localeCompare(right.name, "fr"),
      )
      .map((project) => ({
        ...project,
        mediaCount: project.assetIds.length,
        renderableCount: project.assetIds.filter((id) => byId.get(id)?.renderable).length,
      })),
  ];
}

export function applyProjectOverrides(manifest, overrides = {}) {
  const assets = manifest.assets.map((asset) => ({ ...asset }));
  const projects = createProjects(assets, overrides);
  return { ...manifest, assets, projects };
}
