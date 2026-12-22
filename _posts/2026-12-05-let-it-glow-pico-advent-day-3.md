---
layout: post
title: "Let it Glow, Day 3: Two Buttons and Debouncing the Hard Way"
date: 2026-12-05 08:19:16 +0000
categories: [hardware, learning]
tags: [raspberry-pi-pico, micropython, advent, christmas, do-nothing-scripting, claude-code, electronics, raspberry-pi, pihut, advent2026]
---

The 5th of December, and box three. The Star Wars calendar had its turn yesterday, so the LED from [Day 2]({% post_url 2026-12-03-let-it-glow-pico-advent-day-2 %}) has had a day off. It's been sat on the breadboard exactly where I left it, because the lesson told me in capitals to leave it there. For once I did as I was told.

Until now the Pico has done all the talking. Today it starts to listen. Box three is buttons, which means *inputs*, and it also means I finally learn what "debouncing" means, the hard way, as promised.

## What's in box three

- One red 12 mm square tactile button
- One green 12 mm square tactile button
- Caps for both, in matching colours
- Five male-to-male jumper wires

Red and green. Somebody at The Pi Hut knew exactly what month this was going in.

## The theory, with a brew

Five explain steps again before any wiring. I didn't even try to skip them this time, which is either growth or the coffee.

**Inputs aren't outputs.** On Day 2, GP14 was an *output*: the Pico set the voltage and the LED did what it was told. Today GP2 and GP3 are *inputs*: the Pico reads the voltage that's already on the pin. About 3.3 V reads as `1` and about 0 V reads as `0`. That's the whole idea of an input.

**Tactile buttons are cleverer than they look.** Four legs, in two pairs. Each pair is always joined inside the button, and pressing it joins the two pairs together. So the button has to straddle the centre gap of the breadboard, which keeps the pairs apart until you press. Put it in sideways and it behaves as if it's permanently pressed, which is the electronics version of someone leaning on the doorbell.

**Floating pins are the bit I didn't know.** An input that isn't connected to anything doesn't sit politely at `0`. It "floats", picks up stray electrical noise and reads `0` or `1` more or less at random. The fix is a resistor that gently pulls the pin one way. The Pico has one inside every pin, so you don't need to add any:

```python
redbutton = Pin(2, Pin.IN, Pin.PULL_DOWN)
```

`PULL_DOWN` holds the pin at 0 V until the button connects it to the 3.3 V rail. The pull-down is deliberately weak, so the button wins easily. Released reads `0` and pressed reads `1`. It sounds like a detail, but it's the difference between a button and a random number generator.

**Mind which power pin you use.** The buttons take their 3.3 V from a rail fed by *3V3 OUT*, physical pin 36. Just down the board, pins 39 (VSYS) and 40 (VBUS) can carry up to 5 V, which is more than a Pico input wants to see. The lesson calls this out before you pick up a jumper wire, and I'm glad it did, because "36 or 39" is just the sort of thing I'd get wrong.

## Building it

Day 2's LED circuit stays where it is. On top of that:

```text
3V3 OUT (pin 36) ──► red (+) rail
red (+) rail ──► green button ──► GP3 (pin 5)
red (+) rail ──► red button   ──► GP2 (pin 4)
```

