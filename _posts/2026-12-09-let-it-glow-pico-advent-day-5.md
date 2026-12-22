---
layout: post
title: "Let it Glow, Day 5: Switches That Stay Put"
date: 2026-12-09 08:51:47 +0000
categories: [hardware, learning]
tags: [raspberry-pi-pico, micropython, advent, christmas, do-nothing-scripting, claude-code, electronics, raspberry-pi, pihut, advent2026]
---

The 9th of December, box five. At the end of [Day 4]({% post_url 2026-12-07-let-it-glow-pico-advent-day-4 %}) I said a five-way DIP switch next to five LEDs made it fairly obvious where this was going. I was right, which doesn't happen often enough round here for me to let it pass without a mention. Five switches, five segments, and each switch gets a light of its own.

## What's in box five

- One 5-way DIP switch
- Five male-to-male jumper wires

The smallest box yet: a tiny block with five levers on it. My brain still says "dip" as in crisps. It's actually DIP, *Dual In-line Package*, the same two-rows-of-legs shape as a lot of chips. It's the sort of thing you'd find inside a router or a burglar alarm, setting options nobody's touched since 2009.

## The theory, with a brew

**Momentary or latching.** The Day 3 buttons were *momentary*: they only connect while you hold them down, and they spring back the moment you let go. A DIP switch is *latching*: flick a lever and it stays there until you flick it back. So for the first time, the Pico can walk away, come back later, and find the input exactly as you left it. Buttons are for "do something now". Switches are for "this is how I want things set up".

**It's wired like the buttons.** Five little switches in one block, ten legs, five along each side. Each lever has one leg on each side, and switching it ON joins those two legs. So it straddles the centre gap, just like the buttons did, and each lever bridges its own pair of lanes, but only when it's on.

**And it's read like the buttons.** Top legs go to the 3.3 V rail, bottom legs go to GPIO pins, and the code uses the same pull-downs as Day 3:

```python
dip1 = Pin(6, Pin.IN, Pin.PULL_DOWN)
```

OFF reads `0` and ON reads `1`. Nothing goes to ground, because the Pico's internal pull-down sorts that out. Three days on, the floating-pin explanation still holds, which is reassuring. It means I actually understood it.

## Building it

The Day 3 buttons come out and go back in their box, but the jumper from 3V3 OUT to the red rail stays. The Day 4 bar graph stays exactly where it is. The DIP switch goes in the rightmost holes, across the gap:

```text
red 3.3 V rail ──► top leg of each switch

switch 1 ──► GP6 (pin 9)
switch 2 ──► GP5 (pin 7)       (skip pin 8: it's GND)
switch 3 ──► GP4 (pin 6)
switch 4 ──► GP3 (pin 5)
switch 5 ──► GP2 (pin 4)
```

