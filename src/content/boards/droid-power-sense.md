---
# TODO(Jess): add docsRef (once the repo has the shared docs/ layout).
name: Droid Power Sense
tagline: "Power sensing for droid builds."
repo: PunderWorks/DroidPowerSense
firmwareInstaller: https://punderworks.github.io/DroidPowerSense/
revision: v1
status: early-access   # parts and firmware ready; a built board not yet fully tested
orders:
  - kind: assembled
    provider: pcbway
    url: https://www.pcbway.com/project/shareproject/Droid_Power_Sense_and_management_702b608c.html
featured: false
sortOrder: 50
related: []
links:
  parts: docs/parts-to-buy.md
  bom: PCB/production/bom/DroidPowerSense-bom.csv
  standoff: standoff/
specs:
  - label: Battery voltage
    value: 9–32 V
  - label: Switched current
    value: 30 A continuous, 60 A peak
  - label: Off-state drain
    value: < 1 µA
  - label: Current sensing
    value: ±164 A range, 5 mA resolution
  - label: Telemetry
    value: CAN FD (daisy-chainable), UART (3.3 V or 5 V)
  - label: Controller
    value: ESP32-C5 module, socketed, USB-C
  - label: Power switch
    value: LM5060 with back-to-back MOSFETs
  - label: Power connectors
    value: XT60 in and out
  - label: Protection
    value: Reverse battery and surge; cuts out below about 7.5 V and above about 38 V
  - label: Remote switch
    value: JST-XH, plain or lit switches
  - label: Size
    value: 76 × 58 mm, 4 M3 holes
images:
  - src: ./images/droid-power-sense-assembled.jpg
    alt: "Assembled Droid Power Sense board, with XT60 battery and load connectors, the ESP32-C5-Zero module plugged in, and JST connectors for the remote switch, CAN in, CAN out, and UART"
  - src: ./images/droid-power-sense-bare.jpg
    alt: "Droid Power Sense board with only its surface-mount parts fitted, before the XT60 connectors, JST connectors, headers, and ESP32-C5 module go on"
  - src: ./images/droid-power-sense-front.png
    alt: "Render of the front of Droid Power Sense v1.1, with XT60 battery and load connectors, a USB-C microcontroller module, and CAN headers"
    kind: render
  - src: ./images/droid-power-sense-back.png
    alt: "Render of the back of Droid Power Sense v1.1, with the PunderWorks logo and a marked heatsink area"
    kind: render
  - src: ./images/droid-power-sense-amidala-dashboard.png
    alt: "Amidala's power page with two Droid Power Sense boards: each circuit's battery voltage, output voltage, current, and charge, a small current graph, cut-off and restore buttons, and the SD-card power log"
    kind: screenshot
  - src: ./images/droid-power-sense-amidala-graph.png
    alt: "One circuit in Amidala: a 15-minute graph of average and min-to-max current against battery voltage, with session peaks marked, and a list of the top peaks with what was running at the time"
    kind: screenshot
  - src: ./images/droid-power-sense-amidala-settings.png
    alt: "A circuit's settings in Amidala: the battery preset and capacity, which parts of the droid the circuit powers, recent events, and advanced settings like the overcurrent limit and CAN node ID"
    kind: screenshot
---

Do you want more details about your battery levels and current draw? The Droid Power Sense board is your answer. It senses your droid's full battery levels, reads the current usage, and reports out on that data.

**Power switch with zero drain.** Back-to-back MOSFETs under an LM5060 controller switch up to 30 A continuous (60 A peak). A small remote switch turns the droid on and off; with the switch off, the fitted battery draws nothing beyond semiconductor leakage (< 1 µA).

**Works with common droid batteries:** 9–32 V, for example 12 V lead-acid, 18 V / 20 V Max power-tool packs, and 24 V LiPo / LiFePO4.

**Protection:** reverse battery, input and output surge (TVS), motor flyback, under- and over-voltage cutoff, and an overcurrent / short-circuit trip. The turn-on is soft-started so large motor-controller capacitors don't cause a current spike.

**Telemetry:** battery voltage (readable even with the load switched off), load voltage and current (±164 A range, 5 mA resolution), reported over CAN FD (daisy-chainable) and a level-shifted UART (3.3 V or 5 V).

**Lit remote switches:** supports plain switches and switches with a built-in light that is on whenever the droid is on. Firmware can blink it.

**Two-circuit droids:** a circuit ID jumper lets two boards (one per circuit) identify themselves.

**Serviceable:** the ESP32-C5 module plugs into sockets and programs over its own USB-C.
