---
layout: post
title: "Let it Glow, Day 13: The Ghost of Christmas Present"
date: 2026-12-24 12:30:00 +0000
categories: [hardware, learning]
tags: [raspberry-pi-pico, micropython, advent, christmas, claude-code, electronics, raspberry-pi, pihut, advent2026, flipper-zero, uart, neopixel, ffmpeg]
---

Right. Still Christmas Eve, and I'm back on Day 13 already. [This morning's post]({% post_url 2026-12-24-let-it-glow-pico-advent-day-13 %}) got a message from the Flipper Zero to the LCD (liquid crystal display), down a wire and through a keyboard. Job done, I thought. Then I realised I'd overlooked the lights.

The Day 10 strand was sat there the whole time, plugged in and twinkling warm white, and nothing on the Flipper could touch it. Fifteen LEDs (light-emitting diodes), a Flipper with a D-pad, and the two not talking. Shocking, frankly.

So we came back to it. What I asked for was a script on the Flipper that changes the strand: a menu of preset light patterns, or solid colour sets, that lends itself to the Flipper's pad.

## On the pad

The Flipper's menus already do most of it. Up and Down move, holding either keeps it going, OK picks, Back goes back. Left and Right do nothing in a Flipper menu: Claude checked in the firmware's source, rather than guess. So `lights.js` is menus, and each OK sends straight away. The menu stays where it is, and the Flipper's LED blinks green to say the Pico got it, so you can run up and down the list and watch the strand change as you go.

| Menu | The strand |
|---|---|
| Brightness... | 1 to 5. 5 is Day 10's ceiling of 50, and where it starts |
| Twinkle | warm white sparkles that fade: what it did all morning |
| Rainbow | the whole rainbow along the strand, rolling round |
| Candy cane | red and white stripes, marching along |
| Chase | a gold light running along a dim green strand, with a tail |
| Fire | every LED flickering red to orange |
| Sparkle | Twinkle, but red, green, gold and blue |
| Breathe | glows up and fades, a new colour each breath |
| Warm white, Red, Green, Blue, Gold, Purple | one colour, still |
| Red & green, Red, green & gold, Ice | the colours taking turns along the strand |
| Off | off. The LCD carries on regardless |

## One wire, two jobs

It's the same wire as this morning, so the Pico has to tell a message for the screen from one for the strand. Each line starts with a word that says which it is:

```text
Flipper → Pico   SAY Merry Christmas /tree
Pico → Flipper   SAID

Flipper → Pico   LIGHTS rainbow
Pico → Flipper   LIT

Flipper → Pico   LIGHTS level 3
Pico → Flipper   LIT
```

The scroller reads the first word and hands the rest on. A `LIGHTS` it doesn't recognise gets no answer, and the Flipper tells you so. Whatever you pick goes in `lights.txt`, same as the message goes in `message.txt`, so the strand comes back the same after a restart. `say.js` and `lights.js` take turns on the wire happily enough.

On the Pico, the old twinkle has moved into a `Lights` class with one method per pattern. The main loop already ticks every 50 milliseconds for the scroll, so each tick it asks for the strand's next frame:

```python
elif heard.startswith("LIGHTS "):
    if lights.choose(heard[7:]):          # an unknown one gets no answer, so the Flipper says so
        lights.save()
        listener.answer("LIT")
```

Before any of it went near the strand, Claude ran the patterns on the laptop against a pretend strand: every pattern, at every brightness, 400 frames each. Nothing goes over 50, same as Day 10, so nobody's retinas get a surprise.

## The ghost gets eyes

In this morning's post, an agent driving the Flipper's menus over USB was like a very small ghost moving in for Christmas. This afternoon I went one better. I pointed the laptop's camera at the Pico, so Claude could see the lights.

