---
# TODO(Jess): check the tagline, specs and description, and add revision,
# orders and images. No docs pages: the BOM and the README's assembly steps
# are linked instead.
name: Power Regulator
tagline: "A plug-in Pololu regulator feeding four lever-terminal outputs."
repo: PunderWorks/PowerBoards
status: coming-soon
featured: false
sortOrder: 100
links:
  bom: PCB/regulator/production/bom/
  assembly: PCB/regulator/README.md
specs:
  - label: Input voltage
    value: 9–32 V
  - label: Output current
    value: 6 A (5 A with the 12 V module)
  - label: Regulator
    value: Pololu D42V55Fx (any output voltage)
  - label: Outputs
    value: 4 × WAGO 2601
related: [power-distribution, switchboard]
---

A small board that takes a plug-in Pololu D42V55Fx step-down regulator, in whichever output voltage you need, and feeds four WAGO 2601 lever-terminal outputs over shared V+ and GND planes.

The assembly steps and a parts list with Mouser, DigiKey and LCSC numbers are in the board's README on GitHub.
