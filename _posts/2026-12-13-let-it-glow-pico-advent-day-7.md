---
layout: post
title: "Let it Glow, Day 7: The Slider Worked, the LED Was Facing the Wrong Way"
date: 2026-12-13 14:30:20 +0000
categories: [hardware, learning]
tags: [raspberry-pi-pico, micropython, advent, christmas, do-nothing-scripting, claude-code, electronics, raspberry-pi, pihut, advent2026, neopixel, debugging]
---

The 13th of December, and box seven. At the end of [Day 6]({% post_url 2026-12-11-let-it-glow-pico-advent-day-6 %}) I said a slider plus two colour LEDs sounded a lot like a dimmer switch. It is a dimmer switch, among other things. It also turned into my first proper debugging session of the calendar, because one of the LEDs I'd been so proud of on Friday was sitting in the breadboard the wrong way round. More on that shortly. First, the bit that went right.

## What's in box seven

- One 45 mm slide potentiometer
- A cap for the slider
- Three male-to-male jumper wires

It's the sort of slider you'd find on a mixing desk, and you get the same urge to push it up very slowly while saying "and now, the lights".

## The theory, with a brew

**Digital or analogue.** Every input so far has been *digital*. A button is pressed or it isn't, and a switch is on or it's off: `1` or `0`, nothing in between. A slider is *analogue*. It can sit anywhere along its track, so the Pico needs a way to read a whole range of values, not just two.

**A potentiometer is a voltage divider.** Inside the slider is a 10,000 Ω resistor with a third contact, the *wiper*, that slides along it. Put 3.3 V across the two ends and the wiper picks off a voltage somewhere between 0 V and 3.3 V, depending on where you've slid it. Send the wiper to the Pico and it can measure where the slider is.

**The ADC does the measuring.** ADC stands for Analogue to Digital Converter, and it turns a voltage into a number. The Pico's ADC is 12-bit, so it really counts from 0 to 4095. MicroPython's `read_u16()` scales that up to 0 to 65535, the same range on every board:

```python
potentiometer = ADC(Pin(28))
print(potentiometer.read_u16())
```

Only three pins on the Pico can do this: GP26, GP27 and GP28. Today's is GP28.

**And a 5 V warning.** Since Day 6, the red rail on the breadboard has carried 5 V from VBUS, for the LEDs. The slider wants 3.3 V, and 5 V on an analogue pin can damage the Pico. So the slider's power leg goes *straight* to 3V3 OUT on pin 36, not to the rail. After six days of "power goes on the rail", this one needed saying, so the lesson says it three times.

## Building it

The Day 6 LEDs stay exactly where they are. The slider is too long for one breadboard, so it straddles the two that have been clipped together since Day 1:

```text
single front leg ──► GND       (pin 28)
top-left leg     ──► 3V3 OUT   (pin 36)   straight to the Pico, not the red rail
top-right leg    ──► GP28/ADC2 (pin 34)
```

