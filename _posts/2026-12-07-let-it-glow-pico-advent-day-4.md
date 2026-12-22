---
layout: post
title: "Let it Glow, Day 4: Five LEDs, One List and a Resistor With a Dot"
date: 2026-12-07 10:19:45 +0000
categories: [hardware, learning]
tags: [raspberry-pi-pico, micropython, advent, christmas, do-nothing-scripting, claude-code, electronics, raspberry-pi, pihut, advent2026]
---

The 7th of December, box four, and the Star Wars calendar has had its turn again. At the end of [Day 3]({% post_url 2026-12-05-let-it-glow-pico-advent-day-3 %}) I said the LED was about to get four friends, plus a network resistor I'd have to look up. Well, the friends turned up, the original LED got sent back to its box, and I've looked the resistor up. It has a dot on it, and the dot matters.

## What's in box four

- One 5-segment bar graph display
- One network resistor
- Six male-to-male jumper wires

The bar graph is a little black block with five rectangular windows. The network resistor looks like someone has ironed a comb flat. Neither is very festive on its own, but five LEDs in a row is starting to look like a light show.

## The theory, with a brew

**A bar graph is five LEDs in a box.** Each segment is its own LED, with its own anode and cathode, so there are ten legs for five lights. One corner of the display has a flat edge. That's the cathode (−) side, the same job the text on Day 2's blocky LED did. Get it upside down and nothing lights, which I now know doesn't mean you've broken it, it means you've got it upside down.

**A network resistor is five resistors in a row.** Every LED still needs its own current-limiting resistor, exactly like Day 2. Five loose resistors means ten more legs to wrangle, so a network resistor packs five into one strip. One end of every resistor inside is joined to a single *common* pin, marked by a dot next to the letter A. That pin goes to ground. Each of the others goes to one segment's cathode.

The value is printed on the body as a code. The first two digits are the number and the third is how many zeros to add, so `331` would be 33 with one zero: 330 Ω. The guide doesn't say what value is in the box, so the lesson tells you to read it off yours, which is more useful anyway.


**Why not one resistor for the lot?** This was the bit I'd never thought about. If all five LEDs shared one resistor on the ground wire, they'd share its current too. Light one segment and it's bright. Light five and each gets a fifth of the current, so the whole bar dims as it fills up. A bar graph that gets darker the fuller it is would be a strange sort of bar graph. With one resistor per LED, every segment gets the same current however many are on.

## Building it

Out come Day 2's LED and its 100 Ω resistor, back into box two. The Day 3 buttons stay where they are, still on GP2 and GP3.

```text
GP13 (pin 17) ──► segment 1
GP12 (pin 16) ──► segment 2
GP11 (pin 15) ──► segment 3
GP10 (pin 14) ──► segment 4
GP9  (pin 12) ──► segment 5      (skip pin 13: it's GND)

bar graph cathodes ──► network resistor ──► dot pin ──► GND (pin 18)
```

