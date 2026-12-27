import { randomUUID } from "node:crypto";
import { readProjectState, writeProjectOverrides } from "@/lib/project-storage";
import { filmStyles, projectStages } from "@/lib/project-model";
import type { FilmStyle, MediaStage } from "@/lib/media-types";
import { denyStudioAccess } from "@/lib/studio-auth.mjs";

type ProjectAction =
  | { action: "create"; name: string; style: FilmStyle }
  | { action: "rename"; projectId: string; name: string }
  | { action: "style"; projectId: string; style: FilmStyle }
  | { action: "assign"; mediaId: string; projectId: string }
  | { action: "stage"; mediaId: string; stage: MediaStage }
  | { action: "comparison"; beforeId: string; afterId: string | null }
  | { action: "merge"; sourceProjectId: string; targetProjectId: string }
  | { action: "approve"; projectId: string; approved: boolean };

function isFilmStyle(value: unknown): value is FilmStyle {
  return filmStyles.some((style) => style.id === value);
}

function isMediaStage(value: unknown): value is MediaStage {
  return projectStages.some((stage) => stage.id === value);
}

function isProjectAction(value: unknown): value is ProjectAction {
  if (!value || typeof value !== "object") return false;
  const action = value as Record<string, unknown>;

  if (action.action === "create") {
    return typeof action.name === "string" && isFilmStyle(action.style);
  }
  if (action.action === "rename") {
    return typeof action.projectId === "string" && typeof action.name === "string";
  }
  if (action.action === "style") {
    return typeof action.projectId === "string" && isFilmStyle(action.style);
  }
  if (action.action === "assign") {
    return typeof action.mediaId === "string" && typeof action.projectId === "string";
  }
  if (action.action === "stage") {
    return typeof action.mediaId === "string" && isMediaStage(action.stage);
  }
  if (action.action === "comparison") {
    return (
      typeof action.beforeId === "string" &&
      (typeof action.afterId === "string" || action.afterId === null)
    );
  }
  if (action.action === "merge") {
    return typeof action.sourceProjectId === "string" &&
      typeof action.targetProjectId === "string";
  }
  if (action.action === "approve") {
    return typeof action.projectId === "string" && typeof action.approved === "boolean";
  }
  return false;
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
  if (!isProjectAction(body)) {
    return Response.json({ error: "La modification du projet est invalide." }, { status: 400 });
  }

  const { overrides, manifest: currentManifest } = await readProjectState();
  overrides.projects ??= {};
  overrides.assetProjects ??= {};
  overrides.assetStages ??= {};
  overrides.comparisons ??= {};
  overrides.approvedProjects ??= {};
  const projectsById = new Map(currentManifest.projects.map((project) => [project.id, project]));
  const assetsById = new Map(currentManifest.assets.map((asset) => [asset.id, asset]));

  if (body.action === "create") {
    const name = body.name.trim();
    if (!name || name.length > 80) {
      return Response.json({ error: "Le nom du projet doit contenir entre 1 et 80 caractères." }, { status: 400 });
    }
    const id = `custom-${randomUUID()}`;
    overrides.projects[id] = { name, style: body.style, created: true };
  } else if (body.action === "rename") {
    const name = body.name.trim();
    if (!projectsById.has(body.projectId) || !name || name.length > 80) {
      return Response.json({ error: "Ce projet ou ce nom n'est pas valide." }, { status: 400 });
    }
    overrides.projects[body.projectId] = {
      ...overrides.projects[body.projectId],
      name,
    };
  } else if (body.action === "style") {
    if (!projectsById.has(body.projectId)) {
      return Response.json({ error: "Le projet demandé n'existe pas." }, { status: 404 });
    }
    overrides.projects[body.projectId] = {
      ...overrides.projects[body.projectId],
      name: projectsById.get(body.projectId)!.name,
      style: body.style,
    };
  } else if (body.action === "assign") {
    const asset = assetsById.get(body.mediaId);
    const project = projectsById.get(body.projectId);
    if (!asset || !project || project.category !== "project") {
      return Response.json({ error: "Choisissez un média et un projet de réalisation valides." }, { status: 400 });
    }
    overrides.assetProjects[body.mediaId] = body.projectId;
    overrides.approvedProjects[asset.projectId] = false;
    overrides.approvedProjects[body.projectId] = false;
  } else if (body.action === "stage") {
    if (!assetsById.has(body.mediaId)) {
      return Response.json({ error: "Le média demandé n'existe pas." }, { status: 404 });
    }
    overrides.assetStages[body.mediaId] = body.stage;
  } else if (body.action === "comparison") {
    const before = assetsById.get(body.beforeId);
    const after = body.afterId ? assetsById.get(body.afterId) : undefined;
    if (
      !before ||
      before.kind !== "image" ||
      !before.renderable ||
      (body.afterId &&
        (!after ||
          after.kind !== "image" ||
          !after.renderable ||
          after.projectId !== before.projectId))
    ) {
      return Response.json(
        { error: "Les vues avant et après doivent être des photos exploitables du même projet." },
        { status: 400 },
      );
    }
    if (after) {
      overrides.comparisons[body.beforeId] = after.id;
      overrides.assetStages[body.beforeId] = "before";
      overrides.assetStages[after.id] = "after";
    } else {
      delete overrides.comparisons[body.beforeId];
    }
  } else if (body.action === "merge") {
    const source = projectsById.get(body.sourceProjectId);
    const target = projectsById.get(body.targetProjectId);
    if (
      !source ||
      !target ||
      source.category !== "project" ||
      target.category !== "project" ||
      source.id === target.id ||
      source.assetIds.length === 0
    ) {
      return Response.json(
        { error: "Choisissez deux groupes de réalisation distincts et une séance source non vide." },
        { status: 400 },
      );
    }
    for (const assetId of source.assetIds) {
      overrides.assetProjects[assetId] = target.id;
    }
    overrides.approvedProjects[source.id] = false;
    overrides.approvedProjects[target.id] = false;
    overrides.projects[target.id] = {
      ...overrides.projects[target.id],
      name: target.name,
      style: target.style,
      created: true,
    };
    delete overrides.projects[source.id];
  } else if (body.action === "approve") {
    const project = projectsById.get(body.projectId);
    if (!project || project.category !== "project" || project.renderableCount === 0) {
      return Response.json(
        { error: "Seul un projet de réalisation contenant des médias exploitables peut être approuvé." },
        { status: 400 },
      );
    }
    overrides.approvedProjects[project.id] = body.approved;
  }

  await writeProjectOverrides(overrides);
  const { manifest } = await readProjectState();
  return Response.json({ manifest, createdProjectId: body.action === "create"
    ? Object.keys(overrides.projects).at(-1)
    : undefined });
}
