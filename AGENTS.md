# MaxNow Agent Notes

Read this file before making code changes in this repository.

## First Checks

- Run `git status --short` before editing.
- Do not make code or document changes directly on `main`.
- Before editing, create or switch to a short-lived branch from the latest `main`.
- Use `feature/<short-demand-name>` for new features and `bugfix/<short-bug-name>` for fixes, unless the owner asks for another branch name.
- After the work is checked, merge the branch back into `main` or ask the owner before merging if the change is risky.
- 当 Owner 表达“没问题了，合进去吧”“合码”“合入主分支”等意图时，固定理解为：把已完成工作合入远端 `origin/main`，然后切回本地 `main` 并执行 `git pull`，让本地 `main` 与远端保持一致。
- 当 Owner 要求“记录一下”“加个待办”“记个待办”等轻量文档记录时，完成文档更新和必要检查后，默认直接合入远端 `origin/main`，不要停在本地分支或 PR，除非本次改动存在明显风险、包含无关改动、或 Owner 明确要求不要合并。
- If there are unrelated user changes, preserve them and work around them.
- Read `SPEC.md` before changing product behavior.
- Read `STYLE_CONTEXT.md` before changing Dash or Blog frontend styles.
- For Dash or Blog UI changes, treat `STYLE_CONTEXT.md` as an execution checklist: new or moved cards/widgets must inherit their component family's hover/focus selectors, transitions, border/shadow treatment, responsive constraints, and cache-version updates.
- When UI elements are meant to align in one row, verify geometry in the browser or DOM measurements, including same top, same bottom, same height, and no horizontal overflow; do not rely on visual placement alone.
- Read `CONTEXT.md` when the task depends on project direction, context strategy, automation scope, or next-step planning.
- Read `ROADMAP.md` when the task asks what remains, what to do next, or how to sequence work.
- Use the Windows SSH alias `maxnow` for the current MaxNow server. See `SERVER_RUNBOOK.md` for the current host and paths.
- Read `SERVER_RUNBOOK.md` before operating the MaxNow server over SSH or changing nginx/server deployment state.
- For any Wenda course query or mutation, or any change to Wenda booking / waitlist / cancellation / transfer scripts, runners, configuration, or systemd entrypoints, read `WENDA_BOOKING_AGENT.md` completely first and update it in the same branch when those entrypoints change.
- For OpenClaw behavior, read `openclaw/maxnow-dashboard/SKILL.md`.

## Completion Records

- After completing a feature, server operation, automation setup, data pipeline, or project-structure change, update the repository records in the same branch before finishing.
- Move completed work out of `ROADMAP.md` Now / Next / Blocked and into Done when applicable.
- Add an `UPDATE_LOG.md` entry for meaningful changes to page behavior, data flow, server state, deployment, automation, or repository rules.
- Update `CONTEXT.md` when the change affects agent handoff context, current gaps, file responsibilities, automation boundaries, server state, or recommended next steps.
- Update `SERVER_RUNBOOK.md` when the change affects SSH, nginx, GitHub CLI, deployment, cron/systemd timers, server paths, auth state, or operational commands.
- When adding, removing, or changing server cron/systemd timers that are part of MaxNow operations, update the Cloud service tab copy in `dash/index.html` in the same branch so the displayed automation inventory does not drift from the server.
- Every completed owner-visible or operational change must bump `VERSION` and refresh `dash/data/project-meta.*` with `python scripts/update_data.py project-meta` before finishing. This includes small UI, copy, and layout adjustments; page capability changes; new data sources; new automation; and repository rule changes.
- Whenever `ROADMAP.md` Now / Next / Done changes, run `python scripts/update_data.py project-status` in the same branch. `scripts/check.py` must fail if `dash/data/project-status.*` no longer matches the current roadmap.
- Version bump policy: small UI / copy / layout adjustments, new page capabilities, new data sources, and new automation normally bump the final two-digit build segment, for example `1.0.0.00` -> `1.0.0.01`; a stable important feature module bumps patch and resets build, for example `1.0.0.99` -> `1.0.1.00`; large product phase changes bump minor or major.
- Do not leave completed work only in chat. If the owner asks to "记个待办", "优化待办", "做完了", "服务器搞好了", or similar, reflect that in the relevant repository documents.

## Project Shape

MaxNow is a private status workstation for `dash.maxnow.cn`.

- Page code is maintained by Codex or the owner.
- OpenClaw only updates data files.
- The site is static for v1: no login, database, or backend API.

