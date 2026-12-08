# Squash

[Live dashboard](https://squash.barrettjohnson.me)

A small personal analytics project that turns my squash results into a useful, deliberately designed dashboard. I started playing squash in 2026 and wanted a better way to understand my progress than checking a rating in isolation.

## What it does

- Tracks rating history with an interactive, responsive SVG chart.
- Summarizes match, game and point performance, with head-to-head records.
- Provides a match calendar, filters and paginated match history.
- Adapts to desktop and mobile, with a persistent light/dark theme controlled by a small double-yellow-dot squash ball.

## How it's built

The frontend is plain HTML, CSS and JavaScript. No frontend framework or build step is needed. The chart is drawn directly in SVG, with date-proportional coordinates, smoothed segments, tooltips and resize-aware rendering. The interface uses a compact neutral palette, restrained glass effects and squash-yellow accents.

Rating observations are stored in JSON. A scheduled GitHub Actions workflow runs a Python script daily to retrieve the public US Squash rating endpoint and append the latest observation. Historical screenshot-derived dates are estimates; missing observations are not fabricated by the chart. Match results are currently imported manually because the public match endpoint does not return the required history without authentication. Opponent ratings reflect the import, not the date of each match.

Cloudflare Workers serves the static assets, with deployment from GitHub. The project is intentionally small: the data, interface and update workflow are easy to inspect and change independently.

## Run locally

```sh
python3 -m http.server 8000 --directory public
````

Open http://localhost:8000.

## Design approach

I wanted the site to feel more like a personal instrument than a generic sports dashboard: a clear hierarchy, minimal chrome, responsive layout and a few details that reward interaction. This is an ongoing experiment in combining product thinking, visual design and lightweight engineering, built iteratively with AI-assisted development.
