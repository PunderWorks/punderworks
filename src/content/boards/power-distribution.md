---
# No docs pages: the BOM and the README's assembly steps are linked instead.
name: Power Distribution
tagline: "Easy power distribution with WAGOs."
repo: PunderWorks/PowerBoards
revision: v1
status: coming-soon
featured: false
sortOrder: 90
# Bare PCBs: the order buttons send each zip of gerbers and drill files to the
# fab house (src/lib/fab-order.ts). Width and height are the board size in mm.
orders:
  - kind: bare-pcb
    provider: pcbway
    variant: Standard
    files:
      path: PCB/distribution/production/pd-v1.zip
      ref: de3b3dd8666f44064451dd29977c777d5a77d279
      width: 45.5
      height: 37
      layers: 2
  - kind: bare-pcb
    provider: jlcpcb
    variant: Standard
    files:
      path: PCB/distribution/production/jlcpcb/distribution-gerbers.zip
      ref: de3b3dd8666f44064451dd29977c777d5a77d279
      width: 45.5
      height: 37
      layers: 2
  - kind: bare-pcb
    provider: pcbway
    variant: Inline
    files:
      path: PCB/distribution-inline/production/pd-inline-v1.zip
      ref: de3b3dd8666f44064451dd29977c777d5a77d279
      width: 65.5
      height: 24
      layers: 2
  - kind: bare-pcb
    provider: jlcpcb
    variant: Inline
    files:
      path: PCB/distribution-inline/production/jlcpcb/distribution-inline-gerbers.zip
      ref: de3b3dd8666f44064451dd29977c777d5a77d279
      width: 65.5
      height: 24
      layers: 2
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
images:
  - src: ./images/power-distribution-assembled.jpg
    alt: "Power Distribution v1.0 with all six orange WAGO lever terminals fitted"
  - src: ./images/power-distribution-top.jpg
    alt: "The top of a bare Power Distribution board, marked 17.5 A max total, 16 AWG, for 26–16 AWG wire stripped 8–9 mm"
  - src: ./images/power-distribution-bottom.jpg
    alt: "The back of a bare Power Distribution v1.0 board, with the PunderWorks logo, rated 17.5 A (IEC) and 10 A (UL)"
  - src: ./images/power-distribution-inline-assembled.jpg
    alt: "The inline Power Distribution board with five orange WAGO lever terminals in a row"
  - src: ./images/power-distribution-inline-top.jpg
    alt: "The top of a bare inline Power Distribution board, with five terminal footprints in a row"
  - src: ./images/power-distribution-inline-bottom.jpg
    alt: "The back of a bare inline Power Distribution v1.0 board, with the PunderWorks logo"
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
