import { NextResponse, type NextRequest } from "next/server";
import { portfolioProjects } from "@/lib/portfolio.mjs";
import { servicePath, services } from "@/lib/services.mjs";
import { denyStudioAccess } from "@/lib/studio-auth.mjs";

const knownPaths = new Set([
  ...portfolioProjects.map(({ slug }) => `/realisations/${slug}`),
  ...services.map(({ slug }) => servicePath(slug)),
]);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Une réalisation ou un service inconnu reçoit une vraie 404 avant le début du rendu.
  if (pathname.startsWith("/realisations/") || pathname.startsWith("/services/")) {
    return knownPaths.has(pathname)
      ? NextResponse.next()
      : NextResponse.rewrite(new URL("/page-introuvable", request.url));
  }

  return denyStudioAccess(request) ?? NextResponse.next();
}

// Le formulaire public (/api/contact) n'est volontairement pas concerné.
export const config = {
  matcher: [
    "/realisations/:slug",
    "/services/:slug",
    "/studio/:path*",
    "/api/projects/:path*",
    "/api/media/:path*",
    "/api/audio/:path*",
    "/api/audio-file/:path*",
    "/api/export/:path*",
    "/media-manifest.json",
    "/exports/:path*",
    "/zadar-runtime/:path*",
  ],
};
