---
# TODO(Jess): add orders. Docs live in the repo's wiki and are
# linked, not pulled in.
name: Amidala
tagline: "Droid control firmware, and the board built to run it."
repo: PunderWorks/Amidala
revision: v2
logo:
  src: ./logos/amidala.png
  monochrome: true   # black mark; inverted in dark mode
docsUrl: https://github.com/PunderWorks/Amidala/wiki
firmwareInstaller: https://punderworks.github.io/Amidala/firmware-installer/
featurePage: /amidala/
demoUrl: https://punderworks.github.io/Amidala/demo/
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
related: [amidala-lite, snips, droid-power-sense, vocalizer, droid-can-bridge]
links:
  bom: PCB/v2.x/production/bom/
  standoff: PCB/standoffs/
  firmware: src/
extras:
  - label: Solder jigs
    path: PCB/solder-jigs/
    description: "3D-printable jigs that hold the through-hole parts in place while you solder."
images:
  - src: ./images/amidala-assembled-front.jpg
    alt: "An assembled Amidala v2: the ESP32-S3 module at the top with an XBee plugged in below it, orange-lever WAGO terminals for 5 V in and the line-out jack on the left, a microSD slot at the bottom, and white JST-XH connectors for servos, serial, I2C, and CAN on the right"
  - src: ./images/amidala-assembled-back.jpg
    alt: "The back of an assembled Amidala v2, with the soldered connector pins, its GitHub link, and a QR code"
  - src: ./images/amidala-front.png
    alt: "Render of the front of Amidala v2, with the ESP32 module; the XBee socket; servo, serial, I2C, and CAN headers; and a microSD slot"
    kind: render
  - src: ./images/amidala-back.png
    alt: "Render of the back of Amidala v2, with its GitHub link and QR code"
    kind: render
---

Control your droid with the Queen. Amidala is open-source firmware for driving and running your droid, on a single board built to carry it. Pair it with Snips Controllers, set everything up from your phone, and wire the rest of the droid with locking JST-XH connectors.

### Controllers

**Your choice of controller.** Amidala is built for [Snips Controllers](/boards/snips/), and also works with classic Stealth controllers, Bluetooth gamepads, and RC receivers (PPM).

**Long-range, encrypted wireless.** Snips and Stealth controllers talk to the droid over XBee 3 modules, with AES-encrypted links and the range for a convention floor.

**Every button does four things.** Each button can have a single-press, double-press, long-press, and alt-press action, so a pair of controllers covers a lot of droid.

**Stick gestures.** Define your own dome-stick gestures, like up-up-down, and trigger any action with them.

### Drive and dome

**Works with the motor controllers you have.** Drive with PWM, Sabertooth serial, or RoboteQ (PWM, serial, or hybrid). Drive the dome with a RoboClaw and encoder motor, a basic PWM controller like the Syren 10, or a classic Roam-a-dome.

**Smart dome drive.** With an encoder dome motor and the built-in Hall sensor input, the dome homes itself, turns to a set heading, faces front on command, or wanders at random.

### Set up and control from your phone

**Full configuration over Wi-Fi.** Amidala hosts its own Wi-Fi network and web page. Set up controllers, button actions, serial commands, sound, dome positions, safety timeouts, and pin roles from a browser, with no SD card or laptop cable needed.

**Drive it from the browser.** The Droid Control page plays sounds, triggers emotes, moves the dome, and sends serial commands live.

**Live monitor.** Watch serial, CAN bus, and WCB traffic as it happens, and send commands, all from the web page.

**Firmware updates over Wi-Fi.** After the first flash, new firmware installs from the browser. The Firmware Installer flashes a board over USB with no toolchain, and the Config Converter brings over Stealth RC and original Amidala configs.

### Serial, I2C, and CAN bus

**Three serial ports.** Locking JST-XH connectors for the dome drive, the drive system, and the main serial link to a WCB or body controller. They send at 3.3 V and accept 3.3 V or 5 V, and the dome and drive ports can be swapped from the web page if your wiring differs.

**I2C.** A 3.3 V I2C header for sensors, displays, and other add-ons.

**CAN bus.** Classic CAN on two locking JST-XH connectors, so Amidala joins your droid's CAN bus alongside [Droid Power Sense](/boards/droid-power-sense/), the [Vocalizer](/boards/vocalizer/), and the [Droid CAN Bridge](/boards/droid-can-bridge/). A jumper fits the termination resistor when it's at the end of the bus.

### Sound and the rest of the droid

**Sound built in.** The board plays MP3 and WAV files itself, out of its own line-out jack, so a simple droid needs no separate sound board.

**Native vocalizer support.** Or use an HCR (Human Cyborg Relations) vocalizer: Amidala speaks it natively, including emotes and Muse mode, whether the vocalizer is wired to the board or runs on a WCB.

**Joins the WCB network directly.** Amidala connects straight to a [WCB](https://github.com/greghulette/WCBClient) ESP-NOW mesh, so it can send commands to the other boards in your droid with no extra wiring.

**Servos, gadgets, and serial strings.** Four servo outputs, and as many serial strings and named gadgets as your droid needs.

**Room for more.** Three general-purpose pins and an SPI header for any other peripherals or sensors you want to add. Pins can be reassigned to other roles from the web page, with no reflashing.

### Safety

**Built-in safety.** The motors stop immediately when a controller disconnects, and an e-stop is a button combination or a tap on the web page away. The dome motor cuts out if it's blocked, idle drive motors are disabled, and an e-stop can tell the other boards on the WCB mesh to stop too.
