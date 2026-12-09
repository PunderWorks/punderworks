# PunderWorks to-do list

Jess's checklist, in priority order: first fill out the site (board copy, photos, Discord, and logo files), then the remaining loose ends, and last the order links that make boards buyable. Tick items off as they're done, and delete a section once it's all ticked.

Search the repo for `TODO(Jess)` to find the placeholder text that's left.

## 1. Board copy

Specs and build links are in for every board. What's left:

- [x] Amidala: tagline, description, and revision (v2)
- [ ] Amidala Lite: review the draft tagline and description (revision v2 is set)
- [ ] Snips: description, the XBee Carrier add-on's description and note, and a sentence or two on the "assembly reasons" for the separate carrier
- [ ] Add a `revision` to each of the other boards (Amidala and Amidala Lite are v2)

## 2. Photos

- [ ] Photograph each board you have. Put each photo first in that board's `images`, and keep or remove the renders.
- [ ] Photograph the rest as they come back from production

## 3. Launch setup

- [ ] Discord: set `DISCORD_INVITE` in `src/pages/support.astro`
- [ ] Move punderworks.com's DNS to Cloudflare
- [ ] Attach punderworks.com (and `www`, if wanted) to the Worker under **Settings → Domains & Routes**
- [ ] Check the live site on the domain: pages, a missing page showing the 404 page, and order links

## 4. Logo files

- [ ] A fully vector export of the color logo, needed for any large hero art
- [ ] A 180×180 dome PNG for the apple-touch-icon (the icon iPhones use when the site is saved to the home screen)

## 5. Docs

Amidala and Amidala Lite link to the Amidala wiki. The other boards with firmware or wiring have no docs yet.

- [ ] Add `GITHUB_TOKEN` to the Worker's build variables (**Settings → Build → Variables and secrets**) before any board gets a `docsRef`
- [ ] For each of Snips, Droid Power Sense, Wireless CAN, Droid CAN Bridge, Vocalizer, and SwitchBoard, either:
  - add a `docs/` folder in its repo with `index`, `pinout`, `wiring`, `troubleshooting`, and optionally `firmware`, tag a release, and set `docsRef`, or
  - set `docsUrl` if its docs already live somewhere else, like a wiki
- [ ] Update the old links in the Amidala wiki that point to `thePunderWoman/Amidala` and `thepunderwoman.github.io`

## 6. Dome standoffs

Standoffs shaped to the inside of the dome, as another option beside each board's flat standoff. They go in the board repos, by hand. Once one is in, link it on the board's page under `extras`.

- [ ] Power Distribution and Power Regulator (PowerBoards repo)
- [ ] Wireless CAN
- [ ] Droid CAN Bridge

## 7. Decisions

- [ ] Whether to redirect punder.works to the site
- [ ] Analytics: none, or a privacy-friendly option
- [ ] A coverage threshold for CI

## 8. Make boards buyable

A board's page shows **Coming soon** until it has at least one order link. Set `status: available` once it does.

- [ ] Set up the PCBWay shared project for each board you'll sell assembled
- [ ] Get a one-click bare-PCB order link (JLCPCB or PCBWay) for each board
- [ ] Add the links and estimated prices to each board's `orders`, with the date you checked the price (`asOf`)
- [ ] Add the XBee Carrier's order links under the Snips add-on

Start with the two featured boards, Amidala and Snips, since they're on the home page.
