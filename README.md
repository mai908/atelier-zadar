# ZADAR Studio

ZADAR Studio reviews the local `public/` library before producing individual cinematic Remotion films. Source images are preserved. Date-based sessions remain provisional until an editor manually merges related sessions and explicitly approves each project.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the public French website. The internal video review and export dashboard remains available at `/studio`. `predev` scans `public/` and refreshes `public/media-manifest.json`. Refresh the inventory manually with:

```bash
npm run media:manifest
```

The manifest includes source paths, dimensions, quality scores, exact hashes, perceptual similarity suggestions, capture dates found in timestamped filenames, project groups and export eligibility. Exact file duplicates are marked separately; visually similar photographs remain available because they may show meaningful construction details. The logo and framework assets are excluded from project footage. Damaged and unsupported originals are listed with a reason and are never modified.

## Project review and classification

Assets in an existing source subfolder are grouped by that folder. Root-level assets are grouped by the `YYYY-MM-DD` in their filename. These date-based groups are explicitly provisional: a shared date does not prove that photos belong to one realization. The dashboard lets editors create and rename projects, reassign individual photos, label verified construction stages, and save before/after pairs. Corrections persist in `data/project-overrides.json`; generated state is kept separate from source media.

The first dashboard view shows every candidate group and all its source-media thumbnails, including placeholders for damaged files. Sessions are never merged automatically. Editors can explicitly merge a whole session into another candidate and approve a final project; changing its media assignment revokes that approval. Production previews and MP4 exports are gated to approved individual projects only. Brand and workshop compilations are not exportable. Corrections and approvals persist in `data/project-overrides.json`, separate from original media.

The timeline is chronological by filename timestamp until manually reordered. Auto duration allocates 2.4 seconds per selected image and refuses selections that exceed 60 seconds rather than producing a longer film. Fixed and custom durations are limited to 30, 45 and 60 seconds (custom: 30–60 seconds). Large groups must be curated to meaningful images before preview or export.

The four selectable directions are luxury architecture, artisan documentary, construction transformation and architectural editorial. Suggestions are session-based starting points, not automated visual analysis.

## Sound and export

On macOS, the preview generates narration exclusively with the locally available `say` voice `Marie`. The installed system identifies this voice as fr-FR and female. `afconvert` writes WAV files. An original ambient score is synthesized locally; its level is reduced while narration is playing and raised afterward. There are no external music tracks or workshop sound recordings in the supplied media, so no source sound effects are claimed.

Export renders a 30 fps H.264/AAC MP4 on the local server. Remotion's FFprobe verifies video/audio streams, codec and duration; FFmpeg decodes the audio to PCM and the server measures RMS/peak levels before returning a download. Failed or silent exports are not returned as successful. Exports are written to `public/exports/`; temporary export audio and bundles are removed. Hosted serverless platforms may impose shorter render limits than local Next.js.

## Public website

The public site includes the home page, realizations, project detail pages, a category-based photo gallery, the workshop page, contact, legal notices and privacy information. The new metallic logo is `public/ ZADAR logo.png`; source photographs and the video-production files remain in place.

The public portfolio is defined in one place, `lib/portfolio.mjs`: projects, French copy, photo order, comparisons and video. Client originals stay untouched in `public/`; `npm run media:portfolio` writes optimized WebP/MP4 files to `public/media/`, and `npm run media:manifest` indexes them. The manifest never lists originals already used as a source, nor legacy `PHOTO-YYYY-MM-DD…` files, so old portfolio content cannot return during a build. A missing photo is logged and skipped; it does not break a page. The gallery shows the four films, then one lazy-loaded carousel per project, with fullscreen navigation.

The contact form sends requests only when `ZADAR_CONTACT_WEBHOOK_URL` is configured on the server. `ZADAR_CONTACT_WEBHOOK_TOKEN` may be set for a bearer token. Without the endpoint, the form returns an explicit unavailable response and does not store or claim to send the request. Configure a receiving service and update the privacy notice with its identity and retention terms before public launch.

The official contact page currently publishes a telephone number, e-mail and an Aulnay-sous-Bois address. The second office address has an incomplete postal code on the source site; it is omitted pending verification. Confirm the legal company name, registration number, publication director, hosting provider, complete addresses and actual intervention area before publishing.

The source library contains one short site-visit video, published without its original sound. For the studio, video stabilization, source-audio mixing, slow-motion video and video-specific perspective correction cannot be demonstrated. Photo movement, crop, grading and graphic overlays do not invent missing construction stages.

## Studio access

`/studio`, its APIs (`/api/projects`, `/api/media`, `/api/audio`, `/api/audio-file`, `/api/export`), `/media-manifest.json`, `/exports` and `/zadar-runtime` require HTTP Basic authentication, checked on the server in `proxy.ts` and again in each route. The user name is `zadar`; the password is the server-only variable `ZADAR_STUDIO_PASSWORD` (16 characters or more). Never commit it. Without it, production answers 503 and stays closed; `next dev` stays open for local work.

`proxy.ts` also returns a real 404 for unknown `/realisations/…` addresses.

## Daily report

`reporting/` builds the owner's daily report and the monthly PDF. Setup, variables and activation steps are in `reporting/README.md` (French). `npm run rapport` only writes local files to the git-ignored `rapports/`; it never sends anything.

## Films

The four brand films live in `films/`. `films/timelines.mjs` is the single edit list: picture (`films/Films.tsx`, Remotion) and sound (`films/audio.mjs`) both read it, so cuts, narration and effects stay in sync.

```bash
node films/prepare.mjs     # graded stills and video frames -> films/.work (ignored by git)
node films/audio.mjs 0     # soundtrack and WebVTT for film 0-3
node films/render.mjs 0    # master, web version and poster
```

`films/masters/` (high-quality masters) and `films/.work/` are git-ignored. Web versions, posters and French subtitles are in `public/films/`; `lib/films.mjs` feeds the gallery and home page. Narration takes are in `films/voix/`. Sound sources and licences are listed in `films/CREDITS.md`; the CC BY credits in the legal notice must stay online.

`scripts/build-logo-dark.mjs` derives the dark-background logo from the untouched original.

## Checks

```bash
npm test
npm run lint
npx tsc --noEmit
npm run build
```
