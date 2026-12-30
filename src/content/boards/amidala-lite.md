---
# TODO(Jess): add orders. Docs come from Amidala.
name: Amidala Lite
tagline: "The lite version of Amidala."
repo: PunderWorks/Amidala   # design files in PCB/v2.x-lite
revision: v2
docsFrom: amidala            # same firmware, fewer components
firmwareInstaller: https://punderworks.github.io/Amidala/firmware-installer/
featurePage: /amidala/
demoUrl: https://punderworks.github.io/Amidala/demo/
logo:                        # same logo as Amidala
  src: ./logos/amidala.png
  monochrome: true           # black mark; inverted in dark mode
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
images:
  - src: ./images/amidala-lite-assembled-front.jpg
    alt: "An assembled Amidala v2 Lite: the ESP32-S3 module at the top with an XBee plugged in below it, USB-C on the left edge, orange-lever WAGO terminals for 5 V in and a microSD slot at the bottom, and white JST-XH connectors for servos, serial, and CAN on the right"
  - src: ./images/amidala-lite-assembled-back.jpg
    alt: "The back of an assembled Amidala v2 Lite, with the soldered connector pins, its GitHub link, and a QR code"
  - src: ./images/amidala-lite-front.png
    alt: "Render of the front of Amidala v2 Lite, a smaller board with the ESP32 module; the XBee socket; and servo, serial, and CAN headers"
    kind: render
  - src: ./images/amidala-lite-back.png
    alt: "Render of the back of Amidala v2 Lite, with its GitHub link and QR code"
    kind: render
---

Everything Amidala offers, but pared down. If you're running a vocalizer, this is the version you will want to use.

Amidala Lite runs the same open-source firmware as [Amidala](/boards/amidala/), on a smaller, cheaper board. It leaves off the built-in audio, the RC (PPM) input, the general-purpose pins, and the I2C and SPI headers, and keeps everything else.

### Controllers

**Snips, Stealth, or Bluetooth.** Amidala Lite is built for [Snips Controllers](/boards/snips/), and also works with classic Stealth controllers and Bluetooth gamepads.

**Long-range, encrypted wireless.** Snips and Stealth controllers talk to the droid over XBee 3 modules, with AES-encrypted links and the range for a convention floor.

**Every button does four things.** Each button can have a single-press, double-press, long-press, and alt-press action, so a pair of controllers covers a lot of droid.

**Stick gestures.** Define your own dome-stick gestures, like up-up-down, and trigger any action with them.

### Drive and dome

**Works with the motor controllers you have.** Drive with PWM, Sabertooth serial, or RoboteQ (PWM, serial, or hybrid). Drive the dome with a RoboClaw and encoder motor, a basic PWM controller like the Syren 10, or a classic Roam-a-dome.

**Smart dome drive.** With an encoder dome motor and the built-in Hall sensor input, the dome homes itself, turns to a set heading, faces front on command, or wanders at random.

### Set up and control from your phone

**Full configuration over Wi-Fi.** Amidala Lite hosts its own Wi-Fi network and web page. Set up controllers, button actions, serial commands, sound, dome positions, and safety timeouts from a browser, with no SD card or laptop cable needed.

**Drive it from the browser.** The Droid Control page plays sounds, triggers emotes, moves the dome, and sends serial commands live.

**Live monitor.** Watch serial, CAN bus, and WCB traffic as it happens, and send commands, all from the web page.

**Firmware updates over Wi-Fi.** After the first flash, new firmware installs from the browser. The Firmware Installer flashes a board over USB with no toolchain, and the Config Converter brings over Stealth RC and original Amidala configs.

### Serial and CAN bus

**Three serial ports.** Locking JST-XH connectors for the dome drive, the drive system, and the main serial link to a WCB or body controller. They send at 3.3 V and accept 3.3 V or 5 V, and the dome and drive ports can be swapped from the web page if your wiring differs.

**CAN bus.** Classic CAN on two locking JST-XH connectors, so Amidala Lite joins your droid's CAN bus alongside [Droid Power Sense](/boards/droid-power-sense/), the [Vocalizer](/boards/vocalizer/), and the [Droid CAN Bridge](/boards/droid-can-bridge/). A jumper fits the termination resistor when it's at the end of the bus.

### Sound and the rest of the droid

**Native vocalizer support.** Amidala Lite speaks HCR (Human Cyborg Relations) natively, including emotes and Muse mode, whether the vocalizer is wired to the board or runs on a WCB.

**Joins the WCB network directly.** Amidala Lite connects straight to a [WCB](https://github.com/greghulette/WCBClient) ESP-NOW mesh, so it can send commands to the other boards in your droid with no extra wiring.

**Servos, gadgets, and serial strings.** Four servo outputs, and as many serial strings and named gadgets as your droid needs.

### Safety

**Built-in safety.** The motors stop immediately when a controller disconnects, and an e-stop is a button combination or a tap on the web page away. The dome motor cuts out if it's blocked, idle drive motors are disabled, and an e-stop can tell the other boards on the WCB mesh to stop too.
