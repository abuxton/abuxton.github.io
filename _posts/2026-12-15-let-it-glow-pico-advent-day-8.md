---
layout: post
title: "Let it Glow, Day 8: Twelve LEDs, One Wire"
date: 2026-12-15 12:14:09 +0000
categories: [hardware, learning]
tags: [raspberry-pi-pico, micropython, advent, christmas, do-nothing-scripting, claude-code, electronics, raspberry-pi, pihut, advent2026, neopixel]
---

The 15th of December, and box eight. [Day 7]({% post_url 2026-12-13-let-it-glow-pico-advent-day-7 %}) ended with me wondering what could go wrong with twelve LEDs, after spending an afternoon finding out that one LED was in the wrong way round. Today's box is a ring of twelve of them. The good news is they're soldered onto a circuit board, so I can't put any of them in backwards. And for once, everything worked first time.

## What's in box eight

- A ring of 12 addressable RGB LEDs
- Three male-to-male jumper wires

The guide calls it a blinky day, and it is. It's also the first box that looks like a Christmas decoration before you've even plugged it in.

## The theory, with a brew

**Twelve LEDs, one data wire.** The ring is the Day 6 LEDs again, twelve of them, chained together on one board. The Pico sends twelve colours down a single wire, one after another. Each LED keeps the colour meant for it and passes the rest along to the next. So one pin, GP2, controls all twelve, and in code the ring is one object with twelve slots:

```python
ring = NeoPixel(Pin(2), 12)   # 12 LEDs on GP2
ring[0] = (10, 0, 0)          # the first one, red
ring.write()
```

The slots are numbered 0 to 11, not 1 to 12. Python counts from zero, so the twelfth LED is `ring[11]`. I expect to get that wrong at least once.

**Colours the normal way round.** On Day 6, red was `(0, 255, 0)`, because those LEDs want their colours in a different order from the one MicroPython assumes. The ring is the common type that MicroPython expects, so red is `(10, 0, 0)` again: red, green, blue, like everyone else.

**And it's bright.** The guide keeps almost every colour at around 10 out of 255, and that's still plenty. Twelve LEDs at full white is a lot of light to look at, and a lot of current to ask from a USB port.

## Building it

The Day 6 LEDs come out today. The ring uses GP2 for its data, the same pin as Day 6's LED 1, and an LED left on that pin would copy whatever the ring's first LED was doing. The slider stays: the guide leaves it in "because we think you might want to play with that later". I did, and there's more on that below.

```text
ring pin 1  DIN  ──► GP2  (pin 4)
ring pin 2  5V   ──► VBUS (pin 40)
ring pin 3  GND  ──► GND  (pin 3)
ring pin 4  DOUT     not connected
```

I followed the guide and ran all three wires straight to the Pico. Since Day 6, pins 40 and 3 have also fed the breadboard's rails, so the ring's 5 V and GND could just as well go to the rails: it's the same connection either way. The pin names are printed on the back of the ring, which after Day 7 I'm very grateful for.