## File Boundaries

Codex or the owner may edit:

```text
dash/index.html
dash/styles.css
dash/app.js
dash/data/ricky.json
dash/data/ricky.js
dash/data/life-foods.json
dash/data/life-foods.js
dash/data/ballet.json
dash/data/ballet.js
dash/data/ballet-session.json
dash/data/ballet-session.js
dash/data/codex-macos-usage.json
dash/data/codex-macos-usage.js
dash/data/codex-server-usage.json
dash/data/codex-server-usage.js
blog/preview.html
blog/preview.css
SPEC.md
STYLE_CONTEXT.md
README.md
DEPLOY.md
SERVER_RUNBOOK.md
WENDA_BOOKING_AGENT.md
scripts/check.py
scripts/update_data.py
scripts/sync_system_status.py
scripts/sync_cloud_status.py
scripts/test_sync_cloud_status.py
server/maxnow-cloud-status.service
server/maxnow-cloud-status.timer
scripts/sync_wiki_todos.py
scripts/sync_openclaw_usage.py
scripts/sync_codex_usage.py
scripts/sync_token_usage.py
scripts/report_codex_usage.ps1
scripts/report_codex_usage_hidden.vbs
scripts/install_local_codex_usage_task.ps1
scripts/report_codex_usage.sh
scripts/install_local_codex_usage_launchd.sh
scripts/refresh_token_usage_on_server.sh
scripts/refresh_token_sources_on_server.sh
scripts/sync_project_meta.py
scripts/sync_weather.py
scripts/sync_ricky_travel.py
scripts/sync_life_foods.py
scripts/sync_ballet.py
scripts/probe_schoolpal_session.py
scripts/test_probe_schoolpal_session.py
scripts/cancel_ballet.py
scripts/run_ballet_cancellation.sh
scripts/test_cancel_ballet.py
scripts/test_sync_ballet.py
scripts/sync_ballet_session_status.py
scripts/test_sync_ballet_session_status.py
scripts/manage_wenda_session_probe.py
server/maxnow-ballet-sync.service
server/maxnow-ballet-sync.timer
server/maxnow-ballet-full-sync.service
server/maxnow-ballet-full-sync.timer
server/maxnow-ballet-session-status.service
server/maxnow-ballet-session-status.timer
server/maxnow-ballet-session-status.sysusers
server/maxnow-ballet-session-log-export.service
server/maxnow-wenda-session-credential.path
server/maxnow-wenda-session-handoff.service
server/maxnow-wenda-session-probe@.service
server/maxnow-auth-locations.conf
VERSION
CONTEXT.md
ROADMAP.md
IDEAS.md
UPDATE_LOG.md
openclaw/maxnow-dashboard/SKILL.md
openclaw/last-30/SKILL.md
```

OpenClaw routine jobs may edit only data files allowed by the active skill:

```text
dash/data/dashboard.json
dash/data/dashboard.js
dash/data/ai-news.json
dash/data/ai-news.js
dash/data/last-30.json
dash/data/last-30.js
dash/data/wiki-todos.json
dash/data/wiki-todos.js
dash/data/openclaw-usage.json
dash/data/openclaw-usage.js
dash/data/codex-usage.json
dash/data/codex-usage.js
dash/data/codex-macos-usage.json
dash/data/codex-macos-usage.js
dash/data/codex-server-usage.json
dash/data/codex-server-usage.js
dash/data/token-usage.json
dash/data/token-usage.js
dash/data/project-meta.json
dash/data/project-meta.js
dash/data/project-status.json
dash/data/project-status.js
dash/data/life-foods.json
dash/data/life-foods.js
```

OpenClaw routine jobs must not edit page code or documentation.

## Data Rules

- Cloud monitoring reads only the sanitized, runtime-only `dash/data/cloud-status.json` link. Keep the publisher separate from course access. Never commit runtime snapshots, credentials, identity fields or raw errors.

- Dounai was retired at the owner request on 2026-10-11. Do not restore its UI, cron, credentials, or data.

