---
layout: post
title: "Let it Glow: Learning the Raspberry Pi Pico One Advent Box at a Time"
date: 2026-12-01 08:10:05 +0000
categories: [hardware, learning]
tags: [raspberry-pi-pico, micropython, advent, christmas, do-nothing-scripting, claude-code, mpremote]
---

It's the first of December, and this year my advent calendar has a microcontroller behind door number one.

The Pi Hut's [Let it Glow Maker Advent Calendar](https://thepihut.com/pages/maker-advent-2023-guides) is twelve small boxes of LEDs, buttons, sensors and a display, built around a Raspberry Pi Pico H and MicroPython. It came out in 2023, and it has been waiting for a December when I needed it. This is that December. I want to learn a little hardware, take my mind off the world for an hour a day, and have some Christmas fun doing it.

I'm working through it with [Claude Code](https://claude.com/claude-code) beside me, and the code lives in [abuxton/pihut-advent](https://github.com/abuxton/pihut-advent). Day 1 turned out to be as much about *how* I want to learn as about the Pico itself.

## What's in the calendar

| Day | Topic | New parts |
|---|---|---|
| 1 | Let's Get Started | Pico H, 2× half-size breadboard, micro-USB cable |
| 2 | Lighting LEDs | 15 mm red LED, 100 Ω resistor |
| 3 | Incredible Inputs | 2× tactile buttons |
| 4 | Brilliant Bar Graphs | 5-segment bar graph display |
| 5 | Switch the DIP | 5-way DIP switch |
| 6 | See the RGB | 2× addressable RGB LEDs |
| 7 | Time to Slide | Slide potentiometer |
| 8 | Rainbow Ring | 12-LED addressable RGB ring |
| 9 | Ice Cold Coding | DHT20 temperature and humidity sensor |
| 10 | ULTRA Blinky | Addressable LED string lights |
| 11 | Merry Membrane | 1×4 membrane keypad |
| 12 | Dazzling Displays | 16×2 I2C LCD |

The Pi Hut's daily guides are good: friendly, well illustrated and pitched at beginners. They use the Thonny editor. I'm following them, but from the terminal.

## Box one: meet the Pico

The Pico is a microcontroller, not a small computer in the Raspberry Pi 5 sense. There's no operating system. It runs one program, on an RP2040 chip with two cores, 264 KB of RAM, 2 MB of flash and 26 GPIO pins you can wire things to. The "H" means the headers come pre-soldered, so it pushes straight into the breadboard.

Out of the box it doesn't speak Python. Getting it there is the first lesson:

