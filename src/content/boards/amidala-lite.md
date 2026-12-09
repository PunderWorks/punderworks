---
# TODO(Jess): placeholder entry. Replace the tagline and description, and add
# revision, orders, photos, and specs once known. Docs come from Amidala.
name: Amidala Lite
tagline: "A smaller version of Amidala."
repo: PunderWorks/Amidala   # design files in PCB/v2.x-lite
docsFrom: amidala            # same firmware, fewer components
status: coming-soon
featured: false
sortOrder: 20
specs:
  - label: Controller
    value: ESP32-S3 module on the board (16 MB flash, 8 MB PSRAM)
  - label: Power in
    value: 5 V on a WAGO lever terminal, reverse-polarity protected
  - label: Wireless
    value: Socketed XBee 3 (Zigbee), plus Wi-Fi, Bluetooth, and ESP-NOW (WCB mesh)
  - label: Serial
    value: 3 UARTs on JST-XH (3.3 V out, 3.3 V or 5 V in)
  - label: CAN
    value: Classic CAN 2.0, 2 × JST-XH for daisy-chaining, termination jumper
  - label: Servo / PWM
    value: 4 outputs on JST-XH and 2.54 mm headers, 1 A total on the V pins
  - label: Dome
    value: Hall sensor input
  - label: Storage
    value: microSD card
  - label: Programming
    value: USB-C
  - label: Size
    value: 87 × 80 mm, 4 M3 holes
related: [amidala]
links:
  bom: PCB/v2.x-lite/production/bom/
  standoff: PCB/standoffs/
  firmware: src/
extras:
  - label: Solder jigs
    path: PCB/solder-jigs/
    description: "3D-printable jigs that hold the through-hole parts in place while you solder."
# Renders from the board repo until there are photos. Put a photo first when you have one.
images:
  - src: ./images/amidala-lite-front.png
    alt: "Render of the front of Amidala v2 Lite, a smaller board with the ESP32 module; the XBee socket; and servo, serial, and CAN headers"
    kind: render
  - src: ./images/amidala-lite-back.png
    alt: "Render of the back of Amidala v2 Lite, with its GitHub link and QR code"
    kind: render
---

Full details for Amidala Lite are coming soon.
