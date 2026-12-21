---
layout: post
title: "Let it Glow, Day 11: Merry Membrane, and a Passcode for the Presents"
date: 2026-12-21 07:18:52 +0000
categories: [hardware, learning]
tags: [raspberry-pi-pico, micropython, advent, christmas, do-nothing-scripting, claude-code, electronics, raspberry-pi, pihut, advent2026, keypad]
---

The 21st of December, and box eleven. The penultimate box. [Day 10]({% post_url 2026-12-19-let-it-glow-pico-advent-day-10 %}) turned my desk into Kingston Falls: fifteen lights on a string, flashing away, and a stop button on the Pico so I could make them stop without reaching for the keyboard. Day 11 hands over the keyboard. A very small one.

## What's in box eleven

- A 1×4 membrane keypad: four keys on a flat, sticky-backed pad with a ribbon tail
- A 5-way extra-long header strip, to get that ribbon into the breadboard
- Five male-to-male jumper wires

It's the same sort of keypad that's on the front of every microwave, burglar alarm and cheap calculator. Four keys, numbered 1 to 4, and a peel-off back so you can stick it to something. I haven't decided what yet. The fridge, probably.

## The theory, with a brew

**It's four buttons on a sticker.** The ribbon has five wires. Pin 1 is shared by every key, and pins 2 to 5 are one per key. Pressing a key squashes the membrane and joins pin 1 to that key's pin. Put 3.3 V on pin 1, and a pressed key puts 3.3 V on its GPIO. It's the [Day 3]({% post_url 2026-12-05-let-it-glow-pico-advent-day-3 %}) buttons again, four of them, flattened.

**Pull-downs.** A GPIO that isn't connected to anything floats, and reads whatever it likes. `Pin.PULL_DOWN` switches on a resistor inside the Pico that holds the pin at 0 until something pulls it up:

```python
key1 = Pin(11, Pin.IN, Pin.PULL_DOWN)   # 0 until pressed, then 1
```

Bigger keypads, the 3×4 ones with a star and a hash, have several row wires and several column wires, and you find a key by scanning one against the other. The guide promises that for another day. This one only has a single row, so it doesn't need it.

**The keys aren't in order.** This caught my eye in the guide's table. Keypad pin 2 is key 2, but pin 3 is key 1, pin 4 is key 4 and pin 5 is key 3. So key 1 ends up on GP11 and key 2 on GP10, and the same swap happens for 3 and 4. Somebody in the comments had a keypad that read 4, 3, 2, 1. After Day 10's strand turned out to want its colours in an order nobody had mentioned, I'm not trusting anything to be in the order it says on the box. So, like Day 10's colour-order finder, there's a key finder: press each key and it tells you which GPIO went up.

For once, mine matched the guide exactly: key 1 on GP11, key 2 on GP10, key 3 on GP13 and key 4 on GP12.

![A laptop screen showing the lesson running the key finder: the script listing at the top, then four lines of output, GP11, GP10, GP13 and GP12, each saying which key the guide calls it, 1 to 4 in order](/assets/img/posts/let-it-glow-day-11/key-finder-output.jpeg){: width="450" height="600" }
_The key finder, mid-lesson. Four presses, four GPIOs, and the guide's odd order confirmed: 11, 10, 13, 12._

## Building it

The slider comes out after three outings. The strand stays exactly where it was. The keypad's header strip goes into its socket, and the guide is clear that it won't go all the way in: "don't force it if there's a gap." Then it goes into the breadboard where the slider was, and the red block LED from [Day 2]({% post_url 2026-12-03-let-it-glow-pico-advent-day-2 %}) comes back for a cameo, top left.

```text
keypad pins, left to right

1  3.3V   ──► 3V3 OUT (pin 36)
2  key 2  ──► GP10    (pin 14)
3  key 1  ──► GP11    (pin 15)
4  key 4  ──► GP12    (pin 16)
5  key 3  ──► GP13    (pin 17)

block LED

GP6 (pin 9) ──► resistor ──► LED anode (+, text side)
                             LED cathode (–) ──► GND (pin 8)

strand: unchanged from Day 10 (striped to VBUS pin 40, DIN to GP2, GND to pin 3)
```

