import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { applyProjectOverrides } from "./project-model";
import type { MediaManifest } from "./media-types";
import type { ProjectOverrides } from "./project-model";

export async function readProjectOverrides(): Promise<ProjectOverrides> {
  const filename = path.join(process.cwd(), "data", "project-overrides.json");
  try {
    return JSON.parse(await readFile(filename, "utf8")) as ProjectOverrides;
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") return {};
    throw error;
  }
}

export async function readProjectState() {
  const filename = path.join(process.cwd(), "public", "media-manifest.json");
  const [manifestText, overrides] = await Promise.all([
    readFile(filename, "utf8"),
    readProjectOverrides(),
  ]);
  const baseManifest = JSON.parse(manifestText) as MediaManifest;
  return {
    baseManifest,
    overrides,
    manifest: applyProjectOverrides(baseManifest, overrides),
  };
}

export async function writeProjectOverrides(overrides: ProjectOverrides) {
  const filename = path.join(process.cwd(), "data", "project-overrides.json");
  const temporary = `${filename}.${randomUUID()}.tmp`;
  await mkdir(path.dirname(filename), { recursive: true });

  try {
    await writeFile(temporary, `${JSON.stringify(overrides, null, 2)}\n`, { flag: "wx" });
    await rename(temporary, filename);
  } finally {
    await rm(temporary, { force: true });
  }
}
