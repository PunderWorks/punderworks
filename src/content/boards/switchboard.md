---
# TODO(Jess): add docsRef (once the repo has the shared docs/ layout).
name: SwitchBoard
tagline: "Passes power through so you can switch it with low-power switches."
repo: PunderWorks/SwitchBoard
revision: v1
status: available
featured: false
sortOrder: 95
# Bare PCBs: the order buttons send each zip of gerbers and drill files to the
# fab house (src/lib/fab-order.ts). Width and height are the board size in mm.
orders:
  - kind: bare-pcb
    provider: pcbway
    files:
      path: PCB/v1.x/production/switchboard-v1.1.zip
      ref: switchboard-v1.1
      width: 39.8
      height: 39.6
      layers: 2
  - kind: bare-pcb
    provider: jlcpcb
    files:
      path: PCB/v1.x/production/jlcpcb/switchboard-jlc-gerbers.zip
      ref: switchboard-v1.1
      width: 39.8
      height: 39.6
      layers: 2
specs:
  - label: Input voltage
    value: 12–25.2 V (FLEX 24 V battery)
  - label: Switched current
    value: 10 A maximum, about 0.1 V drop
  - label: Off-state drain
    value: "< 1 µA"
  - label: Remote switch
    value: JST-XH, plain or lit switches; same pinout as Droid Power Sense
  - label: Terminals
    value: WAGO 2601 lever terminals in and out
  - label: Protection
    value: "None on the board: fit it behind a blade fuse and check polarity"
  - label: Size
    value: 39.8 × 39.6 mm, 4 M3 holes
related: [power-distribution, power-regulator]
links:
  parts: README.md#bill-of-materials
  bom: PCB/v1.x/production/switchboard-v1.1_bom.csv
  standoff: standoff/
# Photos from PCB/assets/ in the board repo: assembled, then the bare board buyers get, then the renders.
images:
  - src: ./images/switchboard-assembled.jpg
    alt: "An assembled SwitchBoard v1.1: the white four-pin switch header at the top, the MOSFET and the 5 V regulator in the middle, and orange-lever WAGO terminals for power in on the left and out on the right"
  - src: ./images/switchboard-front-bare.jpg
    alt: "The front of a bare SwitchBoard v1.1: blue solder mask, IN and OUT lever-terminal pads, the four-pin switch header marked B, S, G, and L, and the PunderWorks logo above \"24V 10A MAX\""
  - src: ./images/switchboard-rear-bare.jpg
    alt: "The back of a bare SwitchBoard v1.1, with the switch header key: B for battery positive, S for switch, G for ground, and L for LED positive"
  - src: ./images/switchboard-front.png
    alt: "Render of the front of SwitchBoard v1.1, marked 24 V 10 A max, with lever terminals for power in and out and a four-pin switch header"
    kind: render
  - src: ./images/switchboard-back.png
    alt: "Render of the back of SwitchBoard v1.1, with the switch header pins labelled battery, switch, ground, and LED"
    kind: render
---

Want to use low-current lighted power switches with your droid, rather than expensive high-current ones? SwitchBoard is your solution. It takes the basics from Droid Power Sense, but as a bare PCB for you to assemble. It lets you use your favorite low-current lighted switches for your circuits.
