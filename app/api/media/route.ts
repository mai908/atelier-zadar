import { readProjectState } from "@/lib/project-storage";

export async function GET() {
  const { manifest } = await readProjectState();
  return Response.json(manifest, {
    headers: { "Cache-Control": "no-store" },
  });
}
