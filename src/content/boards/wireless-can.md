---
# TODO(Jess): add docsRef (once the repo has the shared docs/ layout), revision,
# orders, photos, and specs once known.
name: Wireless CAN
tagline: "CAN bus, without the wires."
repo: PunderWorks/WirelessCAN
status: coming-soon
featured: false
sortOrder: 60
specs:
  - label: Controller
    value: ESP32-C3 module
  - label: Wireless
    value: ESP-NOW between boards
  - label: CAN
    value: Classic CAN 2.0, 2 × JST-XH for daisy-chaining, termination jumper
  - label: Power in
    value: 5 V on a WAGO lever terminal (reverse-polarity protected) or USB-C
  - label: Programming
    value: USB-C
  - label: Size
    value: 48 × 32 mm, 3 M3 holes
related: []
links:
  bom: PCB/production/bom/
  standoff: standoff/
  firmware: src/
# Renders from the board repo until there are photos. Put a photo first when you have one.
images:
  - src: ./images/wireless-can-front.png
    alt: "Render of the front of Wireless CAN v1, with a radio module, two CAN headers, a lever power terminal, and USB-C"
    kind: render
  - src: ./images/wireless-can-back.png
    alt: "Render of the back of Wireless CAN v1, with the PunderWorks logo and GitHub link"
    kind: render
---

Want to use CAN bus in your dome, but don't want to run wires through a slip ring? The Wireless CAN board is for you! This board will communicate CAN bus messages over ESP-NOW and ensure your messages reach remote targets.
