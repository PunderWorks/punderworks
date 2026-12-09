---
# TODO(Jess): add orders. No docs pages: the BOM and the README's
# assembly steps are linked instead.
name: Power Regulator
tagline: "A plug-in Pololu regulator feeding four lever-terminal outputs."
repo: PunderWorks/PowerBoards
revision: v1
status: coming-soon
featured: false
sortOrder: 100
specs:
  - label: Input voltage
    value: 9–32 V (14–32 V with the 12 V module)
  - label: Output current
    value: 6 A (5 A with the 12 V module)
  - label: Regulator
    value: Pololu D42V55Fx (any output voltage)
  - label: Outputs
    value: 4 × WAGO 2601, sharing the total current
  - label: Protection
    value: Reverse polarity, over-current, and over-temperature (in the module)
  - label: Wire
    value: 26–16 AWG
  - label: Size
    value: 55.5 × 46 mm, 4 M3 holes
related: [power-distribution, switchboard]
links:
  parts: PCB/regulator/README.md#what-to-buy
  assembly: PCB/regulator/README.md#assembly
  bom: PCB/regulator/production/bom/
  standoff: standoffs/
images:
  - src: ./images/power-regulator-top.jpg
    alt: "The top of a bare Power Regulator v1.0 board, marked 9–32 V DC in and 6 A max total out, with the socket for the Pololu D42V55Fx regulator"
  - src: ./images/power-regulator-bottom.jpg
    alt: "The back of a bare Power Regulator v1.0 board, with the PunderWorks logo and a QR code"
  - src: ./images/power-regulator-angle.png
    alt: "Render of Power Regulator v1.0 at an angle, with an input terminal, a socket for a Pololu D42V55Fx regulator, and four output terminals"
    kind: render
  - src: ./images/power-regulator-front.png
    alt: "Render of the top of Power Regulator v1.0, marked 9–32 V DC in and 6 A max total out"
    kind: render
  - src: ./images/power-regulator-back.png
    alt: "Render of the back of Power Regulator v1.0, with the PunderWorks logo and a QR code"
    kind: render
---

A small board that takes a plug-in Pololu D42V55Fx step-down regulator, in whichever output voltage you need, and feeds four WAGO 2601 lever-terminal outputs over shared V+ and GND planes.

The assembly steps and a parts list with Mouser, DigiKey, and LCSC numbers are in the board's README on GitHub.