- `dash/data/dashboard.json` owns manual personal state, daily log, timeline, system status, Home weather, and legacy Token fields. It must not own generated project mainlines or actions.
- `dash/data/ai-news.json` owns AI external inputs only.
- `dash/data/last-30.json` owns the rolling 30-day external AI signal memory: daily AI signals, weekly AI changes, 30-day AI mainlines, impact notes, and watch items.
- `dash/data/wiki-todos.json` owns the read-only MaxNow cache generated from personal-wiki `wiki/tasks/todo.json`.
- `dash/data/openclaw-usage.json` owns OpenClaw token usage aggregates and OpenRouter-equivalent cost estimates generated from server-side OpenClaw trajectory logs.
- `dash/data/codex-usage.json` owns Windows/local Codex token usage aggregates and OpenAI API-equivalent cost estimates generated from local `.codex/sessions` `token_count` plus `turn_context.model` events; it is kept as the Windows-compatible ledger and must not export prompt or response body text.
- `dash/data/codex-macos-usage.json` owns macOS Codex token usage aggregates and OpenAI API-equivalent cost estimates generated from the macOS local `.codex/sessions`; it labels the source as `Codex macOS` and must not export prompt or response body text.
- `dash/data/codex-server-usage.json` owns server Codex token usage aggregates and OpenAI API-equivalent cost estimates generated from server-side `/root/.codex/sessions`; it must follow the same no prompt / response body export rule.
- `dash/data/token-usage.json` owns the combined Token page ledger generated from OpenClaw and Codex source ledgers.
- `dash/data/project-meta.json` owns the displayed MaxNow version, deploy note, and recent update summaries generated from `VERSION`, Git state, and `UPDATE_LOG.md`.
- `dash/data/project-status.json` owns Home project mainlines and actions generated explicitly from `ROADMAP.md`. It records `sourceUpdatedAt`, `generatedAt`, a roadmap fingerprint, and the stale threshold; routine server `runtime` jobs and OpenClaw must not overwrite it.
- `dash/data/ricky.json` owns the read-only "我和 Ricky" map, places, trip records, notes, and optional photo/source links.
- `dash/data/life-foods.json` owns the read-only Life page food picker candidates generated from personal-wiki `wiki/life/food-picker.md`; the frontend can temporarily select/unselect candidates and randomize locally, but must not write back to personal-wiki.
- `dash/data/ballet.json` owns the sanitized Ballet page read model generated by the isolated server sync. Source record identifiers stay in `/var/lib/maxnow-ballet`; PHPSESSID, Cookie, OAuth data, member identifiers, raw responses, and credential fingerprints must never enter Git, frontend data, or logs.
- `dash/data/ballet-session.json` is the checked-in safe fallback for the public, sanitized lifecycle-experiment status. Production serves the same schema from `/var/lib/maxnow-ballet-session-status/public` through authenticated nginx exact aliases, so the non-root publisher never needs write access to the Git worktree. It may expose timestamps, interval, verified-alive duration, sample counts, terminal state, and safe error copy; it must not expose Cookie values, Session fingerprints, run IDs, unit names, log paths, URLs, response hashes, response bodies, credential versions, or member identifiers. Updating it must never change `ballet.json` course freshness.
- Do not update `dash/data/*.json` or `dash/data/*.js` when the owner asks for MaxNow project todos, feature planning, roadmap updates, or "what should MaxNow build next"; update `ROADMAP.md`, `IDEAS.md`, `CONTEXT.md`, or `UPDATE_LOG.md` instead.
- For Last-30 AI external signals, prefer free public sources first: official blogs/RSS, GitHub releases, Hacker News, Reddit/public community sources, arXiv, GDELT or similar free indexes. Do not make X/Twitter a hard dependency unless the owner explicitly approves paid API usage.
- Only change data files when the owner explicitly asks to update the displayed dashboard/status data, or when running an approved data maintenance task.
- Regenerate each `.js` wrapper from its matching JSON file.
- Validate JSON before finishing data changes.
- Use `python scripts/sync_wiki_todos.py` to refresh `dash/data/wiki-todos.*` from private personal-wiki through the local or server `gh` login; never put GitHub tokens in frontend code.
- Use `python scripts/sync_system_status.py` to refresh machine-collected `automation` and `system` fields in `dash/data/dashboard.*`; do not let it overwrite owner judgment fields such as today or journal.
- Use `python scripts/sync_weather.py` or `python scripts/update_data.py weather` to refresh the Home weather card for Beijing Haidian District; `runtime` also runs this refresh.
- Use `python scripts/sync_openclaw_usage.py` or `python scripts/update_data.py openclaw-usage` on the server to refresh OpenClaw token usage from `/root/.openclaw`; costs are estimates using OpenRouter model prices, not real provider billing.
- Use `python scripts/sync_codex_usage.py` or `python scripts/update_data.py codex-usage` to refresh the Windows/local-compatible Codex token ledger from `.codex/sessions`; export token usage, completed-task active duration, model name, timestamp, source label, and equivalent cost fields, never prompt or response body text.
- Use `python scripts/update_data.py codex-macos-usage --source-only` on the owner's macOS machine to refresh only `dash/data/codex-macos-usage.*`; the server-side timer merges `dash/data/token-usage.*`.
- Use `python scripts/update_data.py codex-server-usage` on the server as root to refresh server Codex usage from `/root/.codex/sessions`; it writes `dash/data/codex-server-usage.*` and then merges `dash/data/token-usage.*`.
- Use `python scripts/sync_token_usage.py` or `python scripts/update_data.py token-usage` to merge OpenClaw and Codex ledgers into the unified Token page ledger.
- Use `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/install_local_codex_usage_task.ps1` on the owner's Windows machine to install local Codex usage reporting. The scheduled task runs `scripts/report_codex_usage_hidden.vbs` through `wscript.exe`, which launches `scripts/report_codex_usage.ps1` with window style 0; it may only commit and push `dash/data/codex-usage.*`.
- Use `bash scripts/install_local_codex_usage_launchd.sh` on the owner's macOS machine to install local Codex usage reporting through launchd. The launchd job runs `scripts/report_codex_usage.sh`; it may only commit and push `dash/data/codex-macos-usage.*`, labels the source as `Codex macOS`, and must not SSH-trigger server token merging.
- Use `scripts/refresh_token_sources_on_server.sh` from root crontab at minute `05` of every hour to refresh OpenClaw and Codex server source ledgers. Use `scripts/refresh_token_usage_on_server.sh` from the server `ubuntu` crontab at minute `10` to pull local source ledgers and merge `dash/data/token-usage.*`. The merge must preserve server runtime `openclaw-usage.*` and `codex-server-usage.*` before pulling.
- Use `python scripts/sync_project_meta.py` or `python scripts/update_data.py project-meta` to refresh the MaxNow version and recent update module.
- Use `python scripts/sync_ricky_travel.py` or `python scripts/update_data.py ricky-travel` to refresh the "我和 Ricky" travel map from personal-wiki `wiki/relationships/ricky-travel.json`.
- Use `python scripts/sync_life_foods.py` or `python scripts/update_data.py life-foods` to refresh the Life page food picker candidates from personal-wiki `wiki/life/food-picker.md`.
- Use the root-owned fixed copy of `scripts/sync_ballet_session_status.py` only through `maxnow-ballet-session-status.service`. It runs as the dedicated no-login `maxnow-ballet-status` user, reads group-restricted local JSONL plus the non-secret experiment config, and writes only `/var/lib/maxnow-ballet-session-status/public/ballet-session.*`; nginx maps those files to the authenticated `/data/ballet-session.*` URLs. The publisher must run with network access disabled and all PHPSESSID credential paths inaccessible.
- Use `python scripts/sync_ballet.py` only through the documented isolated systemd units or with synthetic fixtures. Production access is GET-only; an auth failure must preserve the last-good read model and block further network attempts until the non-secret credential version changes.
- Use `python scripts/sync_ai_last30.py` or `python scripts/update_data.py ai-last30` to refresh free external AI signals into `dash/data/ai-news.*` and `dash/data/last-30.*`.
- Prefer `python scripts/update_data.py runtime` for server runtime refreshes, including wiki todos, Ricky travel records, Life food candidates, weather, system status, and project metadata; use `python scripts/update_data.py wrap all` for wrapper regeneration. Run `python scripts/update_data.py project-status` whenever ROADMAP Now / Next / Done changes; it updates only `project-status.*` and never overwrites `dashboard.today`.
- Use `python scripts/check.py` for local consistency checks when data wrappers or docs change.

## Product Direction

- Home is about personal status, not news.
- Token is an independent usage page.
- AI daily picks are secondary external inputs, capped at 3 visible items.
- Keep the interface calm, compact, and operational.
- Record new product ideas in `IDEAS.md`.
- Record executable next steps and phase planning in `ROADMAP.md`.
- Record intentional project updates in `UPDATE_LOG.md`.
- Keep the context map in `CONTEXT.md` current when the project structure or context strategy changes.
- Treat `CONTEXT.md` primarily as agent handoff context, not as an owner-facing report.

## Language Rules

- Owner-facing product documents should be written in Chinese.
- Agent-facing operational instructions may remain in English.
- When a document is meant for both the owner and agents, prefer Chinese for product meaning and concise English for execution rules only when useful.
