---
layout: post
title: "Let it Glow, Day 6: Colour at Last, Just Not in the Order I Expected"
date: 2026-12-11 08:59:53 +0000
categories: [hardware, learning]
tags: [raspberry-pi-pico, micropython, advent, christmas, do-nothing-scripting, claude-code, electronics, raspberry-pi, pihut, advent2026, neopixel]
---

The 11th of December, and we're halfway. Box six of twelve. At the end of [Day 5]({% post_url 2026-12-09-let-it-glow-pico-advent-day-5 %}) I said that after a week of single-colour red I was ready for some colour. The Pi Hut were clearly listening, back in 2023, because today's box has two LEDs that can be any colour you like. Getting the colour you *asked for* is a separate matter, which we'll come to.

> **A warning before we start:** some of today's activities flash quickly, which may not be suitable for people with photosensitive epilepsy. The guide says so, the lesson says so before the flashing step runs, and so do I.

## What's in box six

- Two 10 mm RGB addressable LEDs
- Six male-to-male jumper wires

They look like ordinary LEDs that have been at the mince pies: chunky, milky-white and with four legs instead of two.

![Box 06 open on the desk in front of the Let it Glow calendar, with today's two LEDs and jumper wires in a bag, and Day 5's bar graph and DIP switch circuit still on the breadboard](/assets/img/posts/let-it-glow-day-6/box-six-and-calendar.jpg){: width="450" height="600" }
_Box six, open. Behind it, the calendar and the boxes still to come. On the breadboard, Day 5's circuit, about five minutes from being taken apart._

## Clear the board

For the first time, the lesson starts by taking everything *out*. The bar graph, the network resistor, the DIP switch, every jumper wire, even the 3.3 V rail wire that's been there since Day 3. They all go back in their boxes, and only the Pico stays. It felt a bit like taking the decorations down on the sixth of December, but a clean board for a new kind of part makes sense.

## The theory, with a brew

**Three LEDs and a tiny computer.** Each of these LEDs has three LEDs inside, red, green and blue, plus a tiny controller chip. Mix the three at different brightnesses and you get almost any colour. The chip is the clever bit, and it's what *addressable* means. Instead of one GPIO pin per colour, you send a stream of numbers down a single data wire and the LED sets its own colours. The Pi Hut say they're from the WS281x family, the same sort as the LED strips people wrap round everything in December, so MicroPython drives them with its built-in `neopixel` module. No libraries to install.

**Four legs, four jobs.** Two legs on Day 2 was fine. Four is where I started squinting:

