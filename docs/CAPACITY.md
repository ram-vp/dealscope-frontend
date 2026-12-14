# Capacity and unattended failure modes

Measured 14 Dec 2026 on `main` at `6f9ad85`: 2,332 companies, 727 deals, local `pnpm build` (Next 16.5, Turbopack).

## Size today

| Item | Size | Notes |
|---|---|---|
| `data/*.json` (7 files) | 11.2 MB | news 6.4, companies 2.5, narratives 2.1, deals 0.2 MB. Build input only; none is served raw |
| Static pages | 269 | 256 `/data/company/<n>` shards + `/data/universe` + 12 pages/metadata routes |
| Prerendered output (`.next/server/app`) | 12 MB | `/data/universe` 1.1 MB raw, 283 KB brotli; largest shard 57 KB raw |
| Client JS (`.next/static/chunks`) | 0.9 MB raw, 245 KB gzip | Home page loads 235 KB gzip of it |
| First visit (cold cache) | about 0.65 MB | HTML 15 KB + JS 235 KB + universe 283 KB + fonts; a tear sheet adds one ~28 KB shard |

## Headroom on Vercel Hobby

- Bandwidth, 100 GB/month (documented): about 150,000 cold first visits a month. Repeat visits are mostly cached.
- Per-file size: no limit is hit. The biggest file is 1.1 MB. The 100 MB figure is the Hobby upload limit for a CLI deploy, not a per-file serving cap (not certain; Git deploys build on Vercel).
- Build time, 45 min (documented): local build: 1.8 s compile, 6 s typecheck, 2 s prerender. Edge requests (1M/month) and deploys per day (100) are uncertain current figures; data releases are 1 to 3 deploys a day.

## Growth risk (+60 companies a quarter)

- Universe file: about +28 KB raw / +7 KB brotli a quarter, so about 0.3 MB brotli after 2 years. The per-visit cost grows about 2.5% a quarter.
- `news.json` is the fastest-growing input (6.4 MB). It is split into the 256 shards, so visitors don't download it, but it makes builds slower.

## Unattended failure modes (apply-data-bot.yml and the merge-bot token)

| Case | What happens | What the owner sees |
|---|---|---|
| Merge-bot App key rotated/revoked, App uninstalled | `Mint merge-bot token` has `continue-on-error`, so the job falls back to `GITHUB_TOKEN`. Under "Protect main" the push is refused, and after 8 tries: "Could not push to main" | Only a `::warning::` on the run, then a red run. The backend `wait_for_frontend_pr.sh` times out, which sends a Healthchecks daily/news **fail** ping. There is no alert that names the token |
| `DEALSCOPE_MERGE_APP_ID` variable deleted | Mint step skipped; same as above | Same as above |
| Push-triggered run never starts (runner not acquired) | The hourly sweep (`23 * * * *`) picks up the newest orphan `price-sync/*` after 15 min. `promote/*` is never swept | If the sweep also misses: Healthchecks fail ping from the backend; the backend watchdog's "[DealScope] Pipeline health" issue after the branch has waited 6 h |
| GitHub skips or delays the cron | No sweep. Nothing on the frontend side notices | Backend watchdog (every 6 h) reports stale prices once they are 2 or more weekdays behind, and the stuck branch after 6 h |
| Run cancelled before the merge | Nothing merged; the branch stays | As for a stuck branch: the sweep retries it, the watchdog reports it after 6 h |
| Run cancelled after the push to main, before the canary | Data is live but was never canary-checked; no rollback | Nothing. The backend already saw the "Squash-merged" comment and pinged success |
| Deploy takes more than 20 min | `ok=unknown`, run fails, **no rollback** (on purpose) | A red run only. There is no issue and no Healthchecks ping |
| Deploy or canary fails | Revert PR plus "[DealScope] Data release rolled back" issue | That issue. Backend Healthchecks stays green (the merge already happened) |
| Rollback PR cannot be merged (token gone) | The 8 merge attempts fail silently (`&& break`), yet the issue is still created saying the release "was reverted automatically" | A misleading issue. The bad data stays live and the revert PR stays open |
Failure emails for a red run go to the account GitHub treats as the actor. For pushes made by an App this may be nobody (unverified), so the Healthchecks and watchdog paths above are the reliable signals.
