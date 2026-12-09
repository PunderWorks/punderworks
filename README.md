# Jessica's PunderWorks

The website for [PunderWorks](https://punderworks.com): open-source droid-building PCBs, available at cost. It's a static [Astro](https://astro.build) site hosted on Cloudflare Pages. It takes no payments: each board page sends buyers to the fab house that makes it.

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

Anything still marked **Draft** on the site is placeholder text waiting to be rewritten. Search for `draft: true`, `DraftLabel` and `TODO(Jess)` to find it.

## Deploy (Cloudflare Pages)

1. In the Cloudflare dashboard, go to **Workers & Pages → Create → Pages → Connect to Git** and pick this repo.
2. Build settings:
   - **Framework preset:** Astro
   - **Build command:** `pnpm build`
   - **Build output directory:** `dist`
   - **Production branch:** `main`
3. Environment variables (Production and Preview):
   - `GITHUB_TOKEN`: a fine-grained token with read-only access to public repos. The build uses it to pull board docs without hitting GitHub's rate limits. Store it as a secret, and never commit it.
4. Deploy. Cloudflare builds every push to `main` and creates a preview for each pull request.
5. Under **Custom domains**, add `punderworks.com` (and `www.punderworks.com`, if wanted).

Cloudflare reads the Node version from `.node-version`. If its build image installs a pnpm that doesn't match `packageManager` in `package.json`, set the environment variable `SKIP_DEPENDENCY_INSTALL=1` and change the build command to `corepack enable && pnpm install --frozen-lockfile && pnpm build`.

Response headers (long-term caching for `/_astro/`, basic security headers) are in `public/_headers`.
