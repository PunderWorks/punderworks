---
# TODO(Jess): add orders and photos. No docs pages: the BOM and the README's
# assembly steps are linked instead.
name: Power Distribution
tagline: "Easy power distribution with WAGOs."
repo: PunderWorks/PowerBoards
revision: v1
status: coming-soon
featured: false
sortOrder: 90
specs:
  - label: Current
    value: 17.5 A total (10 A to the UL/CSA rating)
  - label: Terminals
    value: 6 WAGO 2601 lever terminals (5 on the inline board); any one can be the input
  - label: Wire
    value: 26–16 AWG; 16 AWG for full current
  - label: Size
    value: 45.5 × 37 mm (inline 65.5 × 24 mm), 4 M3 holes
related: [power-regulator, switchboard]
links:
  parts: PCB/distribution/README.md#what-to-buy
  assembly: PCB/distribution/README.md#assembly
  bom: PCB/distribution/production/bom/
  standoff: standoffs/
# Renders from the board repo until there are photos. Put a photo first when you have one.
images:
  - src: ./images/power-distribution-angle.png
    alt: "Render of Power Distribution v1.0 at an angle, with six pairs of orange lever terminals"
    kind: render
  - src: ./images/power-distribution-front.png
    alt: "Render of the top of Power Distribution v1.0, marked 17.5 A max total, 16 AWG, for 26–16 AWG wire stripped 8–9 mm"
    kind: render
  - src: ./images/power-distribution-back.png
    alt: "Render of the back of Power Distribution v1.0, with the PunderWorks logo"
    kind: render
  - src: ./images/power-distribution-inline-angle.png
    alt: "Render of the inline variant at an angle: five lever terminals in a single row"
    kind: render
---

Six interchangeable WAGO 2601 lever terminals in a 3 × 2 grid over shared V+ and GND planes. Any terminal can be the input.

There's also an inline version with five terminals in a single row (65.5 × 24 mm), for tighter spaces. Its files, BOM, and assembly steps are in [`PCB/distribution-inline`](https://github.com/PunderWorks/PowerBoards/tree/HEAD/PCB/distribution-inline) on GitHub.

The assembly steps and a parts list with Mouser, DigiKey, and LCSC numbers are in each board's README on GitHub.
