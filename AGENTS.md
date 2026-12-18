# AGENTS.md — Jessica's PunderWorks

Guidance for AI agents (and humans) working in this repo. Read this first.

## What this is

**Jessica's PunderWorks** (punderworks.com) is the website for PunderWorks, Jess's shop for making her droid-building PCBs available to other builders **at cost**. Everything is open source. It has two jobs:

1. **Storefront**: one page per board. The site takes **no payments** itself. Each product page sends buyers to a fab house to order the board (see [Ordering](#ordering--money-what-the-site-must-say)).
2. **Docs**: pinouts, wiring, firmware flashing, and troubleshooting for every board. The docs live in each board's GitHub repo and are **pulled in at build time**. Product pages also link straight to the repo for firmware, BOM, and assembly instructions.

It is a static site and should stay easy to maintain. If a change adds a server, a database, accounts, or a checkout, push back.

The product and page plan lives in [PunderWorks-plan.md](PunderWorks-plan.md).

### Launch lineup

| Board | Notes |
| --- | --- |
| Amidala | Droid control firmware ecosystem + shield boards. Featured on the landing page. |
| Amidala Lite | Smaller Amidala variant |
| Snips | Split wireless droid controllers (left + right, shared PCB). Featured on the landing page. The XBee Carrier daughter board is an add-on on the Snips page, not its own board: it's a separate PCB for assembly reasons. |
| Droid Power Sense | |
| Wireless CAN | |
| Droid CAN Bridge | |
| Vocalizer | |
| Power distribution boards | One or more variants |
| Power regulator board | |
| SwitchBoard | Passes power through so low-power switches can control it. |

## Stack

- **Astro** (static output) for pages, routing, and content.
- **React** only for interactive islands that need it (pinout explorer, variant picker, etc.). Small interactions use a plain `<script>` in an `.astro` component instead: the image gallery (`Gallery.astro`) does. Write everything else as `.astro` components. Don't ship a JS framework for static content.
- **TypeScript**, strict mode.
- **pnpm** as the package manager. Commit `pnpm-lock.yaml`.
- **Vitest** for unit tests (schemas, the docs loader, link rewriting, and other helpers).
- **Markdown / MDX** for content.
- **Astro content collections** with Zod schemas for boards, FAQ entries, and docs.
- **Hosting**: a Cloudflare Worker serving static assets (not Pages), built by Cloudflare from this repo on every push. Its config is `wrangler.jsonc` (including `not_found_handling: "404-page"`, so missing pages get `404.html`). Live at https://punderworks.com (DNS on Cloudflare, attached to the Worker as a custom domain); the Worker's workers.dev address serves the same build. Deploy steps are in README.md; response headers are in `public/_headers`.
- **SEO and link previews**: `@astrojs/sitemap` writes `sitemap-index.xml` for every built page; `public/robots.txt` points to it. `BaseLayout.astro` sets the title, description, Open Graph tags, and a large preview card (`summary_large_image`, 1200 × 630) on every page; the wording helpers are in `src/lib/share.ts`.
  - **Titles:** `<page> · Jessica's PunderWorks`; the home page is `Jessica's PunderWorks · Open-source droid PCBs at cost`.
  - **Board pages:** the description is the tagline plus how to order (`boardDescription`), and the preview image is `/share/<slug>.jpg`, drawn at build time from the board's first image by `src/pages/share/[slug].jpg.ts` with sharp (a direct dependency for this; Astro already uses it). Photos are cropped to fill it; renders and tall photos are shown whole on the light background (`shareFit`).
  - **Every other page:** the site card, `assets/share-card.png`.
  - The 404 page is `noindex`. `pnpm check:links` fails if any page is missing its title, description, or preview tags.

## Repo layout (target)

```
/
├── AGENTS.md
├── PunderWorks-plan.md
├── astro.config.mjs
├── assets/                    # source logo files and site photos (jessica.jpg); imported, never served as-is
├── src/
│   ├── content.config.ts      # collection schemas + GitHub docs loader
│   ├── content/
│   │   ├── boards/            # one .md/.mdx per board (storefront data)
│   │   └── faq/               # one .md per FAQ entry
│   ├── components/            # .astro components; React islands in components/islands/
│   ├── layouts/
│   ├── lib/                   # plain TS logic (theme, contrast, ...) with *.test.ts beside it
│   ├── pages/
│   │   ├── index.astro        # landing
│   │   ├── boards/index.astro # storefront grid
│   │   ├── boards/[slug].astro
│   │   ├── docs/[board]/[...page].astro
│   │   ├── about.astro
│   │   ├── faq.astro
│   │   ├── support.astro      # Discord, GitHub issues
│   │   └── 404.astro
│   └── styles/                # design tokens + global styles
├── public/                    # favicons, static images
└── scripts/                   # build-time helpers, if needed
```

## Pages

| Route | Contents |
| --- | --- |
| `/` | What Jessica's PunderWorks is: DIY droid PCBs, all open source, at cost. Spotlight on Amidala and Snips, then a few of the latest boards. |
| `/amidala` | Feature tour for Amidala: a short hero, then large light/dark UI screenshots with a sentence and a few points each, smaller tiles, the gear it works with, the boards (those with `featurePage: /amidala/`, then Amidala's other `related` boards), a collapsed full feature list, getting started, and special thanks. Copy lives in `src/lib/amidala.ts`; screenshots are `src/assets/amidala/<shot>-dark.png` and `-light.png`. |
| `/boards` | Grid of every board: photo, tagline, estimated cost, **Details** link. The whole card is clickable: the Details link stretches over it (`BoardCard.astro`), so each card is still a single link. |
| `/boards/[slug]` | Photos, description, specs, order buttons, estimated cost, links to GitHub (firmware, BOM, assembly instructions) and the board's docs. |
| `/docs/[board]/...` | Docs pulled from the board's repo. |
| `/faq` | Built from the `faq` collection. |
| `/about` | Who Jessica is, how long she's built droids, why PunderWorks exists. |
| `/support` | Discord and where to get help. |

## Content model

### Boards (`src/content/boards/<slug>.md`)

These are the storefront entries. The board index page and the product pages are generated from this collection. Never hand-maintain a list of boards anywhere else. The schema is `boardSchema` in `src/lib/boards.ts` (tested in `boards.test.ts`); the filename is the slug and the URL (`/boards/<slug>/`).

```yaml
---
name: Droid CAN Bridge
tagline: "One-line description of what it does"   # quote it if it contains ": "
status: available        # available | early-access | coming-soon | retired
featured: false          # spotlight on the landing page
sortOrder: 70            # position in the grid, lower first (default 100)
quantity:                # optional: how many boards one build needs, if more than one
  count: 2               # shown above the order buttons: "Order 2 assembled boards, one for each controller."
  note: one for each controller
orders:                  # one entry per way to buy
  - kind: assembled      # assembled | bare-pcb
    provider: pcbway     # pcbway | jlcpcb; more may be added
    url: https://www.pcbway.com/project/shareproject/...
    estimatedCost: { amount: 45, asOf: 2026-12-01 }   # currency defaults to USD
    note: "On PCBWay's order form, set Assembly side(s) to Both sides."   # optional: a step not to miss
  - kind: bare-pcb
    provider: jlcpcb
    url: https://...
    estimatedCost: { amount: 8, asOf: 2026-12-01 }
  - kind: bare-pcb       # instead of url: send the board's fab files (bare PCBs only)
    provider: pcbway
    variant: Inline      # optional: which board, when one page sells more than one
    files:
      path: PCB/production/board.zip   # gerbers + drill files, in the board's repo
      ref: v1.2.0        # tag or commit, like docsRef
      width: 45.5        # board size in mm
      height: 37
      layers: 2
repo: PunderWorks/CANBridge      # source of docs + design files (optional until the docs loader lands)
docsRef: v1.2.0                  # git tag/commit to pull docs from and pin repo links to
docsFrom: amidala                # instead of docsRef: share another board's docs
docsUrl: https://github.com/PunderWorks/Amidala/wiki   # instead: link to docs hosted elsewhere
firmwareInstaller: https://punderworks.github.io/SnipsControllers/   # optional web installer (https); replaces the Firmware link
featurePage: /amidala/           # optional: a feature tour on this site; linked from the board page and landing spotlight
demoUrl: https://punderworks.github.io/Amidala/demo/   # optional: a live demo (https); linked from the board page
revision: v1.2                   # board revision shown on the page
links:                           # paths inside the repo; rendered as GitHub links
  parts: README.md#what-to-buy   # parts the builder buys themselves; #anchor = README section
  assembly: ASSEMBLY.md
  bom: PCB/production/bom/       # trailing slash = folder
  standoff: standoff/            # 3D-printable standoff; listed under "Printable accessories"
  firmware: src/
extras:                          # printable cases, jigs, etc.; shown under "Printable accessories"
  - label: Printable carrying case
    path: case/
    description: "One line on what it is."   # optional
logo:                           # optional: the board's own logo, shown above its name
  src: ./logos/amidala.png       # files live in src/content/boards/logos/
  monochrome: true               # a black, one-colour logo: inverted in dark mode
images:                         # the first one is the card and page image
  - src: ./images/canbridge-top.jpg
    alt: Top of the Droid CAN Bridge, showing the two CAN connectors
    kind: render                # photo (default) | render | screenshot
specs:
  - label: Input voltage
    value: 7–24 V
related: [amidala]               # slugs; an unknown slug fails the build
addOns:                          # separate boards sold with this one, shown on its page
  - name: XBee Carrier
    description: "A daughter board that carries the XBee radio."
    note: "Needed if you're using XBee wireless."   # optional
    recommended: true            # optional: a "Recommended" tag; buyers can still skip it
    quantity: { count: 2, note: one for each controller }   # optional, as on the board
    orders: []                   # same shape as the board's orders
    images: []                   # same shape as the board's images
    links: {}                    # same shape as the board's links, in the main board's repo
---
Freeform product description (Markdown).
```

Rules:

- At least one `orders` entry is required when `status: available` or `early-access`. Order buttons link to those URLs and nowhere else.
- **Early access** is like a beta: the board can be ordered and its parts and firmware are ready, but a built board hasn't been fully tested yet. It gets an "Early access" badge (shown on cards even when there's a price) and a short explanation above the order box. Move a board to `available` once Jess has tested it.
- **The order box** (`OrderOptions.astro`, logic in `src/lib/order-options.ts`): when a board comes more than one way, a segmented selector picks the option (by `kind` and `variant`, e.g. Standard / Inline or Assembled / Bare PCB), then the option's buttons stack, the first filled and the rest outlined. Buttons say only "Order on PCBWay"; what each one does goes in the "How ordering works" `?` popover, not on or under the button. The one exception is a step the buyer must not miss on the fab house's form, which the shared project doesn't carry over (Snips needs Assembly side(s) set to Both sides): that's an order's `note`, shown as an "Important:" callout above the buttons. Quote the form's own labels so buyers can find the setting. The selector works without JavaScript (radios and CSS `:has()`).
- **Bare PCBs without a shared project** use `files` instead of `url`: a zip of gerbers and drill files in the board's repo, pinned to a tag or commit. The button (`OrderOptions.astro`, logic in `src/lib/fab-order.ts`) fetches the zip from `raw.githubusercontent.com` and:
  - **PCBWay, one click:** uploads it the way PCBWay's KiCad plugin does (`uploadUrl` in the provider map) and opens the filled-in order page from the reply. The reply's page must be on PCBWay's host. The upload address is undocumented, so if it fails, the buyer gets PCBWay's quote page and the zip instead.
  - **JLCPCB, two clicks:** JLCPCB has no public upload for this (its API orders on the key holder's account), so the button downloads the zip and opens JLCPCB's quote page for the buyer to drop it on. Each board repo has a JLCPCB-specific zip in `production/jlcpcb/`; use that one.
  - Without JavaScript, the button downloads the zip. Check that the zip exists at the ref before adding it; the build doesn't.
- A daughter board that only makes sense with one main board is an `addOns` entry on that board, not a board of its own. It gets no grid card or page. On the main board's page it appears twice: a compact row under the order box (`AddOnRow.astro`: thumbnail, note, small order buttons, and a Details link), and a full section below the board's description (`AddOnDetails.astro`: photo carousel, description, BOM, and its own order box). An add-on with more than one option gets a "Choose options" link in the row instead of buttons.
- Each add-on has an anchor made from its name (`addOnAnchor`): the XBee Carrier is `/boards/snips/#xbee-carrier`. Fab-house project pages link to these from outside the repo, where neither `pnpm check:links` nor a search will find them, so **don't rename an add-on** without updating those links.
- Every image needs `alt` text; the schema rejects one without it. Boards with no image show a drawn placeholder chip.
- **Images** live in `src/content/boards/images/` and are optimized at build time (`astro:assets`). Until a board has a photo, it uses the renders from its repo, marked `kind: render`: renders are shown whole and carry a "Render" tag, so buyers can tell them from the real board. Screenshots of software the board works with (like Droid Power Sense's page in Amidala) are `kind: screenshot`: also shown whole, tagged "Screenshot", and listed after the board's photos and renders. Put a photo first in the list once there is one. A board page shows its images in a carousel with thumbnails (`Gallery.astro`); clicking the large image opens a full-size viewer with prev/next buttons, arrow keys, and swipe. The viewer is `Viewer.astro`, wired up by `src/scripts/viewer.ts`; the Amidala page uses it too. An add-on's full section has its own carousel. Without JavaScript, each image links to its full-size copy.
- **Link order.** Every board page lists its links in the same order, set by `boardLinks` in `src/lib/boards.ts`: Documentation, Install firmware (or Firmware), Parts to buy, Assembly instructions, BOM, Source on GitHub, and File an issue (the repo's new-issue page). The standoff and `extras` follow under "Printable accessories" (`printableLinks`). Change the order there, never per page.
- **Build links** (`links`, `extras`, and add-on `links`) need a `repo`. Every board with a printable standoff links it. Check that a path exists in the repo before adding it; the build doesn't.
- Provider names, quote pages, upload addresses, labels, and logos live in one provider map (`src/lib/providers.ts`), not in components or copy, so adding a provider means changing data, not code.
- Show the estimated cost as an estimate, with its `asOf` date. Fab-house prices change and depend on quantity and shipping.
- Docs are pinned to `docsRef`, so a build is reproducible and docs always match the board revision being sold. Don't build from `main`. Pin to a tag, or to a commit on the repo's `main`: a PR's branch commit disappears from `main` when the PR lands by rebase. The docs sidebar shows a full commit hash shortened to 7 characters.

### FAQ (`src/content/faq/<slug>.md`)

Frontmatter: `question`, `order`, optional `draft: true`. The body is the answer, and the filename is its anchor (`/faq/#<slug>`). The FAQ page is generated from this collection.

**Drafts.** Text Jess hasn't written or approved yet carries a visible "Draft" label: `draft: true` on FAQ entries, `<DraftLabel />` on pages like About. Drafts state only what's already decided. Jess's own story and reasoning (her background, why XBee, which charity) stay as "coming soon" placeholders with a `TODO(Jess)` comment. Remove the flag or label once Jess has rewritten the text.

### Docs (pulled from board repos)

Boards with firmware or wiring to explain get docs pages. Every repo that has them uses the **same docs structure** so the docs read consistently:

```
docs/
├── index.md            # overview: what it is, what it pairs with
├── pinout.md
├── wiring.md
├── firmware.md         # flashing / config (omit for passive boards)
├── troubleshooting.md
└── images/
```

- The `docs` collection's loader (`src/lib/docs/loader.ts`) pulls `docs/` from each board's `repo` at its `docsRef` during the build: one GitHub API call lists the folder, then each page is downloaded raw.
- **Boards without docs pages.** Simple passive boards (the power boards) don't get docs pages. Link their BOM and assembly instructions with `links` instead; no `docsRef`.
- **Docs hosted elsewhere.** A board whose docs don't fit this layout sets `docsUrl` (https only) instead of `docsRef`, and its Documentation link goes there. Amidala does this: its firmware docs are a 24-page GitHub wiki. A board with `docsFrom` pointing at such a board links to the same URL. Only one of `docsUrl`, `docsRef`, and `docsFrom` may be set.
- **Shared docs.** A board that shares another board's docs (Amidala Lite: same firmware as Amidala, fewer parts) sets `docsFrom: <slug>` instead of `docsRef`. Its Documentation link goes to that board's docs once they exist. An unknown slug fails the build.
- **Custom layout.** A repo whose `docs/` doesn't follow the layout above sets `docsLayout: custom`: every `.md` in `docs/` becomes a page, and only `index.md` is required. Snips does this.
- **`repo` alone** turns on GitHub links (source, issues) but pulls no docs. **Add `docsRef` only once the repo follows the layout above**, pinned to a tag or commit.
- Docs frontmatter: `title` (required), `order` (sidebar position), optional `description`. `index.md` is always first, as the board's docs home (`/docs/<board>/`).
- If a board with a `docsRef` is missing a required page (`index`, `pinout`, `wiring`, `troubleshooting`; `firmware` is optional), **the build fails** naming the board, repo, ref, and missing files.
- Links are rewritten (`src/lib/docs/links.ts`): links to other doc pages become `/docs/<board>/<page>/`, other relative links go to GitHub at the ref, and images load from `raw.githubusercontent.com` at the ref. Copying images into the build (to optimize them) is a possible follow-up.
- Set a `GITHUB_TOKEN` environment variable (in the Worker's build settings too) to avoid GitHub API rate limits; the build warns without one. A token with read-only access to public repos is enough. Never commit it.

## Ordering & money: what the site must say

**Decided:**

- **Assembled boards** are ordered from the board's **PCBWay shared project**.
- **Bare PCBs** are ordered with a one-click link to **JLCPCB or PCBWay**.
- **Only boards that need no assembly are sold as bare PCBs**: Power Distribution (both variants), Power Regulator, and SwitchBoard. A board that needs assembly is sold assembled only. Don't add a `bare-pcb` order to it.
- The site itself takes no payments and has no checkout. The fab house handles payment, shipping, and returns, and the site should say so plainly.
- PCBWay pays shared-project authors a commission (currently 10% of the PCB and SMT assembly amounts). It doesn't raise the buyer's price. **PunderWorks gives that commission to charity.** The FAQ explains this. **Exact wording is Jess's. Don't invent the policy details** (which charity, how often, etc.).
- Assembly orders depend on an accurate BOM. Board pages offering assembly link to the BOM in the board repo, and docs note any parts the buyer has to source or solder themselves.

## Identity & design

- Site name: **"Jessica's PunderWorks"**. The shop is **PunderWorks** (capital P, capital W, one word).
- PunderWorks has **its own identity built around the PunderWorks logo**, separate from jessicajaniuk.com. Don't reuse the personal site's dark purple theme.
- **Logo files** are in `assets/`. Don't redraw or "improve" the logo, and don't edit the source files (except the outline block in `PunderWorks.svg`, below). The dome also works as Jess's maker's mark on PCB silkscreen.

  | File | Use |
  | --- | --- |
  | `PunderWorks.svg` | Full lockup (dome + wordmark), fully vector: the site header, through `src/components/Lockup.astro` |
  | `PunderWorks-color.svg` | Earlier full lockup with embedded PNGs; no longer used by the site |
  | `PunderWorks-dome-only-color.svg` | Favicon, and anywhere the mark must be tiny |
  | `public/apple-touch-icon.png` | The icon iPhones use when the site is saved to the home screen. Made once from `PunderWorks.svg`: the wordmark group removed, rendered with sharp, trimmed, and fitted into 144 px on a 180×180 `#fcf9ff` square. Regenerate it if the logo changes |
  | `PunderWorks-wordmark-color.svg` | Wordmark on its own, if a layout needs it |
  | `share-card.png` | The 1200 × 630 link-preview card for pages without their own image: the site lockup (with "Jessica's"), the trace divider, and "Open-source droid PCBs, at cost" in Belleza on `#fcf9ff`. Made once by screenshotting an HTML page in headless Chrome with the built site's fonts. Remake it if the logo or tagline changes |
  | `amidala-share-card.png` | The 1200 × 630 link-preview card for `/amidala/`: the site lockup, Amidala mark, "Why not let your droid be run by the Queen?", Amidala V2 PCB render, and phone-first Droid Control preview |
  | `PunderWorks-black.svg`, `-white.svg` | Single-color lockups; fully vector |

- **Site lockup:** the full logo with "Jessica's" set in Belleza over its empty top-left corner, tilted about 8.6° to match the wordmark. The overlay is HTML text sized in container units (`cqw`), so it scales with the logo; the logo file isn't touched. Use `Lockup.astro` rather than rebuilding it.
- `PunderWorks.svg` is fully vector and sharp at any size. Its pink outline (contrast on dark backgrounds) is an SVG filter applied by a `<style>` block at the top of the file, added by hand: an Affinity re-export drops it, so copy the `<defs>` and `<style>` block back in. The other color SVGs embed PNGs at roughly 520px wide, so they're sharp only up to about 250px wide on high-DPI screens. Load logos with `<img>` rather than inlining them: their internal ids (`_Image1`, `Eye`) would clash on one page.
- **Palette** comes from the logo:

  | Token | Hex | Use |
  | --- | --- | --- |
  | violet | `#9800FF` | Primary: buttons, links, headings. 5.6:1 on white, AA for text. |
  | magenta | `#F800FF` | Focus rings, hover, small highlights. 3.3:1 on white, never small text. |
  | pink | `#FF8CE8` | Decorative fills and accents. Not for text. |

- **Light and dark modes.** Light is a near-white lavender background with near-black plum text. Dark is a "black soldermask" look: near-black, not the personal site's purple. Logo violet is too dark for text on black, so dark-mode links use `#C77DFF`; buttons keep logo violet in both modes.
  - Colour tokens in `src/styles/tokens.css` use `light-dark(LIGHT, DARK)`, so the site follows the system setting with no JS. The toggle (`ThemeToggle.astro`) stores a choice in `localStorage` and sets `data-theme` on `<html>`; an inline script in `BaseLayout.astro` applies it before first paint.
  - `src/styles/tokens.test.ts` checks AA contrast for the key colour pairs in both modes. Add any new text/background pair there.
- Decorative motifs come from the logo: rounded traces ending in via dots, the dome arc.
- Use CSS custom properties (design tokens) in `src/styles/tokens.css` so the theme can change in one place.
- **Typefaces:** Belleza for headings and the "Jessica's" signature, Atkinson Hyperlegible for body text, JetBrains Mono for specs, prices, and part numbers. They load through Astro's built-in fonts API (`fonts` in `astro.config.mjs`), which downloads them at build time and serves them from the site.
- Tone: friendly hobby shop, maker-to-maker, practical. Dry puns are welcome in small doses (404 page, footer, FAQ), never in specs or safety info.
- **Use the serial (Oxford) comma** in lists of three or more: "firmware, BOM, and build guide". This covers site copy, alt text, docs, and comments. Lists built in code use `formatList` in `src/lib/boards.ts`.
- Accessibility: semantic HTML, alt text on every board photo, visible focus states, AA contrast minimum.
- Performance: static HTML first, optimized images (`astro:assets`), minimal client JS.

## Working conventions

- **Explain the plan before implementing.** For anything beyond a small fix, outline the approach and wait for a go-ahead.
- Ask clarifying questions when requirements are ambiguous rather than guessing.
- Keep changes small and focused; one concern per PR.
- Don't add dependencies without saying why. Prefer Astro built-ins.
- **Long-running commands** (installs, builds, dev servers): watch them closely and time out after about **60 seconds**. If something runs for more than a minute or two, assume it's stuck. Stop and report it instead of waiting.
- Don't put real payment details, API tokens, or fab-house / vendor account credentials anywhere in the repo.

## Commands

Node 24 (see `.node-version`). pnpm's version is pinned in `package.json` (`packageManager`). Run `corepack enable` once so `pnpm` resolves to it, or prefix commands with `corepack`.

| Command | What it does |
| --- | --- |
| `pnpm install` | Install dependencies |
| `pnpm dev` | Dev server at http://localhost:4321 |
| `pnpm build` | Type-check (`astro check`) then build the static site to `dist/`, clearing the content cache (`--force`) |
| `pnpm preview` | Serve the built `dist/` locally |
| `pnpm check` | Type-check only |
| `pnpm test` | Run unit tests once (Vitest) |
| `pnpm test:watch` | Run unit tests in watch mode |
| `pnpm coverage` | Run unit tests with coverage (report in `coverage/`) |
| `pnpm check:links` | After a build: fail on any broken internal link or `#anchor` in `dist/`, or a page missing its title, description, or preview tags |

**Content cache gotcha:** Astro caches parsed content and only invalidates it when `src/content.config.ts` changes, not when the schema it imports (`src/lib/boards.ts`) does. After changing a schema, restart the dev server with `pnpm dev --force`. `pnpm build` always uses `--force`.

CI (`.github/workflows/ci.yml`) runs `pnpm coverage` (posting a summary to the run), `pnpm build` with the workflow's `GITHUB_TOKEN`, and `pnpm check:links` on every PR and push to `main`. Coverage covers `src/lib/` and `scripts/`; `.astro` files are checked by the build. `pnpm coverage` fails if any single file drops below 95% of statements, lines, or functions, or 85% of branches (`thresholds` in `vitest.config.ts`). Don't lower them or add exclusions to get a PR through; add tests instead. Linting and formatting aren't set up yet.

## Open decisions

- [ ] Fully vector dome-only and wordmark color exports (the full lockup, `PunderWorks.svg`, is done)
- [x] FAQ wording (Jess approved all entries; the commission entry doesn't name a charity)
- [ ] Docs for the remaining boards: Snips has a `docsRef` (custom layout, pinned to a commit), Amidala links to its wiki, and the rest have no docs yet
- [x] Discord invite link for the support page (a non-expiring invite, set in `support.astro`)
- [ ] Analytics (if any; privacy-friendly only)
