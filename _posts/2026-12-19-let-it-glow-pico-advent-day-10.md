---
layout: post
title: "Let it Glow, Day 10: ULTRA Blinky, or Kingston Falls on My Desk"
date: 2026-12-19 10:31:42 +0000
categories: [hardware, learning]
tags: [raspberry-pi-pico, micropython, advent, christmas, do-nothing-scripting, claude-code, electronics, raspberry-pi, pihut, advent2026, neopixel]
---

The 19th of December, and box ten. [Day 9]({% post_url 2026-12-17-let-it-glow-pico-advent-day-9 %}) was the quiet one: a sensor, some numbers, and me breathing on it to see what happened. Day 10 is not quiet. The guide's own title for it is "ULTRA Blinky", and it means it.

I've started to notice what my desk looks like. There's a Pico on a breadboard, jumper wires looping in every direction, a ring of LEDs, a sensor, a slider, and now a string of fifteen more lights. It's starting to look like something out of *Gremlins*: the Peltzers' house at Christmas, wires and flashing lights everywhere, and the faint feeling that something in there is up to no good. Yesterday I was breathing on a sensor to make the humidity jump, which, now I think about it, is about as close as I'd like to get to breaking rule number one. Don't get it wet. Don't put it in bright light. And whatever you do, don't run `05_flashing_odds_evens.py` after midnight.

## What's in box ten

- A strand of 15 addressable RGB LEDs, each in a little white blob, on soft wire
- Three wires on the end of it, with jumper pins: 5V, data in and GND

There's no data-out wire, so nothing chains on after it. It's the most Christmassy thing in the calendar so far. It looks like it belongs on a tree, and the guide suggests exactly that, or stuffing it in a jam jar.

## The theory, with a brew

**Same LEDs, new shape.** The strand works exactly like the Day 8 ring. Same `NeoPixel` module, same one data wire, same idea of each LED keeping its colour and passing the rest along. The only differences are the number, 15 instead of 12, and that you can bend it round things.

**So, re-use the code.** That's the real lesson of the day. Day 8's bouncing light runs on the strand if you change the pin and every `12` to `15`. Except I'd typed `12` all over the place. The guide's answer is to put the things that change at the top, once:

```python
GPIOnumber = 2
LEDcount = 15
mycolour = (50, 0, 0)

strand = NeoPixel(Pin(GPIOnumber), LEDcount)
for i in range(LEDcount):
    ...
```

Now the same code runs on the ring by changing two numbers. It's a small habit, but it's the difference between a script you wrote once and one you can use again.

**Colour order, again.** The Pi Hut warns that some of the strands in the calendar want their colours in a different order, and that "our supplier is now on the naughty list". Mine is on it. There's more on that below, because it wasn't the problem the guide was expecting.

## Building it

The guide starts fresh today. Everything comes off the board: the ring, the Day 9 sensor, and every wire, including the rail wires that have been there since Day 6. Only the Pico stays. Then the strand goes in, and the slider comes back for its third outing.

```text
strand: striped wire on the left, a gap, then the other two

striped  5V   ──► VBUS (pin 40)
middle   DIN  ──► GP2  (pin 4)
right    GND  ──► GND  (pin 3)

slider (same place as Day 7)

single front leg ──► GND       (pin 28)
top-left leg     ──► 3V3 OUT   (pin 36)
top-right leg    ──► GP28/ADC2 (pin 34)
```

The important bit is the striped wire. One of the three has dashes along it, and that's 5V. The guide puts it in capitals: get it wrong and you'll cause problems. After Day 7's LED, which spent an afternoon in my breadboard the wrong way round, I'm checking it three times.

