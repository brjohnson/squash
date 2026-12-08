# Squash rating tracker

After many years of being frustrated with the insanity required to play tennis in NYC, I'm trying out squash — and built [a mini site](https://squash.barrettjohnson.me) to keep track of my rating. Squash has a very [interesting and precise rating algorithm](https://squashmagazine.com/2021/11/the-ratings-game-an-analysis-of-us-squash-ratings/) that lends itself well to visualization and data obsessions.

<figure>
  <img src="https://squashmagazine.com/wp-content/uploads/2021/11/Chart-2.png" alt="Squash rating impact on winning chances" width="600">
  <figcaption><em>Squash ratings: part art, part science</em></figcaption>
</figure>

## What it does

- Tracks rating history with an interactive, responsive SVG chart.
- Summarizes match, game and point performance, with head-to-head records.
- Provides a match calendar, filters and paginated match history.
- Adapts to desktop and mobile, with a persistent light/dark theme controlled by a small double-yellow-dot squash ball.
- Gives me something new to talk about with my squash buddies.

## How it's built

The frontend is plain HTML, CSS and JavaScript. No frontend framework or build step is needed. The chart is drawn directly in SVG, with date-proportional coordinates, smoothed segments, tooltips and resize-aware rendering.

Rating observations are stored in JSON. A scheduled GitHub Actions workflow runs a Python script daily to retrieve the public US Squash rating endpoint and append the latest observation. Historical screenshot-derived dates are estimates; missing observations are not fabricated by the chart. Match results are currently imported manually because the public match endpoint does not return the required history without authentication. 

Cloudflare Workers serves the static assets, with deployment from GitHub. The project is intentionally small: the data, interface and update workflow are easy to inspect and change independently.
