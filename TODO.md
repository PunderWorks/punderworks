# PunderWorks to-do list

Jess's checklist, in priority order: first fill out the site (board details, FAQ, About, launch setup, docs, and photos), then the remaining loose ends, and last the order links that make boards buyable. Tick items off as they're done, and delete a section once it's all ticked.

Search the repo for `TODO(Jess)`, `draft: true`, and `DraftLabel` to find the placeholder text.

## 1. Board details

Each file in `src/content/boards/` is a placeholder. For every board:

- Write the tagline and description
- Add the board `revision`
- Add `specs` (voltage, current, connectors, size, and so on)
- Add `links` to the firmware, BOM, and assembly instructions in its repo. Boards offering assembly must link a BOM.
- Check the alt text on its renders

Tick a board once all of that is in its file:

- [ ] Amidala
- [ ] Amidala Lite
- [ ] Snips (and the XBee Carrier add-on)
- [ ] Droid Power Sense
- [ ] Wireless CAN
- [ ] Droid CAN Bridge
- [ ] Vocalizer
- [ ] Power Distribution
- [ ] Power Regulator
- [ ] SwitchBoard

- [ ] Snips: explain the "assembly reasons" for the separate XBee Carrier in a sentence or two

## 2. FAQ

All nine entries in `src/content/faq/` are drafts. Rewrite each one in your words and remove `draft: true`.

- [ ] **Commission:** which charity or charities, and how often you donate. The site must explain this before PCBWay orders go live (the last section).
- [ ] **How ordering works**
- [ ] **Why no assembled products**
- [ ] **Why open source**
- [ ] **Soldering**
- [ ] **Why XBee:** your reasons for choosing it
- [ ] **Why CAN bus:** your reasons, and anything specific to your boards
- [ ] **Who is Jessica**
- [ ] **Where to get help**

## 3. About page

In `src/pages/about.astro`. Remove each `<DraftLabel />` once you've rewritten its section.

- [ ] A few sentences about you
- [ ] Your droid-building history: when you started, which droids, and how that led to designing boards
- [ ] The story behind PunderWorks, and the name

## 4. Launch setup

- [ ] Discord: set `DISCORD_INVITE` in `src/pages/support.astro`
- [ ] Move punderworks.com's DNS to Cloudflare
- [ ] Attach punderworks.com (and `www`, if wanted) to the Worker under **Settings → Domains & Routes**
- [ ] Check the live site on the domain: pages, a missing page showing the 404 page, and order links

## 5. Docs

Amidala and Amidala Lite link to the Amidala wiki. The other boards with firmware or wiring have no docs yet.

- [ ] Add `GITHUB_TOKEN` to the Worker's build variables (**Settings → Build → Variables and secrets**) before any board gets a `docsRef`
- [ ] For each of Snips, Droid Power Sense, Wireless CAN, Droid CAN Bridge, Vocalizer, and SwitchBoard, either:
  - add a `docs/` folder in its repo with `index`, `pinout`, `wiring`, `troubleshooting`, and optionally `firmware`, tag a release, and set `docsRef`, or
  - set `docsUrl` if its docs already live somewhere else, like a wiki
- [ ] Update the old links in the Amidala wiki that point to `thePunderWoman/Amidala` and `thepunderwoman.github.io`

## 6. Photos

- [ ] Photograph each board you have. Put each photo first in that board's `images`, and keep or remove the renders.
- [ ] Photograph the rest as they come back from production

## 7. Logo files

- [ ] A fully vector export of the color logo, needed for any large hero art
- [ ] A 180×180 dome PNG for the apple-touch-icon (the icon iPhones use when the site is saved to the home screen)

## 8. Decisions

- [ ] Whether to redirect punder.works to the site
- [ ] Analytics: none, or a privacy-friendly option
- [ ] A coverage threshold for CI

## 9. Make boards buyable

A board's page shows **Coming soon** until it has at least one order link. Set `status: available` once it does.

- [ ] Set up the PCBWay shared project for each board you'll sell assembled
- [ ] Get a one-click bare-PCB order link (JLCPCB or PCBWay) for each board
- [ ] Add the links and estimated prices to each board's `orders`, with the date you checked the price (`asOf`)
- [ ] Add the XBee Carrier's order links under the Snips add-on

Start with the two featured boards, Amidala and Snips, since they're on the home page.