![Breadboard diagram of the Day 7 circuit: the slide potentiometer straddling both breadboards on the left, wired to GND, 3V3 and GP28, with the two Day 6 RGB LEDs still at the top](https://cdn.shopify.com/s/files/1/0176/3274/files/Day_7_complete_1.jpg?v=1701717765){: width="600" height="450" }
_The slider across both breadboards, with Day 6's LEDs still in place at the top. Image: [The Pi Hut, Let it Glow Day 7: Time to Slide](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-7-time-to-slide)._

Three wires and you're done. Which is precisely what I thought.

## The code

Four activities from the guide:

| Script | What it does | New idea |
|---|---|---|
| `01_read_slider.py` | Print the readings | `ADC`, `read_u16()` |
| `02_colour_changer.py` | Red, amber or green by position | ranges with `if`/`elif` |
| `03_fader.py` | The slider as a dimmer | scaling with `round()` |
| `04_flash_speed.py` | The slider sets the flash speed | a reading as a delay |

The first one just prints numbers, and it's oddly satisfying to slide from one end to the other and watch them climb. They jitter a bit, and they don't quite reach 0 or 65535 at the ends. The guide says that's normal, and it is: it's a real bit of carbon track, not a maths textbook.

The second splits the range into three bands, like a traffic light. The third is the dimmer. The LED wants a number from 0 to 255 and the slider gives 0 to 65535, so you scale it down:

```python
GRBvalue = round(analoguereading * (255 / 65535))
```

The guide works through an example: 40249 times 0.00389 is 156.6, which rounds to 157. That's the most maths I've done before lunch on a Sunday in a while. The fourth uses the reading as a delay, so the slider sets how fast a random colour flashes. It flashes *very* fast at one end, which the lesson warns about before it runs.

The extras: a dimmer that averages several readings and has a "dead zone" at each end, so it really does turn off and doesn't twitch; a colour dial that sweeps both LEDs round the rainbow; and a cross-fade, where one LED brightens as the other dims.

### A slider for sound

Once the slider made sense to me, my first thought was a volume knob. That's what a potentiometer is on an old radio or an amp: turn it and the sound gets louder or quieter. So I wondered what it could do for sound here, and that turned into one more extra, [`08_theremin.py`](https://github.com/abuxton/pihut-advent/blob/main/let-it-glow/day07/08_theremin.py).

It turns out the slider is better at *pitch* than volume, at least on a Pico. On a radio, the potentiometer sits in the path of the audio signal itself and divides it down, exactly like it divides the 3.3 V here. The Pico doesn't make an audio signal. It makes sound by switching a pin on and off very quickly with PWM, the same trick as Day 2's fading LED. How *fast* it switches is the note you hear. How long each pulse stays on changes the loudness a little, but it changes the sound too, so it makes a poor volume control. So the script uses the slider the way a theremin does: slide up and the note rises from a low 200 Hz hum to a 2000 Hz squeak.

```python
buzzer.freq(LOW_HZ + reading * (HIGH_HZ - LOW_HZ) // 65535)
buzzer.duty_u16(32768)   # on half the time: a square wave, the loudest tone
```

That's Activity 3's scaling again, with a frequency where the brightness used to be.

The catch: the Pico H has no speaker, and nothing in the calendar makes a sound. It needs a *passive* piezo buzzer, which will play whatever note it's sent. An *active* buzzer only beeps at one fixed pitch. The wiring is GP15 to one leg and GND to the other. I'm not wiring one up this time, so this one is **untested**: the code's there, and the lesson lets you skip the step. If you've got a buzzer in a drawer, I'd love to know if it squeaks.

## The debugging bit

So: the slider worked. The numbers climbed and fell exactly as they should. And the LEDs did nothing.

My first move was to rerun Day 6's lesson, on the grounds that it had definitely worked on Friday. If Day 6 still worked, the problem was something Day 7 had changed. If it didn't, something had happened to the LEDs. It didn't work either, which narrowed things down nicely. Then I asked Claude to have a look.

**Step one: rule out the code.** Claude ran a tiny test straight on the Pico: read the slider, set both LEDs to blue for three seconds, then turn them off. The slider read 288, so it was fine. Both LED commands ran without a single error. And there was no `main.py` lurking on the Pico, taking over the pins. So, as far as the Pico was concerned, everything had worked.

That's the first lesson of the day. An addressable LED doesn't talk back. `write()` sends the colour down the wire and hopes for the best, so a program can "succeed" perfectly while the LED it's talking to sits there in the dark. No error doesn't mean it worked.

**Step two: watch.** Claude ran it again, with each LED a different colour for eight seconds so I had time to look properly: LED 1 red, LED 2 blue. The second LED lit up blue. The first one, at the end of the board where the slider now lives, stayed dark.

**Step three: test the wire, not the LED.** This was the clever bit, and the bit I'll remember. Claude switched each data pin to an input and read it twice: once with the Pico's internal pull-up resistor on, and once with the pull-down. That's the same pull-up and pull-down trick from Day 3's buttons. A pin with nothing much attached should follow the resistor, reading `1` with the pull-up and `0` with the pull-down:

```text
GP2 pull-up->0 pull-down->0
GP5 pull-up->1 pull-down->0
```

GP5 was healthy. GP2 read `0` even with the pull-up trying to lift it, so something on the breadboard was holding it down at ground. On the Pico, GP2 (pin 4) sits right next to a GND pin (pin 3), and LED 1 was in the same area of the board as the slider's ground leg. There were a few suspects.

**Step four: rule out the slider.** If the slider's wiper had ended up in the same row as LED 1's data wire, moving the slider would change GP2's reading. So I slid it to the other end, and the slider read 65535 while GP2 still read `0`. That cleared the slider. Whatever was holding GP2 down was connected to ground, not to the wiper.

**Step five: unplug it and look.** And there it was. LED 1 was in back to front. Its legs ran 4-3-2-1 instead of 1-2-3-4. That meant its GND leg wasn't connected to anything, and the GP2 data wire was going into its 5 V leg instead of its data-in leg. An LED with no ground can't light. And a pin wired into an unpowered LED's 5 V leg reads as being tied low.

I know exactly how it happened, too. I'd knocked it out picking up the board to start today's activities, and put it back in the wrong way round. I'm also the person who wrote "find the longest leg" in Friday's post. The longest leg is second from the left. I had it second from the right.

Turned round, plugged back in, and the pin check came back `1` then `0` for both pins. Then both LEDs lit: red and blue, exactly as asked. Day 7 ran start to finish after that.

## What came out of it

Two lessons, and one change to the lessons.

**Change one thing at a time, and check the thing that changed.** Rerunning Day 6 first was the best decision of the afternoon. It told me straight away that the fault wasn't Day 7's code.

**Test the wire, not just the program.** The pull-up and pull-down check takes a second and tells you whether a pin is free, stuck at ground or stuck high. I'd never have thought of using Day 3's pull-up resistors as a test meter, and now I'll use it every time something stays dark.

So both lessons gained a debugging step. Day 6 and Day 7 now have a **Check the LED data pins** step that runs exactly that test on GP2 and GP5. Their troubleshooting sections now say what I should have spotted myself: if one LED is dark and the other's fine, look at the dark one, and make sure the longest leg is second from the *left*.

## What's next

The guide's recap says to leave the circuit as it is, and that Day 8 is "another blinky day". The README's list says that means a 12-LED rainbow ring. Twelve LEDs to put in the right way round. What could possibly go wrong.

Everything's in [abuxton/pihut-advent](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day07) if you're playing along. Put the kettle on, check which way your LEDs are facing, and I'll see you in two days.

## References

- [The Pi Hut: Day 7 – Time to Slide](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-7-time-to-slide)
- [abuxton/pihut-advent, Day 7](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day07)
- [MicroPython docs: machine.PWM](https://docs.micropython.org/en/latest/library/machine.PWM.html)
- [Let it Glow, Day 6: Colour at Last, Just Not in the Order I Expected]({% post_url 2026-12-11-let-it-glow-pico-advent-day-6 %})
- [Let it Glow, Day 3: Two Buttons and Debouncing the Hard Way]({% post_url 2026-12-05-let-it-glow-pico-advent-day-3 %})
- [MicroPython docs: machine.ADC](https://docs.micropython.org/en/latest/library/machine.ADC.html)
- [Pico pinout](https://pico.pinout.xyz)

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
