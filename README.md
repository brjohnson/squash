# brj / squash

Personal squash rating tracker with daily Club Locker snapshots and Cloudflare Workers hosting.

Deploy: Connect this repository to Cloudflare Workers Builds and use `npx wrangler deploy` as the deploy command. Cloudflare serves `public/` via the Wrangler configuration. The GitHub workflow stores daily observations in `public/ratings.json`.
