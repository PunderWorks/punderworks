# PunderWorks to-do list

Jess's checklist, in priority order: first fill out the site (photos, Discord, and logo files), then the remaining loose ends, and last the order links that make boards buyable. Tick items off as they're done, and delete a section once it's all ticked.

Search the repo for `TODO(Jess)` to find the placeholder text that's left.

## 1. Photos

- [ ] Photograph each board you have. Put each photo first in that board's `images`, and keep or remove the renders.
- [ ] Photograph the rest as they come back from production

## 2. Launch setup

- [x] Discord: set `DISCORD_INVITE` in `src/pages/support.astro`
- [x] Move punderworks.com's DNS to Cloudflare
- [x] Attach punderworks.com to the Worker under **Settings → Domains & Routes**
- [x] Check the live site on the domain: pages, and a missing page showing the 404 page
- [x] Add `www.punderworks.com` as a custom domain too, and a Redirect Rule sending it to `https://punderworks.com` (301, keep the path)
- [x] Turn on **SSL/TLS → Edge Certificates → Always Use HTTPS**
- [x] Turn DNSSEC back on in Cloudflare (**DNS → Settings**) and add its DS record at the registrar
- [ ] Check the order links on the domain once boards have them (section 7)

## 3. Logo files

- [x] A fully vector export of the color logo, needed for any large hero art
- [x] A 180×180 dome PNG for the apple-touch-icon (the icon iPhones use when the site is saved to the home screen)

## 4. Docs

Amidala and Amidala Lite link to the Amidala wiki. Snips pulls its docs from its repo (`docsLayout: custom`). The other boards with firmware or wiring have no docs yet.

- [x] Add `GITHUB_TOKEN` to the Worker's build variables (**Settings → Build → Variables and secrets**): Snips has a `docsRef`, so the build now calls the GitHub API
- [x] Snips: docs pulled from `docs/` in its repo, pinned to a commit
- [ ] For each of Droid Power Sense, Wireless CAN, Droid CAN Bridge, Vocalizer, and SwitchBoard, either:
  - add a `docs/` folder in its repo with `index`, `pinout`, `wiring`, `troubleshooting`, and optionally `firmware`, tag a release, and set `docsRef`, or
  - set `docsUrl` if its docs already live somewhere else, like a wiki
- [x] Update the old links in the Amidala wiki that point to `thePunderWoman/Amidala` and `thepunderwoman.github.io`

## 5. Dome standoffs

Standoffs shaped to the inside of the dome, as another option beside each board's flat standoff. They go in the board repos, by hand. Once one is in, link it on the board's page under `extras`.

- [ ] Power Distribution and Power Regulator (PowerBoards repo)
- [ ] Wireless CAN
- [ ] Droid CAN Bridge

## 6. Decisions

- [ ] Analytics: none, or a privacy-friendly option
- [x] A coverage threshold for CI

## 7. Make boards buyable

A board's page shows **Coming soon** until it has at least one order link. Set `status: available` once it does.

- [ ] Set up the PCBWay shared project for each board you'll sell assembled
  - [x] Snips: shared project linked, and set to `status: available`
  - [x] Droid Power Sense: shared project linked, and set to `status: early-access` until a built board is tested
  - [ ] Droid Power Sense: move to `status: available` once tested
- [x] Bare-PCB order buttons for Power Distribution (both variants), Power Regulator, and SwitchBoard: they send the repo's gerber zip to PCBWay or JLCPCB (`files` in `orders`)
- [x] Set Power Distribution, Power Regulator, and SwitchBoard to `status: available`
- [x] Click each of their order buttons once on the live site
- [x] Bare-PCB order options: only the boards that need no assembly get them, and those are all done
- [ ] Add the links and estimated prices to each board's `orders`, with the date you checked the price (`asOf`)
- [x] Add the XBee Carrier's order links under the Snips add-on

Start with the two featured boards, Amidala and Snips, since they're on the home page.