![Breadboard diagram of the Day 11 circuit: the strand's three wires plug in at the top right with an arrow labelled 'Striped wire!', the red block LED and its resistor sit top left, four coloured jumpers loop from the keypad's header to the Pico, and the keypad with keys 1 to 4 hangs off the bottom of the board](https://cdn.shopify.com/s/files/1/0176/3274/files/Day_11_complete_blog.jpg?v=1701982640){: width="600" height="792" }
_The keypad hangs off the bottom, the block LED is back top left, and the strand hasn't moved. Image: [The Pi Hut, Let it Glow Day 11: Merry Membrane](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-11-merry-membrane)._

Keypad pin 1 goes to 3V3 OUT, not VBUS. VBUS is 5 V, and the Pico's inputs want 3.3 V at most. With the strand's striped wire sitting on pin 40 right next to it, that's the one to check twice.

### A word about that connector

![The breadboard on a Linux-commands mouse mat with the LED strand looped around it. The keypad's clear ribbon runs over the Pico to a black header strip pushed into the breadboard, and the keypad itself, keys 1 to 4, lies flat on the mat in front. Box 11 sits behind](/assets/img/posts/let-it-glow-day-11/keypad-fitted-before-wiring.jpeg){: width="450" height="600" }
_The keypad fitted, before the jumpers went on. That black header strip, half in the keypad's socket and half in the breadboard, is the weak point. Box 11 looks on._

The keypad works. The key finder found all four keys. But I'll say it plainly: the connector is terrible. The header strip doesn't clip into anything. It sits half in the keypad's socket, "don't force it if there's a gap", and half in the breadboard, held by friction and hope. The ribbon is springy, so every press of a key tugs on it, and the whole thing works its way loose. Several times a key just stopped doing anything, and the fix every time was to push the header back in.

So my advice, if you're building along: check the connector each time you press a key, or at least each time a key seems dead. Before you blame your code, push the header home. Tape the ribbon to the desk so the pull goes into the tape and not the joint. And if a key works when you press it hard and not when you press it gently, that's the connector, not the membrane.

It's the first component in the calendar that I'd call a bodge rather than a part. For a fridge-door present vault, I'd want something that stays put.

### A new day, a new debug adventure

At one point keys 2 and 3 worked and 1 and 4 didn't. I restarted the step, and a different set worked. That's maddening, because a script that only reads some of the keys looks exactly like a bug in the script. So the scripts grew a `DEBUG` switch. With it on, every time any key goes up or down, the Pico prints all four:

```text
keys 1 2 3 4: 0 1 0 0
Key 2: white and blue
keys 1 2 3 4: 0 0 0 0
keys 1 2 3 4: 1 0 0 0
Key 1: aqua and green
```

Now there's no guessing. If I'm pressing a key and its number stays at 0, the Pico never saw it, and it's the connector. If it goes to 1 and nothing happens, it's the code. Keys 1 and 4 are on header pins 3 and 4, side by side in the middle of the strip, so a slightly tilted header can lose exactly that pair. With the header pushed home, the colour selector read all four keys cleanly: 0 to 1 and back, no flicker.

The other thing that "broke" a script turned out to be Claude. It had been running the colour selector for me in the background, and it was still running when I went back to the lesson. Only one program can talk to the Pico over USB at a time, so my lesson couldn't connect. It looked for all the world like the debug change had broken something. Stop one, start the other, and it was fine. Two debugging lessons for the price of one: check the hardware's actually connected, and check nothing else is already using it.

The block LED had its own go, too. Activity 3 flashes it while you hold a key, and the keys were getting through, because the debug lines said so, but the LED sat there dark. So Claude blinked GP6 on its own, no keypad involved, to split the problem in half. Dark. I turned the LED round. Still dark. In the end it was neither the code nor the polarity: the jumpers were a hole too far apart for the LED's legs, so one leg wasn't in the lane it was meant to be in. Lined up properly, it blinked first time. Seven days on from Day 7's backwards LED, and I'm still finding new ways to put one LED in a breadboard wrong.

![The finished Day 11 circuit: the white block LED and its resistor at the far left of the breadboard, a rainbow of jumpers looping from the keypad header to the Pico, the strand's wires at the right, and the keypad in the foreground. Behind, box 2, where the block LED came from, sits open on top of box 11](/assets/img/posts/let-it-glow-day-11/circuit-complete-with-block-led.jpeg){: width="450" height="600" }
_All wired up, with the block LED back at the far left. Box 2, where it came from, is open behind it, which feels about right._

## The code

Five activities from the guide:

| Script | What it does | New idea |
|---|---|---|
| `01_keypad_test.py` | Prints which key is pressed | `Pin.PULL_DOWN` |
| `02_colour_selector.py` | Keys pick colour pairs for the strand | function arguments |
| `03_push_to_flash.py` | Hold a key to flash the block LED | a `while` inside a `while` |
| `04_one_press_one_print.py` | One print per press, however long you hold it | a `state` variable |
| `05_secret_presents.py` | A four-key passcode unlocks a present list | lists, `append()`, `global` |

**A function that takes colours.** Activity 2 writes one function and uses it four ways. `blinky1(colour1, colour2)` paints the even LEDs one colour and the odd ones the other, and each key calls it with a different pair: aqua and green, white and blue, yellow and pink, and off and off. It's Day 10's odds and evens, with the colours as arguments instead of written in. The comments on the guide have a good catch here: a colour is one argument, so it needs its own brackets, `myfunction((255, 0, 0))`, not `myfunction(255, 0, 0)`. That's three arguments, and Python will tell you so.

**The problem with holding a key.** Activity 1 checks the keys every 0.3 seconds, and if you hold one down, it prints `Button 1` every 0.3 seconds, for as long as you hold it. Fine for a test. Useless for typing a passcode. The guide's fix is a variable that remembers whether a key is already down:

```python
if state == 0:
    if key1.value() == 1:
        print("Button 1")
        state = 1
    # ...and the same for keys 2 to 4
elif state == 1 and key1.value() == key2.value() == key3.value() == key4.value() == 0:
    state = 0
```

Once a key has been pressed, `state` is 1 and nothing else gets read until every key is back up. That last line is a chained comparison, which I didn't know Python could do: `a == b == c == 0` is only true when they're all 0. The guide's own verdict on the approach is "If it works, it works!", and it admits the short delay is "not a perfect solution" to switch bounce. Interrupts are the proper answer, and they're for another day.

**The secret present list.** Activity 5 puts it all together. Every keypress is added to a list called `userentry` and prints a `*`, like a cash machine. Once there are four, the list is compared with the passcode:

```python
presents = ["Train set", "Furby", "Boomerang", "YoYo"]
passcode = [1, 2, 3, 4]
...
if userentry == passcode:
    blockLED.value(1)
    myprint("ACCESS GRANTED")
```

Right code, the block LED lights and the list prints, one present at a time. Wrong code: `ACCESS DENIED`. A Furby is on the list, which dates the guide's author to somewhere near me. The function that adds a key also changes `state`, so it has to say `global state` first. Without it, Python quietly makes a new `state` that only exists inside the function, and the real one never changes. That one has bitten me in actual work, so it's nice to see it in a beginner's guide.

A passcode of 1, 2, 3, 4 on a four-key pad is about as secure as hiding the presents on top of the wardrobe. But it's the idea that counts.

**The stop button, still.** As promised on Day 10, everything here that loops forever stops on the Pico's BOOTSEL button as well as Ctrl+C. The `pause()` helper went into every script from the start this time, so the presents are always one button press from being locked away again.

I'll be honest: it's satisfying. Something's flashing, you reach over, press the little white button on the Pico itself, and it stops, lights off, tidy. No hunting for the terminal window. It's the Pico's own button, the one that's been sitting there since Day 1 doing nothing but firmware updates, finally pulling its weight. Strictly speaking it isn't an interrupt: `pause()` checks the button every 10 ms while it waits, which is polling. But from the desk it feels like one, and with a keypad that might fall out at any moment, it's nice to have one button I can trust.

### Extras

- **`00_key_finder.py`:** press each key, and it prints which GPIO went up and what the guide calls that key. It only reports a key the moment it goes down, not while it's held, which is activity 4's idea in a different shape.
- **`06_keypad_modes.py`:** a remote control for the strand. Key 1 is Day 10's candy cane, 2 is the twinkling fairy lights, 3 is a rainbow, and 4 is off. The trick is that each animation now draws one frame at a time, and the keys get checked between every frame, twenty times a second, so a press changes the pattern immediately instead of waiting for an animation to finish.
- **`07_present_vault.py`:** the secret present list, with lights. Each keypress lights three amber LEDs. The right code fills the strand green and switches on the block LED; a wrong one flashes red three times. Three wrong codes and the vault locks for ten seconds. It uses a small `next_key()` function that waits for a press and then for the release, so one press is always one key. The code is 3, 1, 4, 1, and you'll have to change it before the kids read this.
- **`08_reaction_game.py`:** whack-a-light. The strand is split into four sections, one per key. After a random wait, one lights up, and you press its key as fast as you can. `time.ticks_ms()` and `time.ticks_diff()` do the timing. Five rounds, then your average in milliseconds. Jump the gun and the round doesn't count.

## What's next

The guide says "Tomorrow is the last day :(", and that we should leave everything where it is and "get some rest ready for our final component". The README says it's a 16×2 LCD. A screen, at last: somewhere to show the present list that isn't my terminal.

The guide's recap ends with "Hopefully you'll remembrane all of that...get it?" I got it. I'm choosing to forgive it, because it's Christmas.

Everything's in [abuxton/pihut-advent](https://github.com/abuxton/pihut-advent/tree/main/day11) if you're playing along. Put the kettle on, change the passcode, and I'll see you for the last box.

## References

- [The Pi Hut: Day 11 – Merry Membrane](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-11-merry-membrane)
- [abuxton/pihut-advent, Day 11](https://github.com/abuxton/pihut-advent/tree/main/day11)
- [MicroPython docs: machine.Pin](https://docs.micropython.org/en/latest/library/machine.Pin.html)
- [Let it Glow, Day 10: ULTRA Blinky, or Kingston Falls on My Desk]({% post_url 2026-12-19-let-it-glow-pico-advent-day-10 %})
- [Let it Glow, Day 3: Two Buttons and Debouncing the Hard Way]({% post_url 2026-12-05-let-it-glow-pico-advent-day-3 %})
- [Pico pinout](https://pico.pinout.xyz)

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
