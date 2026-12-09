---
# TODO(Jess): placeholder entry. Replace the tagline and description, and add
# revision, orders, photos, and specs once known. Docs live in the
# repo's wiki and are linked, not pulled in.
name: Amidala
tagline: "Droid control firmware, with shield boards to match."
repo: PunderWorks/Amidala
logo:
  src: ./logos/amidala.png
  monochrome: true   # black mark; inverted in dark mode
docsUrl: https://github.com/PunderWorks/Amidala/wiki
status: coming-soon
featured: true
sortOrder: 10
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
  - label: General I/O
    value: 3 pins, digital or analog (3.3 V); the third doubles as RC PPM in
  - label: Dome
    value: Hall sensor input
  - label: I2C
    value: 3.3 V, JST-XH
  - label: Audio
    value: Line out through a PCM5102A DAC, 3.5 mm jack
  - label: Storage
    value: microSD card
  - label: Programming
    value: USB-C
  - label: Size
    value: 99.8 × 80 mm, 4 M3 holes
related: [amidala-lite]
links:
  bom: PCB/v2.x/production/bom/
  standoff: PCB/standoffs/
  firmware: src/
extras:
  - label: Solder jigs
    path: PCB/solder-jigs/
    description: "3D-printable jigs that hold the through-hole parts in place while you solder."
# Renders from the board repo until there are photos. Put a photo first when you have one.
images:
  - src: ./images/amidala-front.png
    alt: "Render of the front of Amidala v2, with the ESP32 module; the XBee socket; servo, serial, I2C, and CAN headers; and a microSD slot"
    kind: render
  - src: ./images/amidala-back.png
    alt: "Render of the back of Amidala v2, with its GitHub link and QR code"
    kind: render
---

Full details for Amidala are coming soon.