![Breadboard diagram of the Day 3 circuit: two buttons across the centre gap, wired to the 3.3 V rail and to GP2 and GP3, next to the Day 2 LED](https://cdn.shopify.com/s/files/1/0176/3274/files/let_it_glow_day_3_circuit_complete_1.jpg?v=1699639137){: width="600" height="343" }
_Day 3 complete: two buttons, the 3.3 V rail, and Day 2's LED still in place. Image: [The Pi Hut, Let it Glow Day 3: Incredible Inputs](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-3-incredible-inputs)._

Each button gets 3.3 V on its top-left leg, and the bottom-right leg goes to its GP pin. Those two legs are diagonally opposite, so they're on different pairs inside the button, and they only connect when you press it.

The lesson's new favourite step comes *before* any program runs. Hold a button down, press `r`, and it reads both pins once:

```text
━━ Step 13: Test the inputs before writing a program [command]
   Hold down the RED button, then press [r]. This reads both pins once.
   Expect GP2 = 1 and GP3 = 0.
```

If a pin reads `1` with nothing pressed, the button's in sideways or a wire's on the wrong leg. Ten seconds of checking saves twenty minutes of debugging a program that was never the problem.

## The code

Six activities from the guide, each adding one idea:

| Script | What it does | New idea |
|---|---|---|
| `01_red_button.py` | Print when red is pressed | `Pin.IN`, `Pin.PULL_DOWN`, `if`, `==` |
| `02_both_buttons.py` | Both buttons | two `if`s in one loop |
| `03_led_on_off.py` | Green turns the LED on, red turns it off | inputs driving an output |
| `04_toggle.py` | One button toggles the LED | `toggle()` |
| `05_counter.py` | Count up with green, down with red | variables |
| `06_blinky_counter.py` | The counter, plus a blink on each press | feedback |

The first one introduces the `if` statement and the double equals, which trips everybody up once. A single `=` stores a value and `==` asks whether two things are equal. Every loop also ends with `time.sleep(0.2)`, so one press isn't printed forty times.

## Debouncing, the hard way

Activity 4 is where it gets interesting:

```python
while True:
    if redbutton.value() == 1:
        redled.toggle()           # on becomes off, off becomes on
    time.sleep(0.2)
```

Tap the button and it works. *Hold* it and the LED flickers on and off like a pub fruit machine. The loop doesn't know you pressed the button once. It only knows that every 0.2 seconds the button is still down, so it toggles again, and again, and again.

The fix is to change the question. Instead of "is it pressed?", ask "has it *just* been pressed?". Remember last time's reading, and only act when it goes from `0` to `1`. That change is called a *rising edge*:

```python
now = redbutton.value()
if now == 1 and last == 0:    # the moment it goes down
    redled.toggle()
last = now
time.sleep_ms(20)
```

Then there's actual *bounce*. When the metal contacts inside the button meet, they don't meet once. For a few milliseconds they chatter, `0-1-0-1-1`, and a fast enough loop counts every one as a press. Checking every 20 ms is slow enough to step over the chatter and fast enough that it still feels instant. That's debouncing. Day 2 said I'd learn it the hard way, and I'm calling a flickering LED the hard way. It beats a fire.

## The other extra: a reaction game

Two buttons and an LED make a game. Red player, green player. After a random wait of two to five seconds the LED lights, and the first to press wins. Press too early and the other player gets the point. A round looks something like this:

```text
Get ready...
Green wins in 287 ms
Score  Red 0  Green 1
```

It brings in the `random` module, `time.ticks_ms()` for timing in milliseconds, and a little function that returns whoever's pressing. That's a lot for day three of a twelve-day calendar, and it's the first thing I've built that the rest of the house might actually want a go on.

## Things that tripped me up

A shorter list this time. I'm choosing to call that progress.

**Half a guide.** When Claude went to read The Pi Hut's Day 3 page to build the lesson, the fetch cut off partway down. It got the box contents and the wiring word for word, but the code activities came from a summary. It said so, plainly, instead of carrying on as if nothing had happened. So the Day 3 README says it in black and white: the guide activities follow the guide's structure, and if anything behaves differently, check it against the guide. That's a good habit with any AI-written code, and frankly with any of mine.

**Holding the button.** See above. I held it, it flickered, and I learned something.

## What's next

The recap ends with the usual capitals: *leave the circuit in place*. Tomorrow's the Star Wars calendar again. Then Day 4 is a five-segment bar graph, so the LED is about to get four friends, plus a network resistor that I'll have to look up.

Everything's in [abuxton/pihut-advent](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day03) if you're playing along. Put the kettle on, put your buttons across the gap, and I'll see you in two days.

## References

- [The Pi Hut: Day 3 – Incredible Inputs](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-3-incredible-inputs)
- [abuxton/pihut-advent, Day 3](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day03)
- [Let it Glow, Day 2: One LED, One Resistor and a Folder I Shouldn't Have Moved]({% post_url 2026-12-03-let-it-glow-pico-advent-day-2 %})
- [Let it Glow: Learning the Raspberry Pi Pico One Advent Box at a Time]({% post_url 2026-12-01-let-it-glow-pico-advent-day-1 %})
- [Pico pinout](https://pico.pinout.xyz)
- [MicroPython docs: machine.Pin](https://docs.micropython.org/en/latest/library/machine.Pin.html)

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
