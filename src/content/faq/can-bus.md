---
question: Why CAN bus instead of serial or I2C?
order: 70
draft: false
---

A droid has motors, power electronics, and long cable runs, which is a noisy place for data. CAN bus was designed for exactly that: cars.

- **It shrugs off noise.** CAN uses a differential pair, so interference that hits both wires cancels out.
- **One bus, many boards.** Every board shares the same two wires, instead of a separate serial link per board.
- **It reaches further.** I2C was designed for chips on the same board and struggles over the lengths of wire inside a droid.
- **Errors are caught in hardware.** Every CAN message is checked, and bad ones are re-sent automatically.

Many of us have seen I2C bus crashes at events or messages corrupting over a shared serial bus. Serial is designed for one-to-one communication, not a bus. I2C is designed for very short runs. We abuse these protocols as droid builders, and we shouldn't. CAN bus is designed for this exact purpose.
