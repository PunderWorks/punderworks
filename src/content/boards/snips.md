---
name: Snips Controllers
tagline: "Dual wireless controllers with powerful options."
repo: PunderWorks/SnipsControllers
docsRef: 3741fecf5c071e62214e0e9ca4b2bdd49a9961bb
docsLayout: custom
firmwareInstaller: https://punderworks.github.io/SnipsControllers/
revision: v2
logo:
  src: ./logos/snips.svg
status: available
featured: true
sortOrder: 30
# Each build is a pair: left and right controllers on the same PCB.
quantity:
  count: 2
  note: one for each controller
orders:
  - kind: assembled
    provider: pcbway
    url: https://www.pcbway.com/project/shareproject/Snips_Controllers_Tiny_controllers_for_your_controlling_a_droid_80f3f5b7.html
    # Parts on both sides; the shared project doesn't carry that over to the order form.
    note: "On PCBWay's order form, set Assembly side(s) to Both sides. It starts on Top side."
specs:
  - label: Controller
    value: ESP32-S3 module with an external antenna
  - label: Wireless
    value: Bluetooth LE and ESP-NOW; XBee 3 (Zigbee) with the XBee Carrier
  - label: Buttons
    value: 12 assignable buttons per controller, 13 if you include the trigger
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
  - name: XBee Carrier
    description: "A small daughter board that carries the XBee 3 radio, soldered to the back of Snips."
    note: "Needed if you're using XBee wireless."
    recommended: true
    quantity:
      count: 2
      note: one for each controller
    orders:
      - kind: assembled
        provider: pcbway
        url: https://www.pcbway.com/project/shareproject/XBee_Carrier_Board_for_Snips_Controllers_4acf3fac.html
    links:
      bom: PCB/v2.x/xbee-carrier/production/bom/xbee_carrier-bom.csv
    images:
      - src: ./images/xbee-carrier-front.jpg
        alt: "The XBee Carrier with an XBee 3 module soldered on"
      - src: ./images/xbee-carrier-back.jpg
        alt: 'The back of a bare XBee Carrier v1.0, marked "This side faces V2"'
      - src: ./images/xbee-carrier-front.png
        alt: "Render of the front of the XBee Carrier v1.0, with the XBee module and its antenna connector"
        kind: render
      - src: ./images/xbee-carrier-back.png
        alt: 'Render of the back of the XBee Carrier v1.0, marked "This side faces V2 Snips"'
        kind: render
images:
  - src: ./images/snips-assembled.jpg
    alt: "A pair of Snips controllers in grey printed shells, each with a thumbstick, a pad of numbered buttons, and a small screen, with wrist straps"
  - src: ./images/snips-case.jpg
    alt: "The R2-D2-themed carrying case, open and holding four spare 14500 cells, with a pair of Snips controllers in front of it"
  - src: ./images/snips-battery.jpg
    alt: "The underside of a Snips controller with its cover off, showing a 14500 Li-ion cell in the battery bay"
  - src: ./images/snips-board-front.jpg
    alt: "The front of a bare Snips v2.0 board, with the ESP32-S3 module, USB-C, the buttons, and empty pads for the thumbstick"
  - src: ./images/snips-board-back.jpg
    alt: "The back of a bare Snips board, with the battery connector, the pads for the XBee Carrier, and a QR code"
  - src: ./images/snips-front.png
    alt: "Render of the front of a Snips controller board: a long, narrow PCB with a thumbstick, buttons, a radio module, and USB-C"
    kind: render
  - src: ./images/snips-back.png
    alt: "Render of the back of a Snips controller board"
    kind: render
---

Snips are tiny wireless controllers that keep the magic in the droid experience. They're small enough to hide in your hands, so you can drive your droid through a crowd and no one realizes it's you. **Designed to work natively with [Amidala](/boards/amidala/), Snips also uses an open wireless protocol so it can be integrated with any custom droid firmware or control system.**

Each controller's board is 70 × 30 mm. The printed shell around it is 80.7 × 35 × 33.7 mm, or 30.3 mm tall with a pouch cell.

### Controls

**12 assignable buttons, 13 if you include the trigger.** With Amidala, each button can have its own single-press, double-press, long-press, and alt-press actions: 52 unique button combinations per controller.

**Analog trigger.** A hall-effect trigger for smooth, proportional control.

**No stick drift.** Snips takes TMR or hall-effect thumbstick modules, which don't wear out the way potentiometer sticks do.

**Motion controls.** An onboard 6-axis accelerometer and gyroscope report pitch, roll, and angular rates.

### Wireless & open protocol

**XBee, ESP-NOW, or Bluetooth.** With the XBee Carrier fitted, Snips joins your droid's XBee network over an encrypted connection. Without it, connect over ESP-NOW or Bluetooth LE right out of the box.

**Quick switching between droids.** Save up to 8 droids with independent radio settings and switch between them right from the controller.

**Use it with any control system.** Snips streams a compact 17-byte uplink (buttons, trigger, squared stick, battery, and IMU) and accepts a 23-byte status downlink — see the [Wireless Protocol](/docs/snips/wireless-protocol/) to integrate your own receiver.

### Safety built in

**Menu control lockout.** While the on-device menu is open, Snips keeps the wireless link alive but neutralizes all button, stick, trigger, and IMU commands. After closing the menu, controls stay locked until every button is released and the stick and trigger return to rest.

**Low-battery protection & clean shutdowns.** A blinking warning starts at 10%, and a 30-second safe-shutdown countdown begins at 5%. Powering off sends a shutdown flag so your droid reacts immediately, while a hardware watchdog guards against firmware hangs.

### Screen, menu & diagnostics

**Customizable OLED & on-device setup.** Pick from four status layouts (*Status bars*, *Throttle first*, *Side gauges*, and *Snips logo*), adjust OLED and Status LED brightness, run stick/trigger calibration and live hardware self-tests, and read battery runtime estimates right on the controller.

**Cable-free diagnostics.** View session uptime, link drops, longest outage, live XBee association (`AI`) status, previous shutdown causes, and lifetime totals on the screen with no laptop required. See the [full Snips documentation](/docs/snips/).

### Power

**Your choice of battery.** A replaceable 14500 Li-ion cell, which you can swap mid-event, or a slimmer pouch cell: your preference. Each has its own printed shell bottom.

**Charges over USB-C.** Charging is built in, so there's no separate charger to carry.

**Native power management.** The screen turns off when the controller is idle, and the controller sleeps until you press a button, so each charge goes further.

### Carrying case

**Print a case for them.** The printable carrying case is R2-D2-themed, with a magnetic flip-top dome lid, and holds both controllers. It comes in versions for the standard and pouch-cell shells, and its files are in the [Snips repo](https://github.com/PunderWorks/SnipsControllers/tree/HEAD/case/).

<figure>
  <video controls muted playsinline preload="none" width="1280" height="720" poster="/videos/snips-case-poster.jpg" aria-describedby="snips-case-caption">
    <source src="/videos/snips-case.mp4" type="video/mp4" />
    <a href="/videos/snips-case.mp4">Watch the case video</a>
  </video>
  <figcaption id="snips-case-caption">The case opening to show both controllers and four spare 14500 cells, then closing. (14 seconds, no sound.)</figcaption>
</figure>

### The XBee Carrier

Add the XBee Carrier board for the longest range and the most secure connection.
