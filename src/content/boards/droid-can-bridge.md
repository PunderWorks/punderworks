---
# TODO(Jess): add docsRef (once the repo has the shared docs/ layout) and
# orders.
name: Droid CAN Bridge
tagline: "Use CAN bus with any board that has a UART."
repo: PunderWorks/DroidCANBridge
revision: v1
status: coming-soon
featured: false
sortOrder: 70
specs:
  - label: Controller
    value: STM32C092
  - label: CAN
    value: Classic CAN 2.0 (CAN FD-capable hardware), 2 × JST-XH for daisy-chaining, termination jumper
  - label: Serial
    value: 1 UART on JST-XH, 3.3 V or 5 V by jumper
  - label: Power in
    value: 5 V on a WAGO lever terminal, reverse-polarity protected, under 100 mA
  - label: Power out
    value: 5 V passthrough on a second WAGO terminal
  - label: Programming
    value: 6-pin FTDI header
  - label: Size
    value: 50 × 40 mm, 2 M3 holes
related: []
links:
  bom: PCB/production/bom/DroidCANBridge-bom.csv
  standoff: standoff/
images:
  - src: ./images/droid-can-bridge-assembled-front.jpg
    alt: "An assembled Droid CAN Bridge v1.0: orange-lever WAGO terminals for 5 V in and out, white JST-XH connectors for CAN in, CAN out, and serial, the boot button, and a six-pin FTDI header"
  - src: ./images/droid-can-bridge-assembled-back.jpg
    alt: "The back of an assembled Droid CAN Bridge v1.0, with the soldered connector pins, the PunderWorks logo, its GitHub link, and a QR code"
  - src: ./images/droid-can-bridge-front.png
    alt: "Render of the front of Droid CAN Bridge v1.0, with lever terminals for 5 V in and out, CAN in and out headers, and an FTDI header"
    kind: render
  - src: ./images/droid-can-bridge-back.png
    alt: "Render of the back of Droid CAN Bridge v1.0, with the PunderWorks logo and GitHub link"
    kind: render
---

Want to use CAN bus, but the board you are using doesn't have CAN bus on it? The Droid CAN Bridge is designed just for this purpose! This board takes in CAN bus messages and translates them directly into serial, and vice versa.

It also has a 5 V passthrough line. So you don't need to worry about providing yet another set of power leads to your boards. All you have to do is configure the CAN bus node, and you should be good to go.
