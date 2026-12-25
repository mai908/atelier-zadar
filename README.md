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

The gallery reuses the existing local Apple Vision output in `data/visual-analysis.json`. Categories are visual subject groupings, not proof that different photographs belong to the same project or depict a particular construction stage. Duplicate files and unsupported images are not shown in the public gallery. Each category is a horizontal, lazy-loaded carousel with fullscreen navigation.

The contact form sends requests only when `ZADAR_CONTACT_WEBHOOK_URL` is configured on the server. `ZADAR_CONTACT_WEBHOOK_TOKEN` may be set for a bearer token. Without the endpoint, the form returns an explicit unavailable response and does not store or claim to send the request. Configure a receiving service and update the privacy notice with its identity and retention terms before public launch.

The official contact page currently publishes a telephone number, e-mail and an Aulnay-sous-Bois address. The second office address has an incomplete postal code on the source site; it is omitted pending verification. Confirm the legal company name, registration number, publication director, hosting provider, complete addresses and actual intervention area before publishing.

The current source library contains photographs but no video footage. Consequently, video stabilization, source-audio mixing, slow-motion video and video-specific perspective correction cannot be demonstrated. Photo movement, crop, grading and graphic overlays do not invent missing construction stages.

## Checks

```bash
npm test
npm run lint
npx tsc --noEmit
npm run build
```