1. Hold the **BOOTSEL** button while you plug it in. The Pico appears as a USB drive called `RPI-RP2`.
2. Copy the MicroPython `.uf2` firmware from [micropython.org](https://micropython.org/download/RPI_PICO/) onto that drive.
3. The Pico reboots into MicroPython and reappears as a serial device.

That drive isn't real storage. The chip's bootloader creates it, and it only exists in BOOTSEL mode. You can't brick the board this way, because the bootloader lives in ROM. If you go looking for `/Volumes/RPI-RP2` after flashing, it won't be there, which confused me for a minute.

To talk to the board from the terminal I used [`mpremote`](https://docs.micropython.org/en/latest/reference/mpremote.html), MicroPython's own command-line tool, installed in a project virtualenv:

```bash
python3 -m venv .venv
.venv/bin/pip install mpremote
.venv/bin/mpremote run day01/01_hello.py   # run a file from your machine on the Pico
.venv/bin/mpremote                         # a live Python prompt on the board (Ctrl+X to leave)
```

The Day 1 guide covers Hello World, some maths in the shell and turning on the onboard LED on GPIO 25. We added a few extras to explore with nothing but the bare board:

- **Board info:** RP2040 at 125 MHz, about 229 KB of free RAM and 1.4 MB of flash filesystem
- **The chip's own thermometer:** ADC channel 4 and a formula from the datasheet
- **PWM:** making the LED "breathe" instead of blink
- **BOOTSEL as a button:** `rp2.bootsel_button()` gives you a free input once MicroPython is running

```python
from machine import Pin, PWM
import time

led = PWM(Pin(25))
led.freq(1000)

while True:
    for duty in range(0, 65536, 512):
        led.duty_u16(duty)
        time.sleep_ms(5)
    for duty in range(65535, -1, -512):
        led.duty_u16(duty)
        time.sleep_ms(5)
```

The first time a small green LED fades in and out because you told it to is still a little bit magic.

## "Don't do it for me"

Here's the bit I didn't expect to write about.

When I started, the Pico happened to be plugged in and sitting in BOOTSEL mode. Claude spotted the drive, downloaded the firmware, flashed the board, set up `mpremote` and ran the first few scripts. It all worked, and it took a couple of minutes. And I'd learned almost nothing.

That's fine when the goal is getting something done. It's the wrong shape when the goal *is* to learn. So I asked for something different: don't touch the board, and give me a script I run myself, that shows me each command and the order things happen in, and lets me either read the whole thing through or step through it.

That's a [do-nothing script](https://blog.danslimmon.com/2019/07/15/do-nothing-scripting-the-key-to-gradual-automation/), which I've [written about before]({% post_url 2026-10-23-devops-sre-operator-toolkit-do-nothing-scripting %}) as an operator tool. It turns out to be just as good a teaching tool. Each day of the calendar now gets a `dayNN/teach.sh`, built on a small shared library, [`lib/do-nothing.sh`](https://github.com/abuxton/pihut-advent/blob/main/lib/do-nothing.sh). Every step is one of three kinds:

- **explain:** something to read
- **manual:** something you do with your hands, like "hold BOOTSEL and plug it in"
- **command:** a shell command, explained and shown before anything happens

```text
$ ./day01/teach.sh --list
Day 1 – Let's Get Started – execution order
  1. [explain]  What's in box #1
  2. [manual]   Seat the Pico in the breadboard
  3. [command]  Check you have Python 3
  ...
  7. [manual]   Enter BOOTSEL mode
  8. [command]  See the Pico appear as a drive
  9. [command]  Download the MicroPython firmware
 10. [command]  Check the file really is a UF2
 11. [command]  Flash it!
  ...
 22. [explain]  Day 1 recap
```

`--dry-run` prints the whole lesson, with explanations and commands, and runs nothing. That's ideal for reading over a coffee before touching the hardware. Run it with no flags and it walks through one step at a time. At each command you press `r` to run it, `m` to type it yourself in another terminal (the better choice if you actually want it to stick), `s` to skip, or `q` to quit. Quitting tells you the `--from N` to resume from. `--help` describes the lesson, the modes and the keys. It runs on the bash 3.2 that ships with macOS, so there's nothing extra to install.

The useful idea isn't the script, though. It's that "help me learn this" and "do this for me" are different requests, and it's worth saying which one you mean. Claude adapted straight away, and from tomorrow every day comes as code plus a lesson I drive myself.

## Things that tripped me up

**My own shell.** `mpremote fs ls` failed with `fs: error: unrecognized arguments: --sd`. I hadn't typed `--sd`. It turns out my zsh config defines `ls` as a *global* alias (`alias -g ls='colorls -h --sd -1'`), and global aliases expand anywhere on the line, not just as the first word. zsh quietly turned my command into `mpremote fs colorls -h --sd -1`. Writing `mpremote fs \ls` gets round it. The real fix is to make it a normal alias, which I suspect will also stop `docker image ls` misbehaving. The lesson scripts run in bash, so they were never affected.

**There's no `ps` on a microcontroller.** The Pico is either running your program or sitting at the `>>>` prompt. Plain `mpremote` connects without interrupting it, Ctrl+C stops it, Ctrl+D soft-resets it, and a `main.py` on the board runs at every boot until you `mpremote fs rm :main.py` it. Two catches: most other mpremote commands quietly send a Ctrl+C first, so running one stops your program, and `machine.Timer` callbacks keep running after Ctrl+C until you reset.

**Ejecting.** `diskutil eject /Volumes/RPI-RP2` works, but you rarely need it. Copy a `.uf2` onto the drive and the Pico reboots itself, which makes macOS complain that the disk wasn't ejected properly. That's harmless.

**`.gitignore` templates.** GitHub's Python template ignores `lib/`, which would have quietly left the lesson framework out of the repo. A `!lib/` line fixed it.

## What's next

Tomorrow's box has a red LED and a resistor, so it's time for real wiring on the breadboard, with the GP numbers on the [pinout](https://pico.pinout.xyz) finally meaning something. I'll add each day to [pihut-advent](https://github.com/abuxton/pihut-advent) as I go, and probably write up the more interesting days here.

If you have a Pico in a drawer somewhere, December is a good month to dig it out.

## References

- [The Pi Hut: Let it Glow daily guides](https://thepihut.com/pages/maker-advent-2023-guides)
- [Day 1: Let's Get Started](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-advent-calendar-day-1-lets-get-started)
- [abuxton/pihut-advent](https://github.com/abuxton/pihut-advent)
- [MicroPython for the Raspberry Pi Pico](https://micropython.org/download/RPI_PICO/)
- [mpremote documentation](https://docs.micropython.org/en/latest/reference/mpremote.html)
- [Pico pinout](https://pico.pinout.xyz)
- [Dan Slimmon: Do-nothing scripting, the key to gradual automation](https://blog.danslimmon.com/2019/07/15/do-nothing-scripting-the-key-to-gradual-automation/)
- [Building a DevOps / SRE Operator Toolkit with Do-Nothing Scripting]({% post_url 2026-10-23-devops-sre-operator-toolkit-do-nothing-scripting %})

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
