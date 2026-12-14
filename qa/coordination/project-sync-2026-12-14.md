# TORLINA project sync and handoff — 2026-12-14

## Shared source of truth

- Repository: `https://github.com/lucianbrn/torlina-gwynn-oak`
- Codex implementation branch: `codex-build`. Codex may publish work here; do not force-push.
- Muse owns review, integration to `main`, and production deployment. After each integration, record the exact `main` commit and deployed URL/status in the Muse project thread and GitHub history.
- Before starting work, fetch and integrate the latest `origin/main`; before review, publish the exact `codex-build` commit and a concise test/evidence report.
- Production URL recorded by the project brief: `https://torlina-gwynn-oak.vercel.app/`. The URL is canonical; the commit currently served still needs a deployment-level check when Muse next reviews.

## Current handoff point

- Latest shared `origin/main` observed on 2026-12-14: `260d5e7` (owner-uploaded Low Places tracks).
- Muse radio mix delivery: `c816550` (four mix files).
- Codex Job 04 radio work: `e1f271b`, report `b0f4104`, Ram fallback correction `9f2821c`.
- Codex has now merged `origin/main` into `codex-build` at local merge commit `16e511a`; this includes the four mixes and three Low Places tracks without modifying their bytes. Publish this merge before continuing feature edits.
- Job 04 remains under review; the all-nine in-car screenshot acceptance evidence is still outstanding. Do not represent the implementation report as final acceptance.
- Preserve the current default quality setting. Do not touch middleware or audio source files as part of radio wiring.

## Claude Code history visibility

No Claude-named branch, remote, or handoff note was visible in the fetched repository refs and project files during this sync. This does not establish that no Claude Code work exists: local Claude history may not have been committed or pushed. To reconcile it safely, bring its commit hash, branch/remote, patch, or transcript into this shared repository/thread, then compare before integrating. Do not overwrite unknown work.

## Update protocol

For each meaningful project change, the worker posts: (1) branch and exact commit, (2) files/assets changed, (3) checks run and results, (4) remaining acceptance gaps, and (5) canonical deployment URL plus deployed commit when applicable. The next worker fetches first and replies with the exact base commit it is using. This makes Muse, Codex, and any Claude Code handoff converge on Git history instead of relying on stale browser tabs or chat summaries.
