---
# TODO(Jess): check the tagline, specs and description, and add revision,
# orders and images. No docs pages: the BOM and the README's assembly steps
# are linked instead.
name: Power Distribution
tagline: "Lever-terminal power distribution over shared power planes."
repo: PunderWorks/PowerBoards
status: coming-soon
featured: false
sortOrder: 90
links:
  bom: PCB/distribution/production/bom/
  assembly: PCB/distribution/README.md
specs:
  - label: Current
    value: 17.5 A total
  - label: Terminals
    value: WAGO 2601 lever terminals
related: [power-regulator, switchboard]
---

Six interchangeable WAGO 2601 lever terminals in a 3 × 2 grid over shared V+ and GND planes. Any terminal can be the input.

There's also an inline version with five terminals in a single row (65.5 × 24 mm), for tighter spaces. Its files, BOM and assembly steps are in [`PCB/distribution-inline`](https://github.com/PunderWorks/PowerBoards/tree/HEAD/PCB/distribution-inline) on GitHub.

The assembly steps and a parts list with Mouser, DigiKey and LCSC numbers are in each board's README on GitHub.
