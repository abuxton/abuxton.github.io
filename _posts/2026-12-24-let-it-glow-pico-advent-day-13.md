---
layout: post
title: "Let it Glow, Day 13: There Is No Day 13, So I Got the Flipper Out"
date: 2026-12-24 09:00:00 +0000
categories: [hardware, learning]
tags: [raspberry-pi-pico, micropython, advent, christmas, do-nothing-scripting, claude-code, electronics, raspberry-pi, pihut, advent2026, lcd, flipper-zero, uart, usb-hid, mermaid]
mermaid: true
---

Right. Christmas Eve, and there's no box thirteen. [Day 12]({% post_url 2026-12-23-let-it-glow-pico-advent-day-12 %}) was the last one, and the guide said so with a sad face. But Day 12.5 left me with a screen that scrolls whatever I type at the laptop, and a laptop is a lot of kit to lug about just to say Merry Christmas. I've got a [Flipper Zero](https://flipper.net). It's got buttons, a screen and a keyboard, of sorts. So I thought about what else we could do, and thus came into being a Day 13.

My Flipper has sat in my day bag, played with for dog tags and RFID (radio-frequency identification), pointed at the occasional TV, and waiting for a [Flipper One](https://www.kickstarter.com/projects/flipper-devices/flipper-one) to join it.

It turned into two parts, because there are two ways to get a message from a Flipper to a Pico, it seems:

- **Day 13**, down five jumper wires pinched from the Day 11 box. No computer at all.
- **Day 13.5**, the Flipper pretends to be a USB keyboard and types Day 12.5's command for you, via my Ugreen docking station. (Why yes, it is Christmas!)

Same menu, different paths.

## Building a message on a Flipper

The Flipper runs JavaScript apps straight off its SD card. Drop a `.js` file into `SD Card/apps/Scripts/` with qFlipper and it turns up under Apps > Scripts. No compiling, no toolchain. Lovely stuff.

The catch is the keyboard. The Flipper's on-screen keyboard has letters, numbers and `_`, and that's your lot. No `!`, no `/`, not even a space. So the app builds the message in pieces, and the LCD (liquid crystal display) has two rows, so you pick which one each piece goes on:

| Menu | Does |
|---|---|
| Add words | the keyboard. `_` is a space; hold OK for a capital |
| Add picture or symbol | Day 12.5's eight emoticons, and `! ? . , ' - : &` |
| Send to the Pico (Day 13) or Type it (Day 13.5) | off it goes |
| Top or bottom row | which row the next piece goes on |
| Undo last piece | takes the last piece off the row you're on |
| Clear... | the top row, the bottom row, or both |
| Show the message | both rows on one screen |

The top of the menu tells you which row you're writing on, and how it ends. Pick `/tree`, then "Merry Christmas" off the keyboard, then `!`, and it glues them together with the spaces in the right places. `Hi` and `!` come out as `Hi!`, not `Hi !`.

It didn't start with all of that. The first version had one "Start the bottom row" button, and once you'd pressed it you were stuck down there for good. In my words at the time, "once set to bottom row can't return to top row". Hence the rows menu, and Clear growing a little menu of its own.

One oddity: the Flipper's JavaScript has no closures, so a function can't see any variables outside itself. Everything lives in one object called `app`, and every function gets handed it. It looks a bit odd if you're used to proper JavaScript. It works.

## Day 13: down the wire

The Pico has a UART (Universal Asynchronous Receiver-Transmitter) built in, which is a posh name for a serial port: one wire each way, with both ends agreeing on a speed, 115200 bits a second. The Flipper's got one on its GPIO (General Purpose Input/Output) header too. Cross the wires over, so each one's transmit goes to the other's receive, and they can talk.

```mermaid
flowchart LR
    F["Flipper Zero<br/>say.js"] -- "13 TX → GP1<br/>SAY Merry Christmas /tree" --> P["Pico<br/>scroller.py"]
    P -- "GP0 → 14 RX<br/>SAID" --> F
    P --> L["LCD"]
```

The conversation's about as short as they come:

```text
Flipper → Pico   SAY Merry Christmas /tree
Pico → Flipper   SAID
```

The Pico runs Day 12.5's scroller with an ear on the wire. When a line starting `SAY ` turns up, it saves it to `message.txt`, same as `say.sh` does, answers `SAID` and starts scrolling. Anything else is noise, and it ignores it. The Flipper waits two seconds for the answer and tells you if it never came.

### Power, and a rail

**Power's the bit to watch.** The Flipper can power the whole lot from its 5V pin. It has to be 5V, not the 3V3 pin next door: the LCD and the strand run off the Pico's VBUS, and 3V3 runs the Pico fine but leaves both of them dark. And **never** have the Flipper's 5V wire and the Pico's USB plugged in at the same time. That's two power supplies joined together, and one of them will lose.

Then there was a problem of space. The LCD's power was already in pin 40's lane, and so was the strand's. Adding the Flipper's 5V made three, which is a lot of wires to cram into one row of holes. My question was whether I could use the power rail down the side of the breadboard, and the fifth wire from the Day 11 box. You can. The rail's one long strip, so one jumper from VBUS onto it, and everything plugged into the rail is VBUS too. Only 5V goes on it, mind, because the temperature sensor's still on 3V3 and wouldn't thank you.

| Flipper | Pico | What for |
|---|---|---|
| 13 (TX) | GP1 (pin 2) | messages to the Pico |
| 14 (RX) | GP0 (pin 1) | the Pico's answer |
| 11 (GND) | GND (pin 38) | always |
| 1 (5V) | the + rail | power, only with the Pico's USB unplugged |

The fifth jumper goes from VBUS, pin 40, to the + rail, and the LCD's VCC and the strand's power move over onto the rail with it.

![Wiring diagram: the Flipper Zero's 18-pin GPIO header along its top edge, with wires to a Raspberry Pi Pico whose USB is crossed out, and a breadboard + rail to its right. Purple from the Pico's VBUS, pin 40, to the + rail. Red from Flipper pin 1 (5V) to the + rail, and two more red wires from the rail to the LCD's VCC and the strand's power. Black from 11 (GND) to GND, pin 38. Orange from 13 (TX) to GP1, pin 2, and yellow from 14 (RX) to GP0, pin 1, the two crossing over. Pin 9, 3V3, is marked 'not this one'](/assets/img/posts/let-it-glow-day-13/flipper-to-pico-wiring.svg){: width="700" height="420" }
_Step 8 of the lesson. The two in the middle cross over: the Flipper's TX goes to the Pico's RX, GP1, and its RX to the Pico's TX, GP0. Claude drew this one; I checked the Flipper's pin numbers against the real thing._

I tested the rail on the Pico's own USB first, then unplugged it and put the Flipper on. Then it's GPIO > 5V on GPIO > ON on the Flipper, and the Pico wakes up running off it.

![The Day 13 circuit on the desk mat: the breadboard and Pico with jumpers everywhere, the LCD lit blue reading 'Qwerty' and a tree, and the Flipper in the foreground on its GPIO menu with '5V on GPIO' set to ON](/assets/img/posts/let-it-glow-day-13/5v-on-gpio.jpeg){: width="450" height="600" }
_5V on GPIO, ON. No USB cable on the Pico: the Flipper's running the show. The LCD's still showing Day 13.5's message, from earlier._

Can the app switch that on for you? I asked. No. The Flipper's JavaScript can set pins, read them and do PWM (pulse-width modulation), but nothing in it turns on the 5V pin, so it stays a menu press. The app does at least ask "Is 5V on GPIO on?" when the Pico doesn't answer, because that'll be why.

![The Flipper on the desk, its screen showing '..xmas blinky /tree' across the top and 'Send to the Pico' highlighted, wired to the breadboard, with the LCD behind it scrolling the message](/assets/img/posts/let-it-glow-day-13/sent-down-the-wire.jpeg){: width="450" height="600" }
_Down the wire, no laptop. That's the old menu, with "Start the bottom row" in it, before I got stuck on the bottom row and the rows menu happened._

### Undo, and letting an agent drive

Sending worked. Undo and Clear didn't. As I put it at the time, "nothing happens on the flipper when I execute them from the menu".

So I plugged the Flipper into the Mac on USB, and Claude drove it. The Flipper has a command line (CLI) on its USB serial port, and from there you can copy files onto the SD card, start apps and press its buttons. It copied on a version of the app that writes a line to a log file at every step, pressed the buttons, and read the log back.

I find it really entertaining, watching an agent drive the Flipper's menus. The Flipper sat on the desk, the menus going up and down and OK by themselves, like a very small ghost had moved in for Christmas. (Come in and debug me better, man! IYKYK: if you know, you know.)

It wasn't all smooth, to be fair to the ghost. In the interest of honesty:

- One run tried to press buttons before the app had opened, so the presses went to the Flipper's main menu instead and opened Sub-GHz. Closed again, and the test script now checks the app's actually open before it touches a button.
- Its first logging code loaded the Flipper's storage module on every log line, and the Flipper doesn't let you load a module twice. The test app fell over on its second line.
- Running a script straight from the CLI and then breaking out of it crashed the Flipper, and it rebooted.

But once the logging worked, it found the bug in a couple of runs. Undo *was* working. The log showed the press arriving, the last piece coming off, and the menu's header being set to the shorter message. It just never showed. The Flipper doesn't redraw a menu that's already on the screen, so as far as my eyes were concerned, nothing happened. Undo and Clear now pop up a little screen to say what they did, "Undone" or "Cleared", and OK takes you back to the menu, which redraws properly on the way in.

The same set of runs tested the new rows menu: top row, bottom row, back to the top, clear each row, clear both, show the message and send it. The Pico answered `SAID` every time.

## Day 13.5: the Flipper as a keyboard

No wires this time. Take them out and pop them back in the Day 11 box, and turn 5V on GPIO off if it's still on from Day 13. The Pico and the Flipper both plug into the Mac, and the Flipper tells the Mac it's a USB keyboard. Build a message, click on a terminal, pick "Type it", and the Flipper presses Ctrl+C to stop the last scroll, waits a moment, and types:

```bash
./let-it-glow/day12.5/say.sh -- 'Merry Christmas /tree'
```

`say.sh` does what it always does. The Pico has no idea a Flipper was involved.

**A keyboard sends keys, not letters.** It says "the key next to L, with shift", and the computer works out what that means from the keyboard it thinks it's got. So the Flipper has to guess your layout. Get it wrong and your quotes come out as `@`. There's one line at the top of `type.js` to change it.

**The quotes matter.** To a shell, `&`, `|` and `!` are instructions, and a message with `|` in it is a pipe. So the message goes in single quotes, where the shell leaves everything alone. The one thing single quotes can't hold is a single quote, so `Don't` gets typed as `'Don'\''t'`: close the quotes, an escaped quote, open them again. It's ugly. The shell doesn't care.

### Step 8, and the Enter that never came

The lesson got me to step 8, "Type something from the Flipper", and the Flipper was, in my words at the time, "struggling to communicate through my mac with the pico".

Half of it was working perfectly, as it turned out. The Mac had taken the Flipper as a keyboard, the layout was right, and this landed in the terminal exactly as it should:

```bash
./let-it-glow/day12.5/say.sh -- '/tree /tree 66999999'
```

Why `66999999`? Because the Flipper's keyboard is driven by a thumbpad and it's awkward. This was proof of concept, and happily it's enough.

And then nothing. Just sat there at the prompt. The giveaway was `message.txt`, which `say.sh` writes before it goes anywhere near the Pico. It still said `Hello /smile`, from the test a few steps earlier. The command had been typed, and never entered.

The app used `println`, which types the line and presses Enter in one go, and the Enter wasn't landing. The fix was to split it up: type the line, wait 300 milliseconds, then press Enter as a key of its own.

```javascript
app.badusb.print(app.command + app.quote(app.message(app)), 10);
delay(300);                         // let the terminal catch up before Enter
app.badusb.press("ENTER");
```

New `type.js` on with qFlipper, qFlipper closed (the Flipper can't be a keyboard while qFlipper's hanging on to it), and go again. Worked first time.

![The Flipper Zero in its orange case, plugged in by USB, showing the app's menu: the message 'Qwerty' and a tree across the top, then 'Add picture or symbol', 'Type it' highlighted, and 'Start the bottom row'](/assets/img/posts/let-it-glow-day-13/type-it-on-the-flipper.jpeg){: width="450" height="600" }
_The message along the top, and "Type it" lined up. One press and it's off typing into the Mac._

![The desk from above: the Flipper on its USB cable at the top, the breadboard with the Pico and the strand's tangle of wires in the middle, and the LCD at the bottom right, lit blue, reading 'Qwerty' with a little tree after it](/assets/img/posts/let-it-glow-day-13/typed-from-the-flipper.jpeg){: width="450" height="600" }
_And there it is. Flipper to Mac, Mac to Pico, Pico to screen. No wires between the Flipper and the board, just two USB cables._

**It types into whatever window is in front.** It can't see your screen. Click on the right terminal first, or it'll Ctrl+C whatever you were doing and type a shell command into your email.

## A few things I learned

- **A Flipper on USB isn't a USB stick.** It doesn't show up in Finder. It's a serial port, `/dev/cu.usbmodemflip_` and its name, and qFlipper talks to it down that. Only one thing can have the port at a time, same as the Pico.
- **USB devices say what they are, and the computer believes them.** That's the whole trick of Day 13.5. It's also why you don't plug in a USB stick you found in a car park.

Well, that's it until I think of something else, which will probably be in Betwixmas. Have a good festive season, however and whatever you celebrate!

Everything's in [abuxton/pihut-advent](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow) if you're playing along, with a lesson for each day.

## References

- [abuxton/pihut-advent, Day 13](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day13), over serial
- [abuxton/pihut-advent, Day 13.5](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day13.5), as a keyboard
- [Let it Glow, Day 12: Dazzling Displays, and Somewhere to Put the Words]({% post_url 2026-12-23-let-it-glow-pico-advent-day-12 %}), where Day 12.5 came from
- [Flipper Zero docs: JavaScript](https://docs.flipper.net/zero/development/js)
- [Flipper Zero docs: command line](https://docs.flipper.net/zero/development/cli)
- [MicroPython docs: machine.UART](https://docs.micropython.org/en/latest/library/machine.UART.html)
- [Pico pinout](https://pico.pinout.xyz)

I wrote this with AI help. Claude Code wrote the Flipper scripts and the lessons, drew the wiring diagram, and drove the Flipper over USB to find the Undo bug. The wiring, the photos and the poking at buttons were mine.

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
