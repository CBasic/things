# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repo Structure

Two independent parts:

```
/               — Python scripts using the Anthropic SDK
docs/           — Static GitHub Pages website (HHN35 fan reference site)
  index.html    — Single-page app shell
  css/style.css — Full stylesheet (dark horror theme)
  js/app.js     — Countdown timer, data rendering, nav toggle
  data/hhn35.json — All event data (single source of truth)
  .nojekyll     — Prevents Jekyll processing
.github/
  workflows/pages.yml — Auto-deploys docs/ to GitHub Pages on push to main
```

## Python Project

**Setup:**
```bash
python -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
cp .env.example .env  # then add your ANTHROPIC_API_KEY
```

**Commands:**
```bash
python main.py    # run the main script
pytest            # run tests
ruff check .      # lint
ruff format .     # format
```

**Architecture:** Uses the [Anthropic SDK](https://github.com/anthropics/anthropic-sdk-python). API key loaded from `.env` via `python-dotenv`. Default model is `claude-opus-4-6` with adaptive thinking (`thinking: {"type": "adaptive"}`).

**SDK patterns:**
- `client.messages.create(...)` — single request/response
- `client.messages.stream(...)` — streaming, use `.get_final_message()` for the complete response
- `client.beta.messages.tool_runner(...)` — automatic agentic loop with tools (beta)
- Always check `block.type` before accessing `block.text` since `response.content` is a list of typed blocks

## GitHub Pages Site

Pure static HTML/CSS/JS — no build step. The page fetches `data/hhn35.json` at runtime and renders all sections dynamically.

**Test locally:**
```bash
cd docs && python -m http.server 8080
# open http://localhost:8080
```

**Deploy:** Push to `main` — GitHub Actions automatically deploys `docs/` to GitHub Pages.

**GitHub Pages settings (one-time):** Repo Settings → Pages → Source: **GitHub Actions**

### Updating event data

All content lives in `docs/data/hhn35.json`. Schema:
- `event` — top-level metadata and ISO timestamps for countdown
- `tickets` — ticket types; `featured: true` gets accent border/CTA styling
- `houses` — 10 slots; set `announced: true` and fill `name`/`description` as reveals drop
- `eventNights.confirmed` — official Universal dates; `eventNights.estimated` — pattern-based estimates
- `keyDates` — milestone cards (types: `opening`, `closing`, `premium`, `halloween`)
- `announcements` — news cards (types: `official`, `house`, `dates`, `update`); newest first (highest `id` at top)
