---
layout: post
title: "Let it Glow, Day 9: Ice Cold Coding, and a Library That Moved On"
date: 2026-12-17 18:42:55 +0000
categories: [hardware, learning]
tags: [raspberry-pi-pico, micropython, advent, christmas, do-nothing-scripting, claude-code, electronics, raspberry-pi, pihut, advent2026, neopixel, i2c, sensors]
---

The 17th of December, and box nine. It's late in the day, because I spent the afternoon in a tattoo chair, and I have fresh ink under cling film while I type this. So tonight's build is a gentle one, which is just as well, because box nine is the first one that doesn't light up. It *measures* something. [Day 8]({% post_url 2026-12-15-let-it-glow-pico-advent-day-8 %}) gave me a ring of twelve LEDs. Day 9 gives the ring something to say.

## What's in box nine

- A DHT20 temperature and humidity sensor (it's also sold as the AHT20)
- Four male-to-male jumper wires

It's a small white box with four legs and a grille on the front that the guide calls "waffle-patterned", which is exactly right.

## The theory, with a brew

**I2C: two wires, lots of devices.** Everything so far has been one pin, one job: a button on one pin, an LED on another, the slider on an analogue pin. The sensor uses I2C instead, which is two wires shared by as many devices as you like. One wire carries the data (SDA). The other carries a clock (SCL) that keeps the Pico and the sensor in step. Each device on the bus has an address, and the DHT20's is `0x38`.

**Libraries.** Getting a reading out of the DHT20 is a precise little conversation: send it three bytes, wait 80 milliseconds, read seven bytes back, check they arrived intact, then do some maths to turn them into degrees and percentages. Nobody wants to write that every time. Someone has written it once, as a file called `dht20.py`, and today it goes onto the Pico so my code can just say `from dht20 import DHT20`.

**Dictionaries.** The library hands its results back as a Python dictionary. A list finds things by position: you have to remember that the temperature is item 0. A dictionary finds them by name:

```python
measurements = dht20.measure()
print(measurements["t"])    # temperature, °C
print(measurements["rh"])   # relative humidity, %
```

The guide explains this with a Christmas song, a list of its details next to the same details in a dictionary. `song["year"]` is much easier to read than `song[4]`. I liked it enough to turn it into a script, so there's a dictionary exercise in the lesson before the sensor goes anywhere near the code.

## Building it

The slider from Day 7 comes out today, after a day of being "left in for later". The ring stays exactly where Day 8 put it.

```text
sensor on the right of the breadboard, grille facing you, legs 1–4 left to right

leg 1  VDD ──► 3V3 OUT (pin 36)
leg 2  SDA ──► GP14    (pin 19)
leg 3  GND ──► GND     (pin 18)
leg 4  SCL ──► GP15    (pin 20)
```

Two things the lesson makes a point of. First, leg 1 goes to the Pico's 3.3 V on pin 36, *not* the breadboard's red rail, which has carried 5 V since Day 6. Second, pins 18, 19 and 20 are side by side, so it's very easy to be one hole out. Reading the comments under the guide, that's the most common reason the sensor doesn't answer. After Day 7's backwards LED, I'm counting holes twice.

![Breadboard diagram of the Day 9 circuit: the DHT20 sensor on the right of the breadboard wired to pins 36, 19, 18 and 20 of the Pico, with the 12-LED ring still at the top right](https://cdn.shopify.com/s/files/1/0176/3274/files/Day_9_complete_circuit.jpg?v=1701791988){: width="600" height="579" }
_The sensor on the right, the ring still at the top, and the slider gone. Image: [The Pi Hut, Let it Glow Day 9: Ice Cold Coding](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-9-ice-cold-coding)._

Before any of the guide's code, the lesson does an I2C scan: it asks every address on the bus to answer, and the sensor should reply from `0x38`. It's three lines of MicroPython, and if the list comes back empty you know it's the wiring, not your code, before you've written any.

## The library moved on

This was the interesting bit of the day, and I found it before plugging anything in.

The guide uses [flrrth/pico-dht20](https://github.com/flrrth/pico-dht20) and has you paste it into Thonny and save it to the Pico. The guide was written in 2023. In June this year the library had two updates. The first fixed four places where it didn't quite follow the sensor's datasheet, including a strict check on the sensor's "ready" byte that could make it refuse to start. The second changed how you use it:

| Guide (2023 library) | Today (current library) |
|---|---|
| `DHT20(0x38, i2c1)` | `DHT20(i2c1)` |
| `dht20.measurements` | `dht20.measure()` |

So anyone who downloads the library now and pastes the guide's code gets a `TypeError` on the first line that uses it. That's a fun first sensor experience.

I went with the current library, because the fixes are real, and changed those two lines in the scripts. The lesson downloads it pinned to a specific commit, so it can't change under me again, and copies it to the Pico with `mpremote cp`, which is the command-line version of Thonny's "Save as… Raspberry Pi Pico". It's GPL-licensed and my repo is public domain, so it isn't committed: the lesson fetches it, and git ignores it.

It's a small thing, but it's the most real-world lesson in the calendar so far. The code you depend on keeps changing after the tutorial is written. Pin the version, and read the changelog.

## The code

Three activities from the guide, with two warm-ups before and three extras after:

| Script | What it does | New idea |
|---|---|---|
| `01_i2c_scan.py` | Find the sensor on the bus | I2C addresses, `scan()` |
| `02_dictionary.py` | The guide's song example, runnable | keys and values |
| `03_raw_readings.py` | Everything the sensor returns | importing a library |
| `04_readable.py` | Tidy temperature and humidity | `round()`, f-strings |
| `05_temperature_ring.py` | The temperature as one LED on the ring | a dictionary as a lookup table |

The first guide activity prints the whole dictionary every five seconds: the temperature, the humidity, the raw numbers behind each, and `crc_ok`, which says the data arrived intact. The second tidies that up into something you'd actually want to read, with `round()` and an f-string:

```python
print(f"Temperature: {round(measurements['t'], 1)}°C")
```

The third brings the ring back. A dictionary maps whole degrees to LEDs, from 14 °C on LED 0 to 25 °C on LED 11, with 20 °C at the top:

```python
LEDdict = {
    14: 0, 15: 1, 16: 2, 17: 3, 18: 4, 19: 5,
    20: 6, 21: 7, 22: 8, 23: 9, 24: 10, 25: 11,
}
```

Round the reading, look it up, light that LED red. If the temperature isn't in the dictionary, `not in` catches it and says so. The guide's author had a 20 °C room. The lesson suggests checking yours with the second activity first and re-centring the dictionary if it's different.

### Messing with the readings

It's an interesting little tool, and the best part was trying to fool it. Hold the sensor between your fingers and the temperature creeps up as it warms to your hand, and the red LED walks round the ring with it. Breathe on it and the humidity jumps, because your breath is warm and wet, and the temperature nudges up too. Let go, stop breathing on it, and both drift back to the room.

That's worth knowing for more than fun. The sensor measures the air right next to it, so where you put it matters: next to a radiator, in a draught or in your hand, it'll tell you about that spot, not the room.

### Extras

- **`06_colour_thermometer.py`:** the whole ring blends from blue at 15 °C to red at 25 °C, using the exact reading rather than a rounded one, so the colour drifts rather than jumps.
- **`07_humidity_gauge.py`:** Day 8's round bar graph again, now 0 to 100% humidity. Breathe on the sensor and it climbs, then slowly falls back.
- **`08_min_max.py`:** the ring remembers. Blue is the coldest it's been since you started it, amber the warmest, red is now. Leave it running overnight and it's a little weather station for the room.

The ring turns out to be good at this. Yesterday it was a decoration. Today it's a display.

## What's next

The guide says to leave everything as it is, and that tomorrow's box has more blinky bits. The README says it's string lights, about fifteen addressable LEDs on a wire. After a day of measuring, something to hang up sounds about right.

Everything's in [abuxton/pihut-advent](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day09) if you're playing along. Put the kettle on, and I'll see you in two days.

## References

- [The Pi Hut: Day 9 – Ice Cold Coding](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-9-ice-cold-coding)
- [abuxton/pihut-advent, Day 9](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day09)
- [flrrth/pico-dht20](https://github.com/flrrth/pico-dht20)
- [MicroPython docs: machine.I2C](https://docs.micropython.org/en/latest/library/machine.I2C.html)
- [Let it Glow, Day 8: Twelve LEDs, One Wire]({% post_url 2026-12-15-let-it-glow-pico-advent-day-8 %})
- [Pico pinout](https://pico.pinout.xyz)

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