![The board on the desk, cropped close: the orange Flipper on the left, the breadboard and Pico in a tangle of jumpers, and the strand's fifteen LEDs all glowing red, with the LCD lit blue at the bottom](/assets/img/posts/let-it-glow-day-13-ghost/first-red.jpg){: width="620" height="360" }
_The first one that worked: Red. Claude chose it, sent it and took the photo. I'd just plugged things in._

The setup: 5V on GPIO (General Purpose Input/Output) off on the Flipper, the Flipper's 5V wire pulled out, and the Pico on its own USB. That's the README's "try it without the power wire" setup, and it meant Claude could copy the new scroller on. The other three wires stayed in, so the Flipper could still talk. Then Claude pressed the Flipper's buttons from its command line, took a frame from the MacBook camera with ffmpeg, and had a look.

### "Is 5V on GPIO on?"

First go, the Flipper had other ideas. In my words, "its asking if gpio v5 is on". That's the "No answer" screen from this morning, and it asks about 5V because that's usually why.

Not this time. The Pico was on USB, the LCD was lit, and the wire was fine. So Claude wrote a ten-line test script for the Flipper that sends `LIGHTS red` and prints what comes back, ran the scroller in the foreground on the Pico, and sent it again:

```text
Lights: red at 5
LIGHTS -> 0
```

The Pico heard it, and the Flipper got `LIT` back (the `0` means it matched). The code was fine. The ghost had tripped over its own feet. Straight after copying the new scroller on, Claude had checked it was there with `mpremote cat`, and *any* mpremote command, even a harmless look at a file, stops `main.py` dead. The Pico was sat at its prompt, waiting, with nobody listening to the wire.

One restart later the strand went red, and it came back red on its own, because `lights.txt` had remembered. That's the photo above.

### The tour

After that, Claude ran the whole menu top to bottom: press Down, press OK, then film four seconds of each moving pattern and photograph each still one. Twenty sends, and the Pico's log shows all twenty arrived, in order.

{% include embed/video.html src='/assets/img/posts/let-it-glow-day-13-ghost/moving-patterns.mp4' poster='/assets/img/posts/let-it-glow-day-13-ghost/moving-patterns-poster.jpg' title='Twinkle, Rainbow, Candy cane, Chase, Fire, Sparkle and Breathe, four seconds each, then Rainbow at brightness 2 and 1. Warning: moving and flashing lights.' %}

![A three-by-three grid of photos of the board, the strand a different colour in each: warm white, red and green on the top row, blue, gold and purple in the middle, and red and green, red green and gold, and blue and white along the bottom](/assets/img/posts/let-it-glow-day-13-ghost/still-colours.jpg){: width="1212" height="708" }
_The still ones, as the camera saw them._

In the interest of honesty, the brightness bit at the end went wrong. Claude was aiming for 1 and then 5, and got 2 and then 1. The Flipper's menu remembers where you left it, so the second trip into Brightness started on 2 rather than 1, and four presses of Down went off the bottom and wrapped round to 1. The Pico's log said so plainly, so the clips got renamed to match and I've told you here. It's still quite a dim rainbow.

## A few things I learned

- **Any mpremote command stops `main.py`.** Even `ls`. After `cp ... + reset`, leave it alone. To watch what it prints without stopping it, read the serial port with something that doesn't send anything.
- **A test that sends one line is worth a lot.** "No answer" could have been the wire, the power, the Flipper or the Pico. One line out and one back told us which, in one go.
- **Flipper menus remember their place, and wrap round.** Handy with a thumb. Less handy when you're counting presses blind.

Well, I said I'd stop until I thought of something else. Turns out that was the same day. Have a good festive season, however and whatever you celebrate!

Everything's in [abuxton/pihut-advent](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow) if you're playing along. `lights.js` is in Day 13's folder, and the lesson has two new steps for it.

## References

- [abuxton/pihut-advent, Day 13](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day13), with `lights.js`
- [Let it Glow, Day 13: There Is No Day 13, So I Got the Flipper Out]({% post_url 2026-12-24-let-it-glow-pico-advent-day-13 %}), this morning's
- [Let it Glow, Day 10]({% post_url 2026-12-19-let-it-glow-pico-advent-day-10 %}), where the strand came from
- [Flipper Zero docs: JavaScript](https://docs.flipper.net/zero/development/js)
- [Flipper Zero docs: command line](https://docs.flipper.net/zero/development/cli)
- [MicroPython docs: neopixel](https://docs.micropython.org/en/latest/library/neopixel.html)

I wrote this with AI help. Claude Code wrote `lights.js` and the Pico's light patterns, drove the Flipper and the camera, found its own `mpremote` mistake, and cut the photos and video down to the board. Pointing the camera, pulling the power wire and plugging the Pico in were mine.

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
