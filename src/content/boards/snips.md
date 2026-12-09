---
# TODO(Jess): replace the description, and add docsRef (once the repo has the
# shared docs/ layout), revision, orders, photos, and specs once known.
name: Snips Controllers
tagline: "Dual wireless controllers with powerful options."
repo: PunderWorks/SnipsControllers
logo:
  src: ./logos/snips.svg
status: coming-soon
featured: true
sortOrder: 30
specs:
  - label: Controller
    value: ESP32-S3 module with an external antenna
  - label: Wireless
    value: Bluetooth LE and ESP-NOW; XBee 3 (Zigbee) with the XBee Carrier
  - label: Buttons
    value: "13 programmable buttons per controller, including the stick click"
  - label: Trigger
    value: Hall-effect analog trigger
  - label: Thumbstick
    value: GuliKit hall-effect or TMR stick module
  - label: Motion
    value: Accelerometer and gyroscope for motion controls
  - label: Display
    value: 0.96″ 128 × 64 OLED
  - label: Battery
    value: Swappable 14500 or pouch Li-ion cell, charged over USB-C
  - label: Board size
    value: 70 × 30 mm
related: []
links:
  parts: shell/v2.x/ASSEMBLY.md#parts-to-buy
  assembly: shell/v2.x/ASSEMBLY.md
  bom: PCB/v2.x/snips/production/bom/snips_controller-bom.csv
  firmware: src/
extras:
  - label: Printable controller shell
    path: shell/v2.x/
    description: "The 3D-printed shell, in standard (14500) and pouch-cell versions."
  - label: Printable carrying case
    path: case/
    description: "An R2-D2-themed case that carries both controllers, with a magnetic flip-top dome lid."
addOns:
  # TODO(Jess): confirm the description and note, and add orders when the listing is up.
  - name: XBee Carrier
    description: "A daughter board that carries the XBee radio for Snips."
    note: "Needed if you're using XBee wireless."
    links:
      bom: PCB/v2.x/xbee-carrier/production/bom/xbee_carrier-bom.csv
    images:
      - src: ./images/xbee-carrier-front.png
        alt: "Render of the front of the XBee Carrier v1.0, with the XBee module and its antenna connector"
        kind: render
      - src: ./images/xbee-carrier-back.png
        alt: 'Render of the back of the XBee Carrier v1.0, marked "This side faces V2 Snips"'
        kind: render
# Renders from the board repo until there are photos. Put a photo first when you have one.
images:
  - src: ./images/snips-front.png
    alt: "Render of the front of a Snips controller board: a long, narrow PCB with a thumbstick, buttons, a radio module, and USB-C"
    kind: render
  - src: ./images/snips-back.png
    alt: "Render of the back of a Snips controller board"
    kind: render
---

Full details for Snips are coming soon.

The XBee Carrier is sold as its own small board rather than built onto Snips, for assembly reasons.
<!-- TODO(Jess): explain the assembly reasons in a sentence or two. -->
