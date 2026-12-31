---
# TODO(Jess): add docsRef (once the repo has the shared docs/ layout) and
# orders.
name: Vocalizer
tagline: "An HCR-compatible sound board for droid vocals."
repo: PunderWorks/VocalizerCAN
revision: v1
status: coming-soon
featured: false
sortOrder: 80
specs:
  - label: Host
    value: Teensy 4.1, socketed (bought separately), running the HCR vocalizer
  - label: Audio
    value: SGTL5000 codec, line out up to 2 Vrms on a 3.5 mm jack and JST-XH
  - label: CAN
    value: Classic CAN 2.0, 2 × JST-XH for daisy-chaining, termination jumper
  - label: Serial
    value: 2 ports on JST-XH, each 3.3 V or 5 V by jumper
  - label: I2C
    value: 3.3 V, JST-XH in Qwiic pin order
  - label: Power in
    value: 5 V on a WAGO lever terminal, reverse-polarity protected
  - label: Size
    value: 80 × 47.25 mm, 4 M3 holes
related: []
links:
  bom: PCB/production/bom/
  standoff: standoff/
images:
  - src: ./images/vocalizer-assembled-front.jpg
    alt: "An assembled Vocalizer v1 with a Teensy 4.1 and microSD card plugged in along the top; white JST-XH connectors for serial, I2C, line out, and CAN; an orange-lever WAGO terminal for 5 V in; and a 3.5 mm line-out jack at the bottom edge"
  - src: ./images/vocalizer-assembled-back.jpg
    alt: "The back of an assembled Vocalizer v1, with the soldered connector pins, the PunderWorks logo, and a QR code"
  - src: ./images/vocalizer-front.png
    alt: "Render of the front of Vocalizer v1, with sockets for a Teensy 4.1; serial, I2C, and CAN headers; a power terminal; and a line-out jack"
    kind: render
  - src: ./images/vocalizer-back.png
    alt: "Render of the back of Vocalizer v1, with the PunderWorks logo and a QR code"
    kind: render
---

The Vocalizer board is a light version of the [Grnwave vocalizer board](https://grnwave.com/product-category/vocalizer/), using almost all the same components. It runs off the same HCR firmware that runs the grnwave board. The difference is that this version is pared down to what a droid builder typically needs.

Compared with the original board, it drops the headphone and line inputs, mic, optical out, RS-485, the switch-input header, and the 16-channel servo-style header, and runs the codec's line out through a 2 Vrms line driver: about 12 dB louder in total than the original board.

Teensy 4.1 is not included.