![Breadboard diagram of the Day 5 circuit: the DIP switch wired to the 3.3 V rail and to GP6 to GP2, next to the Day 4 bar graph](https://cdn.shopify.com/s/files/1/0176/3274/files/day_5_circuit_complete.jpg?v=1701433248){: width="600" height="343" }
_Day 5 complete: the DIP switch, ten jumpers and the Day 4 bar graph. Image: [The Pi Hut, Let it Glow Day 5: Switch the DIP](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-5-switch-the-dip)._

Two things to watch. First, there's a ground pin in the way again, at pin 8, so GP5 is pin 7. That's two days running the Pico has hidden a ground pin in the middle of a row I'm wiring, and I'm starting to take it personally. Second, it's ten jumpers: five to the Pico and five to the rail. The box only gives you five, so hang on to the ones you take off the buttons.

The guide's tip for moving the levers is a cocktail stick or a wooden skewer, holding the switch body with your other hand. Not a screwdriver, not a fingernail, and definitely not the tip of a jumper wire while the board's powered. December is a good month for this, because there's always a cocktail stick in the kitchen with a bit of cheese still on it.

As on Day 3, the lesson reads the inputs once before any program runs:

```text
━━ Step 14: Test the switches before writing a program [command]
   Set switches 1 and 3 ON and the others OFF, then press [r]. This reads all
   five once. Expect 1, 0, 1, 0, 0.
```

If the answer's wrong, it's the wiring, and you've found out before blaming the code.

And the build went really well. Mostly. One small wiring slip, which I'll come to, but the switch went in, the levers flicked, and the bar graph did as it was told.

## The code

Six activities from the guide:

| Script | What it does | New idea |
|---|---|---|
| `01_dip_on.py` | Report which switches are ON | five inputs |
| `02_on_off.py` | Report ON or OFF for each | `else` |
| `03_dip_leds.py` | Each switch lights its own segment | inputs driving outputs |
| `04_functions.py` | Switches pick a sweep pattern | `def`, `elif` |
| `05_and.py` | Two switches needed | `and` |
| `06_or.py` | Either switch will do | `or` |

The first two check the switches every five seconds, which feels like forever until you realise it's there so you have time to flick a lever between reports. The second adds `else`, so every switch gets a report, ON or OFF.

Activity 3 is where the bar graph joins in: switch 1 lights segment 1, and so on. It's also twenty lines of nearly the same `if`/`else`, five times over, and the guide is honest about it. It says there are more efficient ways and that it's keeping it simple on purpose. I appreciated that. More tutorials should admit they're showing you the long way round.

**Functions.** Activity 4 introduces `def`:

```python
def program1():
    for led in segments:
        led.value(1)
        time.sleep(0.1)
        led.value(0)
```

That's a named block that doesn't run until you call it with `program1()`. Switch 1 runs a sweep one way, switch 2 runs it back. They're joined with `elif`, short for "else if", which is only checked when the `if` above it was false. So with both on, switch 1 wins. The Day 4 scanner is back, but now you choose it with a switch instead of editing the code.

**And and or.** Activity 5 needs two switches at once. With `and`, switches 1 *and* 2 both have to be on. With `or`, either one will do. It's the same logic you use every day ("if it's raining and I'm walking, take a coat"), just written so a computer can follow it.

## The extras

**Activity 3, the short way.** Since the guide hinted at it, the first extra does Activity 3's job in a handful of lines:

```python
dips = [Pin(p, Pin.IN, Pin.PULL_DOWN) for p in (6, 5, 4, 3, 2)]
segments = [Pin(p, Pin.OUT) for p in (13, 12, 11, 10, 9)]

while True:
    for dip, led in zip(dips, segments):
        led.value(dip.value())
    time.sleep_ms(50)
```

The first two lines are list comprehensions, building all five pins at once. `zip()` pairs each switch with its segment, like doing up a zip. The switch's `0` or `1` goes straight into the LED, so there's no `if` anywhere. Twenty lines of `if`s down to two, and it does the same thing. I'd never have written it this way on day one, but after four days of typing the same line five times I can see why you'd want to.

**The switches as a number.** Day 4's binary counter showed the Pico counting in binary on the LEDs. This one goes the other way: you set five bits with the switches and the Pico does the sum. Switch 1 is worth 16, then 8, 4, 2 and 1:

```text
00000 =  0
10000 = 16
11001 = 25
You found the secret number!
```

Somewhere between 0 and 31 there's a secret number (it's `SECRET` in the file), and the bar graph has a little celebration when you find it. It's a Christmas cracker puzzle for people who own a breadboard.

## Things that tripped me up

**I swapped switches 2 and 3.** Ten jumpers in a row, and I put two of them in each other's holes. GP5 and GP4 are next to each other on the Pico, pins 7 and 6, and switches 2 and 3 are next to each other on the breadboard, so it's an easy one to cross. The code was fine. It was just reading switch 3 when I'd flicked switch 2, and the other way round. So flick switch 2 and segment 3 lit up, which is a very confusing thing to see before your first brew.

The fix was two wires: swap them back, then replay the steps. It was a proper bit of debugging, too. When the wrong thing lights up, the first question is "is it the code or the wiring?", and with a guide's code and a fresh build, the smart money's on the wiring. It's also exactly what the lesson's `--from` option is for: fix the circuit, then pick up where you left off instead of starting again from the top.

**Nothing went missing this time.** On Days 3 and 4, when Claude fetched The Pi Hut's guide to build the lesson, the page was cut off partway and the code activities came from a summary. This time it read the rest of the page in a second pass and got all of it. So Day 5's activities follow the guide's own code, not a summary of it, and the README no longer carries the "check it against the guide" warning in quite such a loud voice.

**The jumper count.** Ten wires, five in the box. Not a crisis, just a reminder to keep the spares from earlier days in a pot rather than in the bin.

## What's next

For once the recap doesn't tell me what to keep. The guide just says to leave the circuit as it is and it'll say what to keep in the morning. Tomorrow's the Star Wars calendar, then Day 6 is a pair of addressable RGB LEDs, and the guide calls it a "blinky day". After a week of single-colour red, I'm ready for some colour.

Everything's in [abuxton/pihut-advent](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day05) if you're playing along. Put the kettle on, find a cocktail stick, and I'll see you in two days.

## References

- [The Pi Hut: Day 5 – Switch the DIP](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-5-switch-the-dip)
- [abuxton/pihut-advent, Day 5](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day05)
- [Let it Glow, Day 4: Five LEDs, One List and a Resistor With a Dot]({% post_url 2026-12-07-let-it-glow-pico-advent-day-4 %})
- [Let it Glow, Day 3: Two Buttons and Debouncing the Hard Way]({% post_url 2026-12-05-let-it-glow-pico-advent-day-3 %})
- [Pico pinout](https://pico.pinout.xyz)
- [Python docs: zip()](https://docs.python.org/3/library/functions.html#zip)

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