![Breadboard diagram of the Day 8 circuit: the 12-LED ring at the top right of the breadboard, wired to the Pico, with the Day 7 slider still in place on the left](https://cdn.shopify.com/s/files/1/0176/3274/files/Day_8_complete_circuit.jpg?v=1701724583){: width="600" height="584" }
_The ring at the top right, with Day 7's slider still on the left. Image: [The Pi Hut, Let it Glow Day 8: Rainbow Ring](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-8-rainbow-ring)._

And here's mine, on the desk:

![The Day 8 circuit on my desk: the 12-LED ring standing upright at the back of the breadboard, its orange data wire and red and black power wires looping over to the Pico, with the Day 7 slider at the front left](/assets/img/posts/let-it-glow-day-8/setup-step.jpeg){: width="450" height="600" }
_The ring stands up at the back, three wires to the Pico, and the slider is still in from Day 7._

The lesson checks the Pico is there before any of the activities, then runs a quick test: all twelve LEDs, dim white. If any of them stay dark, you find out now and not halfway through Activity 5.

![A laptop screen showing the Day 8 lesson in the terminal: step 10 lists the Pico as a MicroPython board, and step 11, the dim white ring test, is waiting for a key press](/assets/img/posts/let-it-glow-day-8/step10-code.jpeg){: width="450" height="600" }
_Step 10 finds the Pico. Step 11, the ring test, is waiting for me to press [r]._

All twelve lit first time. After Day 7, I'll take it.

## The code

Seven activities from the guide, and each one adds one new idea:

| Script | What it does | New idea |
|---|---|---|
| `01_one_led.py` | One LED red | `ring[0]`, counting from 0 |
| `02_four_leds.py` | Four LEDs blue | set several, then one `write()` |
| `03_list_loop.py` | The same four, from a list | a list and a `for` loop |
| `04_delay.py` | One at a time | `sleep()` inside the loop |
| `05_spin.py` | A light chasing round | `while True` around a `for` |
| `06_bounce.py` | Round and back again | `range(12)` and `reversed()` |
| `07_colour_wheel.py` | A random colour each lap | `random.randint()` |
| `08_random_ring.py` | Random LED, random colour | a random index |

The second and third are the same picture: LEDs 0, 3, 6 and 9, the quarter hours on a clock. The first way takes four lines, one per LED. The second puts the numbers in a list and loops over it:

```python
myleds = [0, 3, 6, 9]
for led in myleds:
    ring[led] = (0, 0, 10)
    ring.write()
```

To light different LEDs, you change the list, not the code. That's the same lesson as Day 4's bar graph, and it's starting to sink in.

Then the guide moves one line, `time.sleep(1)`, inside the loop, and the LEDs light one at a time instead of all at once. Wrap that in `while True` and clear each LED before the next one lights, and you've got a light spinning round the ring. Run the loop forwards with `range(12)`, then backwards with `reversed(range(12))`, and it bounces.

The last two bring in `random`. One picks a new colour for every lap. The other picks a random LED *and* a random colour, twenty times a second, and looks like a very small, very busy disco. Several of these flash, and the lesson warns before each one.

### Extras

Three of my own, two of them using the slider the guide left in:

- **`09_rainbow.py`:** Day 6's colour wheel spread round the ring, so each LED is a twelfth of the way further round the rainbow than the one before. Shift it a little every frame and the whole rainbow turns. It's the one I'd leave on as a decoration.

  ![The ring lit as a rainbow, each LED a different colour from red through green to blue and purple, glowing on the breadboard below it](/assets/img/posts/let-it-glow-day-8/rainbow-ring-light-stage.jpeg){: width="450" height="600" }
  _The rainbow, mid-turn. It looks better moving, and better still with the big light off._
- **`10_slider_speed.py`:** the slider sets how fast a light spins round, with a dim tail behind it. One new trick here: `% 12` wraps the LED number back to 0 after 11, so the light goes round and round without an `if`.
- **`11_slider_gauge.py`:** Day 4's bar graph, but round. The slider lights 0 to 12 LEDs, green, then amber, then red. It reuses Day 7's averaging and dead zones, so it really does reach 0 and 12.

The slider ones were my favourite part of the day. Sliding up to light more of the ring, or to turn it brighter, feels like a proper control, not a demo. And it made me realise how versatile the ring is. Twelve LEDs in a circle can be a clock, a gauge, a progress bar, a spinner or just a pretty light, and the code hardly changes between them. I've already got a project in mind for after the calendar: a physical social meter, with the ring as the display and a small hardware controller to drive it. More on that if it gets built.

## What's next

The guide says to leave the circuit as it is and that Day 9's instructions come with the box. The README says it's a temperature and humidity sensor. After eight days of lights, something that measures the room sounds like a nice change, and in December in the North I already know roughly what it'll say.

Everything's in [abuxton/pihut-advent](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day08) if you're playing along. Put the kettle on, and I'll see you in two days.

## References

- [The Pi Hut: Day 8 – Rainbow Ring](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-8-rainbow-ring)
- [abuxton/pihut-advent, Day 8](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day08)
- [MicroPython docs: neopixel](https://docs.micropython.org/en/latest/library/neopixel.html)
- [Let it Glow, Day 7: The Slider Worked, the LED Was Facing the Wrong Way]({% post_url 2026-12-13-let-it-glow-pico-advent-day-7 %})
- [Let it Glow, Day 6: Colour at Last, Just Not in the Order I Expected]({% post_url 2026-12-11-let-it-glow-pico-advent-day-6 %})
- [Pico pinout](https://pico.pinout.xyz)

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