![Breadboard diagram of the Day 10 circuit: the strand's three wires plug in at the top right, with an arrow labelled 'Striped wire!' pointing at the left-hand one, and jumpers run to VBUS, GP2 and GND on the Pico. The slide potentiometer stands upright on the left](https://cdn.shopify.com/s/files/1/0176/3274/files/Day_10_complete.jpg?v=1701876302){: width="600" height="737" }
_The strand plugs in at the top right, striped wire on the left, and the slider is back where Day 7 left it. Image: [The Pi Hut, Let it Glow Day 10: ULTRA Blinky](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-10-ultra-blinky)._

The first activity is a test: all fifteen red for ten seconds. Red means carry on. Anything else means your strand is one of the naughty-list ones.

## Red, green… blue?

Each LED takes three numbers, one each for red, green and blue, but they don't all agree on which order they arrive in. MicroPython's `neopixel` module assumes green first, then red, then blue, because that's the most common type, and it's what the Day 8 ring wanted. The Day 6 LEDs wanted red first, and the fix was one line, `ORDER = (0, 1, 2, 3)`, which sends the numbers exactly as you give them.

The guide says that if the colours are wrong, do what you did on Day 6. So I did. I uncommented the line, ran the test, and asked for red. I got blue.

Blue was actually a useful answer. With `ORDER = (0, 1, 2, 3)`, red is the first number on the wire, so blue meant my strand reads the first number as *blue*. It's not the swap the guide was warning about. It's a third order that neither the default nor the Day 6 fix gets right.

To pin it down, Claude wrote a small script, `00_colour_order.py`, that sends the numbers raw and lights the first three LEDs with one number each. Mine came out blue, green, red: a BGR strand. `ORDER` is a list of where red, green and blue each go on the wire, counting from 0, so red goes third, green second and blue first:

```python
strand.ORDER = (2, 1, 0, 3)   # BGR: red to position 2, green 1, blue 0
```

![A laptop screen photographed mid-debug: at the top, Claude Code showing the colour-order script and my answer, blue, green, red, then asking whether ORDER = (2, 1, 0, 3) gives red, green, blue; below, the lesson running the strand test with the Day 6 ORDER line, and the strand's red, green and blue LEDs reflected in the screen](/assets/img/posts/let-it-glow-day-10/colour-order-debug-screen.jpeg){: width="450" height="600" }
_Mid-debug. Claude Code above, asking if the new order works; the lesson below, still running the Day 6 fix; and the strand reflected in the screen, already showing the answer._

One more run, and the strand showed red, green, blue, red, green, blue, all the way along.

![The 15-LED strand coiled loosely on a white desk, its LEDs lit red, green and blue in turn, with its wires running back to a breadboard on a mouse mat printed with Linux commands](/assets/img/posts/let-it-glow-day-10/strand-colour-order-check.jpeg){: width="450" height="600" }
_Red, green, blue, repeating from the breadboard end: the colour order, sorted. The mouse mat is a cheat sheet of Linux commands, which seems about right._

Every Day 10 script now has that line, with a note to run `00_colour_order.py` if yours is different. If you've got one of these calendars and your red comes out blue, that's your line.

Three days of RGB LEDs, three different colour orders. Somewhere in Kingston Falls, a supplier is laughing.

## The code

Six activities from the guide, and three extras:

| Script | What it does | New idea |
|---|---|---|
| `01_strand_test.py` | All 15 red for 10 seconds | 15 LEDs |
| `02_bounce_variables.py` | Day 8's bounce, re-used | variables for pin, count, colour |
| `03_pulse.py` | A bright pulse runs down a dim red strand | `range(start, stop, step)` |
| `04_odds_evens.py` | Evens red, odds green | modulo, `%` |
| `05_flashing_odds_evens.py` | Swap them twice a second | the same, in a loop |
| `06_strand_slider.py` | The slider sets how many LEDs light | turning a reading into a count |

**`range()` with three numbers.** So far `range(255)` has counted from 0 upwards. Give it a start, a stop and a step, and it can count however you like. `range(255, 10, -1)` starts at 255 and counts down to 11. Use that as the red value and each LED fades from bright to dim in turn, so a bright pulse runs down a dim red strand. Set it to `(i, i, i)` and the pulse is white.

**Modulo.** The guide says it "sounds like a bad 90's rock band", and it isn't wrong. `%` gives you the remainder after dividing: `12 % 5` is 2. Any even number `% 2` is 0, so:

```python
for led in range(LEDcount):
    if led % 2 == 0:
        strand[led] = red      # even
    else:
        strand[led] = green    # odd
```

Red, green, red, green. Proper old-school fairy lights, the sort that were on every tree in the 80s. Put it in a loop that swaps the colours every half second and you have the sort that flashed, too. The guide uses full brightness for these. I've turned them down to 50, because fifteen LEDs at 255, flashing, is a lot.

**The slider, as a number of LEDs.** The slider reads 0 to 65535. Divide by 65535 / 15, which is 4369, round it, and you get 0 to 15: how many LEDs to light. One loop turns those on, and `range(reading, LEDcount, 1)` turns the rest off. Slide up and the light fills the strand. Switch on the guide's random version and it twinkles in every colour as you go.

**A stop button.** Most of these loop forever, and until today the only way out was Ctrl+C in the terminal. Once the strand was flashing away on the desk, I wanted to stop it from the desk. The Pico H has exactly one button of its own, BOOTSEL, and back on [Day 1]({% post_url 2026-12-01-let-it-glow-pico-advent-day-1 %}) we found MicroPython can read it with `rp2.bootsel_button()`. So every looping script now waits with this instead of `time.sleep()`:

```python
def pause(ms):
    # Wait, checking BOOTSEL every 10 ms. A press stops the script just like Ctrl+C.
    for _ in range(max(ms // 10, 1)):
        if rp2.bootsel_button():
            raise KeyboardInterrupt
        time.sleep_ms(min(ms, 10))
```

Raising `KeyboardInterrupt` is the trick: it's the same thing Ctrl+C does, so the clean-up each script already has, turning the strand off, runs either way. It checks *while* waiting rather than between steps, so even the half-second flashes stop the moment you press. The only catch is not to hold BOOTSEL while plugging the Pico in, because that's what it's really for: starting the Pico in firmware mode.

### Extras

- **`07_candy_cane.py`:** modulo with a moving offset. `(led + step) % 4` gives two red, two white, and adding one to `step` every frame marches the stripes along the strand, like a barber's pole for Christmas.

  {% include embed/video.html src='/assets/img/posts/let-it-glow-day-10/candy-cane-chase.mp4' poster='/assets/img/posts/let-it-glow-day-10/candy-cane-chase-poster.jpg' title='The candy-cane chase: red and white stripes marching along the strand. Warning: moving lights.' %}

- **`08_twinkle.py`:** gentle fairy lights. Each LED has its own brightness in a list, they all fade slowly, and now and then a random one sparkles back up in warm white. It's the one to leave on.
- **`09_slider_smooth.py`:** the guide's slider rarely gets to exactly 0 or 15, and it twitches between two numbers. This one uses Day 7's averaging and dead zones, and fades from green to amber to red as you slide up, like the Day 8 gauge.

## What's next

The guide says to leave the circuit as it is, and that tomorrow's box is "another control component". The README says it's a membrane keypad. Buttons, a slider, a keypad and fifteen lights on a string: the Peltzers would be proud.

Everything's in [abuxton/pihut-advent](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day10) if you're playing along. Put the kettle on, keep the strand dry, and I'll see you in two days.

## References

- [The Pi Hut: Day 10 – ULTRA Blinky](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-10-ultra-blinky)
- [abuxton/pihut-advent, Day 10](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day10)
- [MicroPython docs: neopixel](https://docs.micropython.org/en/latest/library/neopixel.html)
- [Let it Glow, Day 9: Ice Cold Coding, and a Library That Moved On]({% post_url 2026-12-17-let-it-glow-pico-advent-day-9 %})
- [Let it Glow, Day 8: Twelve LEDs, One Wire]({% post_url 2026-12-15-let-it-glow-pico-advent-day-8 %})
- [Pico pinout](https://pico.pinout.xyz)

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
