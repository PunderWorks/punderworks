---
# TODO(Jess): placeholder entry. Replace the tagline and description, and add
# docsRef (once the repo has the shared docs/ layout), revision, links, orders,
# images, and specs once known.
name: Vocalizer
tagline: "An HCR-compatible sound board for droid vocals."
repo: PunderWorks/VocalizerCAN
status: coming-soon
featured: false
sortOrder: 80
related: []
# Renders from the board repo until there are photos. Put a photo first when you have one.
images:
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
