---
# TODO(Jess): review the draft description, and add docsRef (once the repo has
# the shared docs/ layout), revision, orders, and photos.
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
    value: 13 assignable buttons per controller, counting the trigger and the stick click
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
  - label: Shell size
    value: 80.7 × 35 × 33.7 mm (30.3 mm tall with a pouch cell)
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
    description: "A small daughter board that carries the XBee 3 radio, soldered to the back of Snips."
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

Snips are tiny wireless controllers that keep the magic in the droid experience. They're small enough to hide in your hands, so you can drive your droid through a crowd and no one realizes it's you. Pair Snips with [Amidala](/boards/amidala/) for native support.

Each controller's board is 70 × 30 mm. The printed shell around it is 80.7 × 35 × 33.7 mm, or 30.3 mm tall with a pouch cell.

### Controls

**13 assignable buttons.** Counting the trigger and the stick click. With Amidala, each button can have its own single-press, double-press, long-press, and alt-press actions: 52 unique button combinations per controller.

**Analog trigger.** A hall-effect trigger for smooth, proportional control.

**No stick drift.** Snips takes TMR or hall-effect thumbstick modules, which don't wear out the way potentiometer sticks do.

**Motion controls.** An onboard accelerometer and gyroscope.

### Wireless

**XBee, ESP-NOW, or Bluetooth.** With the XBee Carrier fitted, Snips joins your droid's XBee network over an encrypted connection. Without it, connect over ESP-NOW or Bluetooth.

**Quick switching between droids.** Control more than one droid, and switch between them right from the controller.

### Screen

**Live info on an OLED screen.** A monochrome screen above the stick shows the battery level, the droid's signal strength, and other live info.

### Power

**Your choice of battery.** A replaceable 14500 Li-ion cell, which you can swap mid-event, or a slimmer pouch cell: your preference. Each has its own printed shell bottom.

**Charges over USB-C.** Charging is built in, so there's no separate charger to carry.

**Native power management.** The screen turns off when the controller is idle, and the controller sleeps until you press a button, so each charge goes further.

### Carrying case

**Print a case for them.** The printable carrying case is shaped like R2-D2, with a magnetic flip-top dome lid, and holds both controllers. It comes in versions for the standard and pouch-cell shells, and its files are in the [Snips repo](https://github.com/PunderWorks/SnipsControllers/tree/HEAD/case/).

### The XBee Carrier

The XBee rides on its own small board instead of on Snips itself. The ESP32 module on Snips can only go through the reflow oven once, and the XBee can't go through it upside down, so the two can't be assembled on one board. The carrier is assembled on its own, then soldered to the back of Snips by hand.
