---
layout: post
title: "Let it Glow, Day 11: Merry Membrane, and a Passcode for the Presents"
date: 2026-12-21 07:18:52 +0000
categories: [hardware, learning]
tags: [raspberry-pi-pico, micropython, advent, christmas, do-nothing-scripting, claude-code, electronics, raspberry-pi, pihut, advent2026, keypad, mermaid]
mermaid: true
---

Right. Box eleven, the 21st of December, and the last box but one. [Day 10]({% post_url 2026-12-19-let-it-glow-pico-advent-day-10 %}) left my desk looking like Kingston Falls, fifteen lights flashing away on a string, plus a stop button on the Pico so I didn't have to go hunting for the keyboard. Day 11 gives me a keyboard anyway. A very small one.

## What's in box eleven

- A 1×4 membrane keypad: four keys on a flat, sticky-backed pad with a ribbon tail
- A 5-way extra-long header strip, to get that ribbon into the breadboard
- Five male-to-male jumper wires

It's the sort of keypad you get on the front of a microwave or a cheap burglar alarm. Four keys, 1 to 4, and a peel-off back so you can stick it to something.

## The theory, with a brew

**It's four buttons on a sticker.** The ribbon has five wires. Pin 1 is shared by all the keys, and pins 2 to 5 get one key each. Press a key, the membrane squashes, and pin 1 gets joined to that key's pin. Put 3.3 V on pin 1 and a pressed key puts 3.3 V on its GPIO. So it's the [Day 3]({% post_url 2026-12-05-let-it-glow-pico-advent-day-3 %}) buttons again, four of them, flattened.

**Pull-downs.** A GPIO that isn't connected to anything floats, and reads whatever it fancies. `Pin.PULL_DOWN` switches on a resistor inside the Pico that holds the pin at 0 until something pulls it up:

```python
key1 = Pin(11, Pin.IN, Pin.PULL_DOWN)   # 0 until pressed, then 1
```

The bigger keypads, the 3×4 ones with a star and a hash, have rows and columns and you have to scan one against the other to find the key. The guide saves that for another day. This one's only got one row, so it doesn't matter.

**The keys aren't in order.** Of course they aren't. Keypad pin 2 is key 2, fine, but pin 3 is key 1, pin 4 is key 4 and pin 5 is key 3. So key 1 lands on GP11 and key 2 on GP10, and 3 and 4 do the same swap. Someone in the guide's comments had one that read 4, 3, 2, 1. After Day 10's strand wanted its colours in an order nobody had mentioned, I'm not trusting anything in this calendar to be the way round it says it is. So, like Day 10's colour-order finder, there's a key finder: press each key and it tells you which GPIO went up.

For once, mine matched the guide exactly. Key 1 on GP11, key 2 on GP10, key 3 on GP13, key 4 on GP12. Small victories.

![A laptop screen showing the lesson running the key finder: the script listing at the top, then four lines of output, GP11, GP10, GP13 and GP12, each saying which key the guide calls it, 1 to 4 in order](/assets/img/posts/let-it-glow-day-11/key-finder-output.jpeg){: width="450" height="600" }
_The key finder, mid-lesson. Four presses, four GPIOs, and the guide's odd order confirmed: 11, 10, 13, 12._

## Building it

The slider comes out after three outings. The strand stays put. The keypad's header strip goes into its socket, and the guide warns you it won't go all the way in: "don't force it if there's a gap." Remember that line, it comes back. The other end goes into the breadboard where the slider was, and the red block LED from [Day 2]({% post_url 2026-12-03-let-it-glow-pico-advent-day-2 %}) comes back for a cameo, top left.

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

Keypad pin 1 goes to 3V3 OUT, not VBUS. VBUS is 5 V and the Pico's inputs want 3.3 V at most, and the strand's striped wire is sat on pin 40 right next door. Check that one twice.

### A word about that connector

