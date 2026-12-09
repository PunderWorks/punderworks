---
# TODO(Jess): add docsRef (once the repo has the shared docs/ layout), revision,
# orders, photos, and specs once known.
name: SwitchBoard
tagline: "Passes power through so you can switch it with low-power switches."
repo: PunderWorks/SwitchBoard
status: coming-soon
featured: false
sortOrder: 95
related: [power-distribution, power-regulator]
links:
  parts: README.md#bill-of-materials
  bom: PCB/v1.x/production/switchboard-v1.1_bom.csv
  standoff: standoff/
# Renders from the board repo until there are photos. Put a photo first when you have one.
images:
  - src: ./images/switchboard-front.png
    alt: "Render of the front of SwitchBoard v1.1, marked 24 V 10 A max, with lever terminals for power in and out and a four-pin switch header"
    kind: render
  - src: ./images/switchboard-back.png
    alt: "Render of the back of SwitchBoard v1.1, with the switch header pins labelled battery, switch, ground, and LED"
    kind: render
---

Want to use low-current lighted power switches with your droid, rather than expensive high-current ones? SwitchBoard is your solution. It takes the basics from Droid Power Sense, but as a bare PCB for you to assemble. It lets you use your favorite low-current lighted switches for your circuits.
