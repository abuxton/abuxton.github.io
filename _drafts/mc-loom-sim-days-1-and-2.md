---
layout: post
title: "A Motorcycle Loom on the Desk, Days 1 and 2: Battery, Earth and a Blinking Mega"
categories: [hardware, learning]
tags: [arduino, arduino-mega, motorcycle, electronics, do-nothing-scripting, claude-code, wireviz, fault-finding, mermaid]
mermaid: true
---

Right. The advent calendar's empty. I signed off [Day 13]({% post_url 2026-12-24-let-it-glow-pico-advent-day-13 %}) saying that was it until I thought of something else, probably in Betwixmas. It's Betwixmas.

In the interest of honesty, I'd already thought of it. The first commit in [abuxton/mc-loom-sim](https://github.com/abuxton/mc-loom-sim) is from the 8th of December, when I'd still got most of the advent boxes to open. It's a motorcycle wiring loom, on a desk, with no motorcycle; I made most of the components a present from my wife, so that worked out well. 

## Why, though

I've wanted to properly understand bike electrics for a while. Following the colours on a diagram is one thing. I want to know why the indicators sit on a permanent feed, what the ignition relay is really switching, and where to start when something stops working.

The grown-up answer is a [motogadget mo.unit](https://manuals.motogadget.com/mo-unit/en/), a little box that replaces a custom bike's fuses, relays and flasher, and runs the whole loom from push buttons. It also costs more than I'd like to spend on something I'm going to poke at on the kitchen table.

So this is the cheap version. An Arduino Mega plays the mo.unit. LEDs (light-emitting diodes) are the bulbs, a buzzer's the horn and a little motor's the starter. Once it all works, I get to break it on purpose and practise finding out why.

It's a teaching model, mind. Everything on the board runs at 5V, and it isn't a wiring guide for a real bike.

## What I'm pinching from the advent calendar

The Pico boxes taught me how I like to learn this stuff, so the format's coming with me:

- **One thing a day.** One new part, one new idea, and stop.
- **I drive.** Every day has a `teach.sh`, a [do-nothing script](https://blog.danslimmon.com/2019/07/15/do-nothing-scripting-the-key-to-gradual-automation/) that explains each step, shows me the command, and runs nothing unless I press `r`. That came out of [Day 1 of the calendar]({% post_url 2026-12-01-let-it-glow-pico-advent-day-1 %}), when Claude did the lot for me in two minutes and I learned nothing.
- **The mistakes stay in.** They've been the best bits.

There's no nice person at The Pi Hut writing the guide this time, though. Claude writes each day's code and lesson, I do the wiring, and nothing gets written until I'm ready for it, so each day can use what the last one taught us.

| Day | Topic |
|---|---|
| 1 | Setup: from a box of bits to a blinking Mega |
| 2 | Bench, power and earth |
| 3 | Ignition lock and relays |
| 4 | Handlebar controls |
| 5 | Indicators and hazards |
| 6 | Lights |
| 7 | Brake and horn |
| 8 | Starter, stand and kill |
| 9 | LCD (liquid crystal display) dashboard |
| 10 | Fuses and lamp-out detection |
| 11 | Fault-finding practice |
| 12 | RFID (radio-frequency identification) key |
| 13 and 14 | An alarm and a setup menu, if I've not had enough by then |

## Day 1: a box of bits and a blink

No wiring on [Day 1](https://github.com/abuxton/mc-loom-sim/tree/main/day01). Check the kit, install `arduino-cli`, and get the Mac and the Mega talking.

![The ELEGOO Mega kit open on the desk: a compartment box of parts, the Mega at the front, a yellow fan blade, a bundle of jumper wires, and a picture guide to every part inside the lid](/assets/img/posts/mc-loom-sim-days-1-2/elegoo-mega-kit.jpg){: width="450" height="600" }
_The box of bits. The lid tells you what everything is, more or less. We'll come back to the lid._

The first sketch is Blink, but at indicator speed. UK lighting regulations say an indicator has to flash between 60 and 120 times a minute, so this one does 90, bang in the middle: 333 milliseconds on, 333 off.

```cpp
if (now - lastToggle >= FLASH_HALF_PERIOD_MS) {
  lastToggle = now;
  lampOn = !lampOn;
  digitalWrite(LED_BUILTIN, lampOn ? HIGH : LOW);
}
```

There's no `delay()` in it. `delay()` stops the whole board, and in a couple of days the Mega's going to have a key, some relays and a row of buttons to keep an eye on while the indicators flash.

The second sketch says hello over USB and repeats back whatever I type. Opening the serial port restarts the Mega, so the hello turns up every time you connect. Harmless today. Less so once there's an engine "running".

![The ELEGOO Mega on a white desk, plugged in by its blue USB cable, with its green power light on](/assets/img/posts/mc-loom-sim-days-1-2/mega-on-usb.jpg){: width="500" height="500" }
_The Mega, plugged in and awake._

> **TODO(Adam):** how it went. Did it upload first time? What did you type at it?
{: .prompt-warning }

The wiring diagrams are text files, drawn by [WireViz](https://github.com/wireviz/WireViz), which is made for exactly this sort of thing. Each day's file only lists what's new, and new parts come out yellow. So here's the whole loom so far:

![Day 1's wiring diagram: a box for the Mac and a box for the Mega, joined by a USB cable's four wires](/assets/img/posts/mc-loom-sim-days-1-2/day01.svg){: width="1026" height="222" }
_The loom, Day 1. It's a USB cable. It'll get busier._

## Day 2: battery and earth

[Day 2](https://github.com/abuxton/mc-loom-sim/tree/main/day02) is where the wires come out. The desk gets a battery, an earth and one working circuit.

The Mega could run a couple of LEDs by itself. What it can't run is eight relays. USB gives it 500 milliamps at most, and the relay datasheet in the kit says 71.4 for each coil. All eight on is 571, before a single lamp. So the bench gets its own supply, a little power module that sits on the end of the breadboard and plays the battery.

### Nearly the wrong socket

That module has a USB socket on it. The plan, written by Claude back on the 8th, said to run it off a USB charger. Looks reasonable, doesn't it? It's a USB socket.

It's an output. It's there to power other things. ELEGOO's datasheet says so in red: "Do not attempt to use it to power the MB-V2". Power goes in through the round socket next door, from the kit's 9V adaptor. Claude found that in the datasheet while writing the Day 2 lesson, before I'd plugged anything in, and corrected its own plan.

Read the datasheet. Especially the red bits.

### One earth, two supplies

```mermaid
flowchart LR
    A["9V adaptor"] --> P["Power module"]
    P -- "5V" --> B["BATT rail"]
    B --> L["Battery lamp"] --> E["EARTH rail"]
    P --- E
    U["Mac, USB"] --> M["Mega"]
    M -- "D6" --> X["AUX2 lamp"] --> E
    M -- "D32" --- S["AUX2 button"] --- E
    M == "GND" === E
```

The Mega's on USB and the bench is on the power module, so there are two 5V supplies on one desk. They share an earth, one wire from the Mega's GND to the earth rail, and nothing else. Join the two 5Vs and they push against each other, and one of them is my laptop.

There's a third rail doing nothing at all. That's the ignition feed, and it stays dead until Day 3's relay switches it on. It's the key being out.

The first lamp doesn't touch the Mega: battery, LED, resistor, earth.

![A breadboard with the power module on one end and its green light on. A red and a black wire run from the far end to a white LED, which is lit](/assets/img/posts/mc-loom-sim-days-1-2/battery-lamp.jpg){: width="500" height="542" }
_The battery lamp. No Mega in sight._

The second lights when I hold a button, and that one does go through the Mega. It's the spare circuit, and I'm calling it heated grips.

A wiring diagram's fine for what joins to what, but I wanted to see which hole to put things in. So I asked for more visual help, and Claude drew each step as a picture of the actual breadboard, with the Mega borrowed from [Wokwi](https://wokwi.com).

![Drawing of the Day 2 breadboard with numbered connections: the Mega above, with GND, D32 and D6 wired down to the earth rail, the button and the AUX2 lamp, and the power module on the right](/assets/img/posts/mc-loom-sim-days-1-2/day02-breadboard.svg){: width="1168" height="1123" }
_The plan. Everything's square and nothing crosses the keyboard._

![The real Day 2 bench: the breadboard between a keyboard and a mouse mat, with a green button, an unlit red LED and a lit yellow LED, and jumper wires looping over to the Mega behind](/assets/img/posts/mc-loom-sim-days-1-2/day02-bench.jpg){: width="600" height="678" }
_The reality. The yellow one's the battery lamp, and it's on. The red one's the heated grips, waiting for me to press the button._

I'm going to need a tidier workbench. That's for sure.

### Then break it

Pull the one wire joining the Mega's earth to the bench. The battery lamp should stay lit, and the button and the heated grips should both stop working, though nobody's touched either of them.

That's what I'm building this for. Two things dead, neither of them broken, and the answer's the wire they share.

> **TODO(Adam):** did it do that? What did you see?
{: .prompt-warning }

## Things that tripped me up

**The missing buttom.** The ELEGOO kit was short of a button. Or, as the guide in its own lid has it, a "buttom". Love a good typo. So I went and sequestered one from the Pi Hut calendar, out of [Day 3's box]({% post_url 2026-12-05-let-it-glow-pico-advent-day-3 %}). I did say I was pinching things from it.

**The earth. Already.** The light wouldn't light, and the problem was the ground on the Mega. The day's lesson is that a bad earth stops things that aren't broken, and I'd managed to prove it before I got to the step where you do it on purpose.

> **TODO(Adam):** what was actually wrong with the ground? And a close-up of the "buttom" in the lid. `day01/NOTES.md` and `day02/NOTES.md` are the places to jot them as you go.
{: .prompt-warning }

## What's next

Day 3 is the ignition: a real key switch, the relay board, and that dead rail coming to life. Everything's in [abuxton/mc-loom-sim](https://github.com/abuxton/mc-loom-sim) if you're playing along. Put the kettle on.

## References

- [abuxton/mc-loom-sim](https://github.com/abuxton/mc-loom-sim), with a lesson for each day
- [abuxton/pihut-advent](https://github.com/abuxton/pihut-advent), where the format came from
- [motogadget mo.unit manual](https://manuals.motogadget.com/mo-unit/en/)
- [Road Vehicles Lighting Regulations 1989, Schedule 7](https://www.legislation.gov.uk/uksi/1989/1796/schedule/7), for the indicator flash rate
- [arduino-cli docs](https://arduino.github.io/arduino-cli/)
- [WireViz](https://github.com/wireviz/WireViz)
- [Wokwi Elements](https://github.com/wokwi/wokwi-elements), the Mega in the breadboard picture (MIT licence, © 2020 Uri Shaked)
- [Dan Slimmon: Do-nothing scripting](https://blog.danslimmon.com/2019/07/15/do-nothing-scripting-the-key-to-gradual-automation/)

I wrote this with AI help. Claude Code wrote the design, the sketches and the lessons, and drew the diagrams. The wiring and the button pressing are mine.

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
