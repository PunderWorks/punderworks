# Jessica's PunderWorks

The website for [PunderWorks](https://punderworks.com): open-source droid-building PCBs, available at cost. It's a static [Astro](https://astro.build) site hosted on Cloudflare as a static-assets Worker. It takes no payments: each board page sends buyers to the fab house that makes it.

Guidance for contributors and AI agents, including the content model and design rules, is in [AGENTS.md](AGENTS.md).

## Develop

You need Node 24 (see `.node-version`). pnpm's version is pinned in `package.json`; run `corepack enable` once so `pnpm` uses it.

```sh
pnpm install
pnpm dev        # http://localhost:4321
pnpm test       # unit tests (Vitest)
pnpm coverage   # unit tests with a coverage report
pnpm build      # type-check and build to dist/
pnpm preview    # serve dist/
pnpm check:links  # after a build: find broken internal links
```

## Edit content

| What | Where |
| --- | --- |
| Boards (storefront entries) | `src/content/boards/<slug>.md`: one file per board. The fields are documented in AGENTS.md. |
| FAQ | `src/content/faq/<slug>.md`: one file per question. |
| About and Support pages | `src/pages/about.astro`, `src/pages/support.astro` |
| Board docs | In each board's own repo under `docs/`, pulled in at build time once the board has a `docsRef`. |
| Colours, fonts, spacing | `src/styles/tokens.css` |

Anything still marked **Draft** on the site is placeholder text waiting to be rewritten. Search for `draft: true`, `DraftLabel`, and `TODO(Jess)` to find it. [TODO.md](TODO.md) lists everything left to do before and after launch, most important first.

## Deploy (Cloudflare Workers)

The site is a Worker that serves only static assets. `wrangler.jsonc` holds its config: the Worker's name, the `dist` folder, and serving `404.html` for missing pages. Cloudflare reads that file on every deploy, so change it there rather than in the dashboard.

1. In the Cloudflare dashboard, go to **Workers & Pages → Create → Import a repository** and pick this repo.
2. Build settings:
   - **Build command:** `pnpm build`
   - **Deploy command:** `npx wrangler deploy`
   - **Production branch:** `main`
3. Under **Settings → Build → Variables and secrets**, add `GITHUB_TOKEN`: a fine-grained token with read-only access to public repos. The build uses it to pull board docs without hitting GitHub's rate limits. Store it as a secret, and never commit it.
4. Deploy. Cloudflare builds every push to `main` and runs `wrangler preview` for other branches, which needs the `previews` block in `wrangler.jsonc`.
5. Under **Settings → Domains & Routes**, add `punderworks.com` (and `www.punderworks.com`, if wanted). The domain has to be managed in Cloudflare first.

The site is live at https://punderworks.com. The Worker's own address, https://punderworks.jessica-janiuk.workers.dev, serves the same build; every page's canonical URL points to punderworks.com.

Cloudflare reads the Node version from `.node-version`. If its build image installs a pnpm that doesn't match `packageManager` in `package.json`, change the build command to `corepack enable && pnpm install --frozen-lockfile && pnpm build`.

Response headers (long-term caching for `/_astro/`, basic security headers) are in `public/_headers`.
