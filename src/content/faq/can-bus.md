---
question: Why CAN bus instead of serial or I2C?
order: 70
draft: true
---

A droid has motors, power electronics, and long cable runs, which is a noisy place for data. CAN bus was designed for exactly that: cars.

- **It shrugs off noise.** CAN uses a differential pair, so interference that hits both wires cancels out.
- **One bus, many boards.** Every board shares the same two wires, instead of a separate serial link per board.
- **It reaches further.** I2C was designed for chips on the same board and struggles over the lengths of wire inside a droid.
- **Errors are caught in hardware.** Every CAN message is checked, and bad ones are re-sent automatically.

<!-- TODO(Jess): add your own reasons and anything specific to the PunderWorks boards. -->