![Diagram of a 10 mm addressable LED with its four legs labelled, left to right: 5V, DOUT (the longest), GND and DIN](https://cdn.shopify.com/s/files/1/0176/3274/files/Led_Legs.jpg?v=1701707883){: width="600" height="343" }
_Four legs, four jobs. The longest one, DOUT, is your landmark. Image: [The Pi Hut, Let it Glow Day 6: See the RGB](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-6-see-the-rgb)._

Left to right: 5 V, data out, ground and data in. The legs are different lengths on purpose, and the longest one is data out, so you find that first and count from there. Data out is for chaining one LED on to the next. Today each LED gets its own data pin, so that leg isn't connected to anything.

**5 V, for the first time.** Everything so far has run from 3.3 V. These LEDs want 5 V, so today we use VBUS, physical pin 40, which is the 5 V coming straight in from the USB cable. On Day 3 the lesson warned me off pins 39 and 40, because 5 V on a GPIO input can damage the Pico. That's still true. The rule today is that VBUS goes to the LEDs' 5 V legs and *nowhere else*. The data wire still comes from an ordinary 3.3 V GPIO pin, and the LEDs are happy with that.

## Building it

```text
VBUS 5 V (pin 40) ──► red (+) rail
GND      (pin 3)  ──► blue (–) rail

LED 1: 5 V leg ──► red rail, GND leg ──► blue rail, DIN ──► GP2 (pin 4)
LED 2: 5 V leg ──► red rail, GND leg ──► blue rail, DIN ──► GP5 (pin 7)
```

LED 1 goes in first, and LED 2 joins later for the last activity. The lesson's "check before you power up" step has one extra line today: trace the red rail and make sure nothing on it touches a GP pin. Pin 40 is the corner pin next to the USB socket, which at least makes it easy to find.

Before any program runs, the lesson sets LED 1 to a dim blue straight from the terminal. If it lights, the wiring's right. If it's the *wrong* colour, that's fine, and it's the next section.

## Red is (0, 255, 0)

A colour is three numbers from 0 to 255: how much red, how much green and how much blue. Everyone knows red is `(255, 0, 0)`. Except on these LEDs, where red is `(0, 255, 0)` and green is `(255, 0, 0)`. Blue stays third, and stays out of it. The guide calls them GRB for that reason and gives you a list of tested colours, because mixing light doesn't always do what the numbers suggest:

```python
red = (0, 255, 0)
green = (255, 0, 0)
blue = (0, 0, 255)
unicorn = (175, 150, 255)
bogey = (215, 100, 0)
```

Yes, `bogey` is an official colour. I'm putting it on the tree.

So why the swap? MicroPython's `neopixel` module is written for the most common kind of addressable LED, which wants its green value first. So it quietly swaps your first two numbers before sending them. These particular LEDs want red first, so the swap that would normally help ends up getting in the way. The module lets you change that with one line:

```python
led.ORDER = (0, 1, 2, 3)     # send the numbers exactly as given
```

After that, `(255, 0, 0)` is red again. The rainbow extra does exactly this, and it starts by showing red for two seconds so you can check the fix worked before you trust it.

## The code

Five activities from the guide:

| Script | What it does | New idea |
|---|---|---|
| `01_one_colour.py` | One colour | `neopixel`, `fill()`, `write()` |
| `02_colour_variables.py` | Named colours | tuples in variables |
| `03_cycle.py` | Cycle through the colours (fast flashing) | a list of colours |
| `04_fade.py` | Fade up and down | `range()`, `reversed()` |
| `05_two_leds.py` | Pass the light between the LEDs | two LEDs, two pins |

The important two lines are in the first one:

```python
GRBled = NeoPixel(Pin(2), 1)  # data on GP2, and there's 1 LED on it
GRBled.fill((0, 0, 255))
GRBled.write()
```

`fill()` sets the colour, but nothing happens until `write()` sends it down the wire. Forget `write()` and you'll sit there wondering why the LED's ignoring you. The guide's first challenge is to change 255 to 10, and it's worth doing, because at full brightness a 10 mm LED a foot from your face is a lot before breakfast.

After that, the lists from Day 4 come back: put the colours in a list and loop through them. Here's that one running on my desk, with the code on the screen behind it:

{% include embed/video.html src='/assets/img/posts/let-it-glow-day-6/colour-cycle.mp4' poster='/assets/img/posts/let-it-glow-day-6/colour-cycle-poster.jpg' title='Activity 3 cycling through the colours. Warning: fast flashing light.' %}

And yes, it works. I've tested it, which after reading that red is `(0, 255, 0)` is more than I'd have bet on.

The fade uses `range(255)` to count up and `reversed(range(255))` to count down, with a 5 ms pause between steps so it looks smooth. The last activity wires up the second LED and passes the light from one to the other.

## The extras

**A rainbow in true RGB.** The `ORDER` fix from above, plus a little colour-wheel function that steps smoothly from red to green to blue and round again. LED 2 runs half a wheel behind LED 1, so they're always on opposite colours. It's capped at 30% brightness, because I'd like to still be able to see on Day 7.

**Two flickering candles.** A warm orange whose brightness wobbles at random, at slightly random intervals, separately on each LED. It's nothing more than `random.randint` and a bit of red with a dash of green, but put a paper cup over each LED and dim the lights and it's surprisingly convincing. It's the most Christmassy thing I've made so far, and it took about fifteen lines.

## Things that tripped me up

**The colour fix was backwards, at first.** When Claude wrote the rainbow extra, the first version set `ORDER = (1, 0, 2, 3)`. That's the module's *default*, so it wouldn't have changed anything at all. It caught this itself by working through what the `neopixel` module actually does with your numbers, before anything went near the Pico, and fixed it. That's the same lesson as Day 2's variable clash: AI-written code needs checking like anyone's, and that includes it checking its own work.

**One VBUS pin, two LEDs.** The guide says the Pico has only one VBUS pin and that we'll need two, then says to wire LED 2 the same way as LED 1. Read too literally, that's a puzzle. The answer is the rail: VBUS feeds the red rail once, and both LEDs take their 5 V from the rail. The lesson's LED 2 step says so in plain words, which saved me a few minutes of confused staring.

## What's next

The guide doesn't say what to keep for Day 7, only that tomorrow "we jump back to a control component" to use with "our blinky bits". So the LEDs stay in until it says otherwise. Tomorrow's the Star Wars calendar, then Day 7 is a slide potentiometer, and a slider plus two colour LEDs sounds a lot like a dimmer switch to me.

Everything's in [abuxton/pihut-advent](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day06) if you're playing along. Put the kettle on, find the longest leg, and I'll see you in two days.

## References

- [The Pi Hut: Day 6 – See the RGB](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-6-see-the-rgb)
- [abuxton/pihut-advent, Day 6](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day06)
- [Let it Glow, Day 5: Switches That Stay Put]({% post_url 2026-12-09-let-it-glow-pico-advent-day-5 %})
- [Let it Glow: Learning the Raspberry Pi Pico One Advent Box at a Time]({% post_url 2026-12-01-let-it-glow-pico-advent-day-1 %})
- [MicroPython docs: neopixel](https://docs.micropython.org/en/latest/library/neopixel.html)
- [Pico pinout](https://pico.pinout.xyz)

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
