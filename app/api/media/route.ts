import { readProjectState } from "@/lib/project-storage";
import { denyStudioAccess } from "@/lib/studio-auth.mjs";

export async function GET(request: Request) {
  const denied = denyStudioAccess(request);
  if (denied) return denied;

  const { manifest } = await readProjectState();
  return Response.json(manifest, {
    headers: { "Cache-Control": "no-store" },
  });
}
