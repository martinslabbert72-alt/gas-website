# Portfolio Manifest — GAS v2 build

**Last updated:** 2026-04-25
**Status:** Initial triage — Carel walkthrough pending for category sign-off

## How this is structured

- **Source dump:** `01_Businesses/01_Graphics_Sign_Worx/Content/inbox/2026-04/` (16 raw WhatsApp files — untouched, source-of-truth)
- **Build assets:** `build_v2/assets/portfolio/installs/` (6 JPGs renamed for the gallery grid)
- **Reels (videos):** referenced by path only — not copied into build assets (10 files, ~117 MB total). Will be served from external host (FB / YouTube / Cloudflare Stream) once Carel locks the reels URLs.

## Image triage (6 jpegs — visible in portfolio.html grid)

| Build filename | Source filename | Category (pending Carel) | Notes |
|---|---|---|---|
| install-01.jpeg | WhatsApp Image 2026-04-15 at 11.13.57.jpeg | Untriaged | Likely vehicle wrap or signage install — confirm |
| install-02.jpeg | WhatsApp Image 2026-04-15 at 11.13.58.jpeg | Untriaged | Pair with 01 — same job |
| install-03.jpeg | WhatsApp Image 2026-04-15 at 13.38.41.jpeg | Untriaged | Different job, same day |
| install-04.jpeg | WhatsApp Image 2026-04-15 at 13.38.42.jpeg | Untriaged | Same job as 03 |
| install-05.jpeg | WhatsApp Image 2026-04-15 at 13.38.43.jpeg | Untriaged | Same job as 03 |
| install-06.jpeg | WhatsApp Image 2026-04-15 at 13.38.44.jpeg | Untriaged | Same job as 03 |

**Honest note:** filenames give no category hint and neither Cowork nor automated triage has visual context to guarantee category. Carel walkthrough required to label each as `wrap` / `signage` / `ppf` / `printed`.

## Video manifest (10 mp4s — referenced, not copied)

| Source path | Approx size | Suggested use | Status |
|---|---|---|---|
| Content/inbox/2026-04/WhatsApp Video 2026-04-09 at 14.00.01.mp4 | 9 MB | Reels strip candidate | Pending Carel |
| Content/inbox/2026-04/WhatsApp Video 2026-04-14 at 11.27.49.mp4 | 24 MB | Hero tape loop candidate (largest, likely longest) | Pending |
| Content/inbox/2026-04/WhatsApp Video 2026-04-14 at 18.53.43.mp4 | 11 MB | Reels candidate | Pending |
| Content/inbox/2026-04/WhatsApp Video 2026-04-14 at 19.17.48.mp4 | 9 MB | Reels candidate | Pending |
| Content/inbox/2026-04/WhatsApp Video 2026-04-15 at 07.19.56.mp4 | 7 MB | Reels candidate | Pending |
| Content/inbox/2026-04/WhatsApp Video 2026-04-15 at 07.41.27.mp4 | 14 MB | Reels candidate | Pending |
| Content/inbox/2026-04/WhatsApp Video 2026-04-15 at 11.13.56.mp4 | 12 MB | Reels candidate | Pending |
| Content/inbox/2026-04/WhatsApp Video 2026-04-15 at 15.36.56.mp4 | 4 MB | Short clip — possible hero loop | Pending |
| Content/inbox/2026-04/WhatsApp Video 2026-04-16 at 07.22.09.mp4 | 20 MB | Reels candidate | Pending |
| Content/inbox/2026-04/WhatsApp Video 2026-04-16 at 07.23.58.mp4 | 7 MB | Reels candidate | Pending |

## Why videos aren't inlined in /assets/

- ~117 MB total would inflate the static-site build dir 100×
- WhatsApp resolution + codec is not web-optimised; needs ffmpeg pass first (extract poster frame, transcode to MP4 H.264 + WebM, target <2 MB each)
- Hosting strategy not yet locked — likely FB reel embed (preferred per V2_BRIEF §9 #8) or Cloudflare Stream

## Next steps for the routine

1. Carel walkthrough — label each JPG with category + customer + date
2. Pick 1 mp4 as hero "tape loop" — extract 4 × 15-sec clips (wrap + signage + PPF + team wide) per V2_BRIEF §8
3. Pick 3 mp4s for reels strip — upload to FB, extract reel URLs, drop into homepage embed slot
4. Re-run this manifest with categories filled
5. Move triaged JPGs into `assets/portfolio/<category>/` subdirs and update portfolio.html data-category attributes