![The breadboard on a Linux-commands mouse mat with the LED strand looped around it. The keypad's clear ribbon runs over the Pico to a black header strip pushed into the breadboard, and the keypad itself, keys 1 to 4, lies flat on the mat in front. Box 11 sits behind](/assets/img/posts/let-it-glow-day-11/keypad-fitted-before-wiring.jpeg){: width="450" height="600" }
_The keypad fitted, before the jumpers went on. That black header strip, half in the keypad's socket and half in the breadboard, is the weak point. Box 11 looks on._

The keypad works. The key finder found all four keys. But I'll be honest with you: it's a terrible component. It's a free-floating connector between the ribbon and the board. It doesn't clip into anything. It sits half in the keypad's socket ("don't force it if there's a gap", remember) and half in the breadboard, held in by friction and hope. The ribbon's springy, so every key press gives it a little tug, and it works itself loose. More than once a key just stopped doing anything, and every time the fix was to push the header back in.

So if you're building along, check the connector each time you press a key, or at least every time a key seems to have died. Push the header home before you go blaming your code. Tape the ribbon to the desk so the tape takes the pull, not the joint. And if a key works when you press it hard but not gently, it's the connector, not you.

First thing in the calendar I'd call a bodge rather than a part.
### A new day, a new debug adventure

At one point keys 2 and 3 worked and 1 and 4 didn't. I restarted the step and a different lot worked. That's maddening, because a script that only reads some of the keys looks exactly like a bug in the script. So the scripts grew a `DEBUG` switch. With it on, every time any key goes up or down, the Pico prints all four:

```text
keys 1 2 3 4: 0 1 0 0
Key 2: white and blue
keys 1 2 3 4: 0 0 0 0
keys 1 2 3 4: 1 0 0 0
Key 1: aqua and green
```

No more guessing. If I'm pressing a key and it stays at 0, the Pico never saw it, so it's the connector. If it goes to 1 and nothing happens, it's the code. Keys 1 and 4 turn out to be on header pins 3 and 4, side by side in the middle of the strip, so a header sat at a slight angle can lose exactly that pair. Header pushed home, and the colour selector read all four cleanly. 0 to 1 and back, no flicker.

Here's step 15, the colour selector, as the guide writes it. Every 100 ms it asks each key in turn whether it's down, and if one is, it paints the strand:

```mermaid
flowchart TD
    A[wait 100 ms] --> B{key 1 down?}
    B -- yes --> B1[paint aqua and green] --> A
    B -- no --> C{key 2 down?}
    C -- yes --> C1[paint white and blue] --> A
    C -- no --> D{key 3 down?}
    D -- yes --> D1[paint yellow and pink] --> A
    D -- no --> E{key 4 down?}
    E -- yes --> E1[strand off] --> A
    E -- no --> A
```

Spot the problem. Every "no" goes quietly back round the loop. If the Pico never sees my key press, that's exactly the same as me not pressing anything. Nothing happens, and nothing tells you why.

And here it is with the debug switch on:

```mermaid
flowchart TD
    A[wait 100 ms] --> R[read all four keys]
    R --> X{anything changed?}
    X -- yes --> P["print: keys 1 2 3 4: 0 1 0 0"] --> K
    X -- no --> K{which key is down?}
    K -- "1, 2 or 3" --> K1["print the key and its colours"] --> K2[paint that pair] --> A
    K -- 4 --> K4["print: Key 4: off"] --> K5[strand off] --> A
    K -- none --> A
```

Two extra boxes, and they're the whole point. The first one reports what the Pico *sees*, before the code decides anything, and it only speaks up when something changes, so it isn't spamming the screen. The second says what the code *did* with it. So now a dud press tells you which half to blame: no `keys` line means the Pico never saw it (push the header in), and a `keys` line with no `Key` line means the code's wrong. Debugging is mostly cutting the problem in half until there's only one bit left to blame, and this does the first cut for you every time you press a key.

A word on the diagrams, while we're here. They're [Mermaid](https://mermaid.js.org), which is text that the blog turns into pictures when the page loads, so they sit in the post like any other bit of markdown and get reviewed in the pull request with everything else. It's the first time I've used them on here. Part of this calendar has been poking at what tools I've actually got for writing these posts, as well as what the Pico can do, and Mermaid was sat in the blog's theme the whole time, switched off. Same as BOOTSEL, really.

Then a script "broke". It hadn't. Claude had been running the colour selector for me in the background and hadn't stopped it, and only one thing can talk to the Pico over USB at a time, so my lesson couldn't connect. It looked for all the world like the debug change had broken something. Stop one, start the other, fine. So, two things to check before you blame the code: is the hardware actually connected, and is something else already using it?

The block LED had its turn too. Activity 3 flashes it while you hold a key. The keys were getting through, the debug lines said so, and the LED just sat there. So Claude blinked GP6 on its own, no keypad involved, to cut the problem in half. Dark. I turned the LED round. Still dark. In the end I had the wires too far apart, or the LED misaligned, whichever way you want to look at it: one leg wasn't in the lane it was meant to be in. Lined up, it blinked first time. Seven days after Day 7's backwards LED, I'm still finding new ways to put one LED in a breadboard wrong.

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

**A function that takes colours.** Activity 2 writes one function and uses it four ways. `blinky1(colour1, colour2)` paints the even LEDs one colour and the odd ones the other, and each key hands it a different pair: aqua and green, white and blue, yellow and pink, and off and off. It's Day 10's odds and evens with the colours passed in instead of baked in. There's a good catch in the guide's comments: a colour is *one* argument, so it needs its own brackets. `myfunction((255, 0, 0))`, not `myfunction(255, 0, 0)`. The second one's three arguments, and Python will tell you so.

**The trouble with holding a key.** Activity 1 checks the keys every 0.3 seconds, so if you hold one down it prints `Button 1` every 0.3 seconds until you let go. Fine for a test. Useless for typing a passcode. The guide's fix is a variable that remembers a key's already down:

```python
if state == 0:
    if key1.value() == 1:
        print("Button 1")
        state = 1
    # ...and the same for keys 2 to 4
elif state == 1 and key1.value() == key2.value() == key3.value() == key4.value() == 0:
    state = 0
```

Once a key's been pressed, `state` is 1 and nothing else gets read until every key is back up. That last line is a chained comparison: `a == b == c == 0` is only true when they're all 0. Proper tidy, that. The guide's own verdict is "If it works, it works!", and it owns up that the short delay is "not a perfect solution" to switch bounce. Interrupts are the proper answer, and they're for another day.

As a picture, it's two states and the rule for getting between them:

```mermaid
stateDiagram-v2
    direction LR
    state "state = 0, waiting" as Waiting
    state "state = 1, key down" as Held
    [*] --> Waiting
    Waiting --> Held: a key reads 1, print it
    Held --> Held: still held, ignore it
    Held --> Waiting: all four keys read 0
```

The present list in activity 5 runs on exactly this, with one extra step: each trip from waiting to key down also adds the key to the list, and once the list has four in it, the loop stops and checks the code.

**The secret present list.** Activity 5 pulls it all together. Every key press goes into a list called `userentry` and prints a `*`, like a cash machine. Once there are four, it gets compared with the passcode:

```python
presents = ["Train set", "Furby", "Boomerang", "YoYo"]
passcode = [1, 2, 3, 4]
...
if userentry == passcode:
    blockLED.value(1)
    myprint("ACCESS GRANTED")
```

Right code, the block LED comes on and the list prints, one present at a time. Wrong code, `ACCESS DENIED`. The function that adds a key also changes `state`, so it has to say `global state` first. Leave that out and Python quietly makes a brand new `state` that only lives inside the function, and the real one never changes. No error, just doesn't work.

A passcode of 1, 2, 3, 4 on a four-key pad is about as secure as hiding the presents on top of the wardrobe. It's the thought that counts.

**The stop button, still.** As promised on Day 10, everything here that loops forever stops on the Pico's BOOTSEL button as well as Ctrl+C. The `pause()` helper went in from the start this time.

And it's satisfying. Something's flashing, you reach over, press the little white button on the Pico, and it stops, lights off, tidy. No hunting for the terminal. That button's been sat there since Day 1 doing nothing but firmware updates, and it's finally earning its keep. Strictly speaking it isn't an interrupt: `pause()` checks the button every 10 ms while it waits, which is polling. From the desk, though, it feels like one. And next to a keypad that might fall out at any moment, it's nice to have one button I can trust.

### Extras

- **`00_key_finder.py`:** press each key and it tells you which GPIO went up and what the guide calls that key. It only shouts when a key goes down, not while it's held, which is activity 4's idea in a different hat.
- **`06_keypad_modes.py`:** a remote control for the strand. 1 is Day 10's candy cane, 2 the twinkly fairy lights, 3 a rainbow, 4 off. Each animation now draws one frame at a time and the keys get checked between every frame, twenty times a second, so a press changes the pattern straight away instead of waiting for the animation to finish.
- **`07_present_vault.py`:** the secret present list, with lights. Each key press lights three amber LEDs. Right code, the strand fills green and the block LED comes on. Wrong code, three red flashes. Three wrong codes and the vault locks you out for ten seconds. A small `next_key()` function waits for a press and then for the release, so one press is always one key. The code's 3, 1, 4, 1, so change it before the kids read this.
- **`08_reaction_game.py`:** whack-a-light. The strand's split into four sections, one per key. After a random wait one lights up and you hit its key as fast as you can. `time.ticks_ms()` and `time.ticks_diff()` do the timing. Five rounds, then your average in milliseconds. Jump the gun and the round doesn't count.

## What's next

The guide says "Tomorrow is the last day :(", and to leave everything where it is and "get some rest ready for our final component". The README says it's a 16×2 LCD. A screen, at last. Somewhere to show the present list that isn't my terminal.

The guide's recap signs off with "Hopefully you'll remembrane all of that...get it?" I got it. I'm letting it go, because it's Christmas.

Everything's in [abuxton/pihut-advent](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day11) if you're playing along. Put the kettle on, push the header back in, and I'll see you for the last box.

## References

- [The Pi Hut: Day 11 – Merry Membrane](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-11-merry-membrane)
- [abuxton/pihut-advent, Day 11](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day11)
- [MicroPython docs: machine.Pin](https://docs.micropython.org/en/latest/library/machine.Pin.html)
- [Let it Glow, Day 10: ULTRA Blinky, or Kingston Falls on My Desk]({% post_url 2026-12-19-let-it-glow-pico-advent-day-10 %})
- [Let it Glow, Day 3: Two Buttons and Debouncing the Hard Way]({% post_url 2026-12-05-let-it-glow-pico-advent-day-3 %})
- [Pico pinout](https://pico.pinout.xyz)

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
