import { readFile } from "node:fs/promises";
import path from "node:path";
import { denyStudioAccess } from "@/lib/studio-auth.mjs";

const generatedWav =
  /^(?:preview-)?[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-(?:voice|score)\.wav$/i;

export async function GET(
  request: Request,
  { params }: RouteContext<"/api/audio-file/[name]">,
) {
  const denied = denyStudioAccess(request);
  if (denied) return denied;

  const { name } = await params;
  if (!generatedWav.test(name)) {
    return Response.json({ error: "Le fichier audio demandé n’existe pas." }, { status: 404 });
  }

  const filename = path.join(process.cwd(), "public", "zadar-runtime", name);
  let audio: Buffer;
  try {
    audio = await readFile(filename);
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
      return Response.json({ error: "Le fichier audio demandé n’existe plus." }, { status: 404 });
    }
    throw error;
  }

  return new Response(new Uint8Array(audio), {
    headers: {
      "Cache-Control": "no-store",
      "Content-Length": String(audio.length),
      "Content-Type": "audio/wav",
    },
  });
}