![Breadboard diagram of the Day 4 circuit: the five-segment bar graph and network resistor wired to GP13 to GP9 and GND, with the Day 3 buttons alongside](https://cdn.shopify.com/s/files/1/0176/3274/files/Day_4_Circuit_-_complete_with_parts.jpg?v=1701355522){: width="600" height="343" }
_Day 4 complete: the bar graph, the network resistor and six jumpers. Image: [The Pi Hut, Let it Glow Day 4: Brilliant Bar Graphs](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-4-brilliant-bar-graphs)._

The bar graph straddles the centre gap with the flat corner at the bottom. The network resistor goes below it, each pin sharing a lane with a cathode leg, except the dot pin, which hangs off the end in a lane of its own. Then it's six jumpers, which happens to be exactly what's in the box.

The one to watch is the jump from GP10 to GP9. The GPIO pins run in order down the board until there's a ground pin in the way at physical pin 13, so GP9 is pin 12, not 13. I'd have got that wrong without the [pinout](https://pico.pinout.xyz).

More wires means more chances for one of them to be loose, so the lesson has a new step before any programs run:

```text
━━ Step 14: Wiggle test: all five on [command]
   Lights every segment for 5 seconds, then turns them off. While they're lit,
   gently wiggle each jumper. A segment that flickers or stays dark has a loose
   leg or a wire in the wrong lane.
```

It's the electronics version of checking your Christmas tree lights before they go on the tree, rather than after.


## The code

Five activities from the guide:

| Script | What it does | New idea |
|---|---|---|
| `01_segment_test.py` | Light each segment in turn | five outputs, written out by hand |
| `02_lists.py` | The same, with a list | lists, `for led in segments` |
| `03_scanner.py` | A light sweeps back and forth | `reversed()` |
| `04_random.py` | Random twinkle | indexes start at 0, `random.randint` |
| `05_button_bar.py` | Buttons fill and empty the bar | nested `if`/`else`, `pass` |

Activity 1 is Day 2's flash-it-longhand trick again. Five `Pin` lines, five on lines, five off lines. By the end you're begging for something better, and Activity 2 gives you a list:

```python
segments = [Pin(13, Pin.OUT), Pin(12, Pin.OUT), Pin(11, Pin.OUT),
            Pin(10, Pin.OUT), Pin(9, Pin.OUT)]

for led in segments:          # led is each item of the list in turn
    led.value(1)
    time.sleep(1)
```

Fifteen lines turn into five, and it would still be five if there were fifty LEDs. That's the whole case for lists, really.

Activity 3 adds `reversed(segments)` and the light sweeps one way and back. Anybody of a certain age will be humming a theme tune and thinking about a talking car. I'm saying nothing.

**Indexes start at 0.** Activity 4 lights a random segment with `segments[r]`, where `r` is a position in the list. The first item is `segments[0]` and the fifth is `segments[4]`, so it's `random.randint(0, 4)`, not `(1, 5)`. Ask for `segments[5]` and Python gives you an `IndexError`, which is Python's polite way of saying there isn't a sixth one, love.

Activity 5 brings the buttons back. Red lights the next segment and green turns the last one off. A variable holds the index of the last lit segment, starting at −1 for "none", and an `if` inside an `if` stops it running off either end of the list. It also introduces `pass`, which means "do nothing". Python needs at least one line in every block, even when the honest answer is nothing.

## The extras

**A binary counter.** Five LEDs, each on or off, are five bits, which is enough to count from 0 to 31. GP9 is worth 1, GP10 2, GP11 4, GP12 8 and GP13 16. Add up the lit ones and you've got the number. The terminal prints each one in binary alongside, so you can check your sums:

```text
13 = 01101
14 = 01110
15 = 01111
16 = 10000
```

Watching 15 tip over into 16, every light going out at once and one coming on at the far end, explains binary better than any number of diagrams did at school.

**A debounced level meter.** Activity 5, tidied up with what I learned on Day 3. It reads the buttons every 20 ms and only acts on a rising edge, so one press is one step however long you hold it. A function, `show_level()`, can draw any level from 0 to 5, and `min()` and `max()` keep it in range, so the nested `if`s and the `pass` aren't needed any more. Press both buttons at once and it clears. It's nice when something from two days ago turns out to be useful.

## Things that tripped me up

**Half a guide, again.** As on Day 3, when Claude read The Pi Hut's page to build the lesson, the fetch was cut off partway down. The box contents and the wiring came through word for word, and the code activities came from a summary. It said so again, and so does the Day 4 README. Twice is a pattern, so I'm treating "check it against the guide" as standard practice now, not a footnote.

**The missing resistor value.** The part of the guide Claude could read didn't give the network resistor's value. So instead of a confident number that might be wrong, the lesson teaches you to read the code off the part. I'll take that trade.

## What's next

The recap ends with the usual capitals: *leave the circuit in place*. Tomorrow's the Star Wars calendar. Then Day 5 is a five-way DIP switch, which my brain insists is pronounced "dip" as in crisps. Five switches and five LEDs: I suspect I can see where this is going.

Everything's in [abuxton/pihut-advent](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day04) if you're playing along. Put the kettle on, mind the flat corner, and I'll see you in two days.

## References

- [The Pi Hut: Day 4 – Brilliant Bar Graphs](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-4-brilliant-bar-graphs)
- [abuxton/pihut-advent, Day 4](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day04)
- [Let it Glow, Day 3: Two Buttons and Debouncing the Hard Way]({% post_url 2026-12-05-let-it-glow-pico-advent-day-3 %})
- [Let it Glow: Learning the Raspberry Pi Pico One Advent Box at a Time]({% post_url 2026-12-01-let-it-glow-pico-advent-day-1 %})
- [Pico pinout](https://pico.pinout.xyz)
- [MicroPython docs: machine.Pin](https://docs.micropython.org/en/latest/library/machine.Pin.html)

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
