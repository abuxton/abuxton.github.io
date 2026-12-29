---
layout: post
title: "Let it Glow, Day 12: Dazzling Displays, and Somewhere to Put the Words"
date: 2026-12-23 09:00:00 +0000
categories: [hardware, learning]
tags: [raspberry-pi-pico, micropython, advent, christmas, do-nothing-scripting, claude-code, electronics, raspberry-pi, pihut, advent2026, lcd, i2c, mermaid]
mermaid: true
---

Right. Box twelve, the 23rd of December, and the last one. [Day 11]({% post_url 2026-12-21-let-it-glow-pico-advent-day-11 %}) gave me a keypad held in by friction and hope, and a present list that could only print to my terminal. Day 12 gives me a screen. Somewhere to put the words, at last.

It's not the only advent calendar on the go round here, mind.

![A LEGO Star Wars advent calendar on a shelf against a white wall, most of its doors torn open, with a row of tiny LEGO spaceships lined up along the top of the box](/assets/img/posts/let-it-glow-day-12/the-other-advent-calendar.jpeg){: width="600" height="450" }
_The other advent calendar. The Star Wars one is going well, thanks for asking. It's got a few more doors to go than this one._

## What's in box twelve

- A 16×2 LCD: two rows of sixteen characters, with a little board soldered on the back
- Four male-to-female jumper wires

![Box twelve open on a white shelf, the LCD still in its plastic bag inside. Behind it, the breadboard still has the Day 11 keypad plugged in, with the keypad lying flat in front, and the rest of the calendar's boxes are stacked in their drawer at the back](/assets/img/posts/let-it-glow-day-12/box-twelve-and-the-keypad.jpeg){: width="450" height="600" }
_Box twelve, opened. The LCD's still in its bag, and the Day 11 keypad is still plugged in, enjoying its last few minutes on the board._

The board on the back is the clever bit. It's called a backpack. It's got a tiny blue screw for the contrast and a black jumper on two pins for the backlight, and you need both.

## The theory, with a brew

**Why the backpack?** A bare LCD wants about ten wires. Ten. On a breadboard that's already got fairy lights wrapped round it like a Christmas tree in a pub. The backpack is an I2C chip that takes the two wires from [Day 9]({% post_url 2026-12-17-let-it-glow-pico-advent-day-9 %}), SDA and SCL, and drives all ten for you. Four jumpers instead of ten. Lovely stuff.

**Two devices, one bus.** The temperature sensor comes back today, and it shares those same two wires with the screen. That works because everything on an I2C bus has an address, and only answers to its own. The LCD is `0x27`; the sensor is `0x38`. The Pico shouts a name down the wire and the right one puts its hand up.

```mermaid
flowchart LR
    P["Pico<br/>GP14 SDA, GP15 SCL"] --- B(("I2C bus"))
    B --- L["LCD backpack<br/>0x27"]
    B --- S["temperature sensor<br/>0x38"]
```

Some backpacks come as `0x3F` instead, so the first thing the lesson does is scan the bus and name what answers:

```text
0x27 - LCD backpack
0x38 - temperature sensor
```

**A library again.** Like the sensor on Day 9, someone else has already done the hard bit, bless them. Two files, `lcd_api.py` (what to say to the LCD) and `pico_i2c_lcd.py` (how to say it over I2C), from [T-622/RPI-PICO-I2C-LCD](https://github.com/T-622/RPI-PICO-I2C-LCD). The guide has you copy and paste them into Thonny. The lesson downloads a pinned copy and `mpremote cp`s them across instead, same as Day 9. After that it's this:

```python
i2c = I2C(1, sda=Pin(14), scl=Pin(15), freq=400000)
lcd = I2cLcd(i2c, 0x27, 2, 16)   # address, rows, columns
lcd.putstr("Hello, World!")
```

The guide describes the library as "Marvellous!", and I'm not going to argue.

## Building it

The keypad comes out. I won't miss it. The block LED goes back in its box. The strand stays where it is, still on VBUS, GP2 and GND. The temperature sensor comes back from Day 9, top left, waffle side facing you. Then the LCD's four wires, female ends on the backpack:

```text
LCD backpack

GND ──► GND     (pin 38)
VCC ──► VBUS    (pin 40)   5 V, next to the strand's wire
SDA ──► GP14    (pin 19)
SCL ──► GP15    (pin 20)

temperature sensor (waffle side facing you)

1 ──► 3V3 OUT (pin 36)   NOT VBUS
2 ──► GP14    (pin 19)   same lane as the LCD's SDA
3 ──► GND     (pin 18)
4 ──► GP15    (pin 20)   same lane as the LCD's SCL

strand: unchanged from Day 10
```

![Breadboard diagram of the complete Day 12 circuit: the blue temperature sensor top left, the strand's three wires at the top right with an arrow labelled 'Striped wire!', and the 16x2 LCD off the bottom right, its GND, VCC, SDA and SCL jumpers looping back to the Pico, with SDA and SCL meeting the sensor's wires at pins 19 and 20](https://cdn.shopify.com/s/files/1/0176/3274/files/Day_12_complete_blog.jpg?v=1702340017){: width="600" height="854" }
_The finished circuit. The guide says "We really recommend triple-checking everything!", and after Day 7 and Day 11 I'm in no position to disagree. Image: [The Pi Hut, Let it Glow Day 12: Dazzling Displays](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-12-dazzling-displays)._

The one to watch: **the LCD wants 5 V and the sensor wants 3.3 V.** Two power wires, right next to each other, going to different pins. Swap them and you'll have a bad day, and so will the sensor.

And it's fiddly. Fiddly wires, and more wiring chaos than the Gremlins loose in a RadioShack, and that's *with* the backpack on the LCD. Without it you'd be finding homes for a load more on a board that's already rammed. On [Day 10]({% post_url 2026-12-19-let-it-glow-pico-advent-day-10 %}) my desk looked like Kingston Falls. Today the Gremlins have got into the electronics shop.

![The finished Day 12 circuit on a Linux-commands mouse mat: the breadboard with the temperature sensor at the left and the Pico in the middle, a tangle of red, orange, yellow, black and white jumpers looping over the top, the LED strand glowing blue as it winds round the mat, and the LCD propped at the right reading 'Strand colour: Blue'](/assets/img/posts/let-it-glow-day-12/strand-colour-blue.jpeg){: width="450" height="600" }
_Activity 7 working: the strand's blue, and the screen says so. Count the jumpers. Go on._

### Contrast, or a row of white blocks

Power it up and the backlight comes on. Don't get excited. That doesn't mean you'll see anything. If the contrast is off you get either nothing at all or a top row of solid white blocks. The fix is the little blue screw on the back: turn it slowly, a bit at a time, usually clockwise, with some text on the screen so you can see when it appears. The guide says it's delicate and stops at both ends, so don't force it.

## The code

Nine activities from the guide:

| Script | What it does | New idea |
|---|---|---|
| `01_hello.py` | "Hello, World!", and set the contrast | `I2cLcd`, `putstr()` |
| `02_everything.py` | A tour of the library | `move_to()`, backlight, cursors |
| `03_counter.py` | A counter that flickers | `clear()` |
| `04_better_counter.py` | A counter that doesn't | only write what changes |
| `05_environment.py` | Live temperature and humidity | fixed-width numbers |
| `06_high_low.py` | Current, lowest and highest | tracking a min and max |
| `07_strand_colours.py` | The LCD names the strand's colour | a list to fix a dictionary's order |
| `08_random_colour.py` | Random colours and their RGB values | `random.randint()` |
| `09_scrolling.py` | Scrolling text | slices |

**Rows and columns.** `move_to(column, row)` puts the cursor somewhere, counting from 0: columns 0 to 15, rows 0 and 1. `putstr()` writes from there. Write past column 15 and it wraps onto the next row, which the everything script shows you on purpose.

**Writing doesn't rub out.** This is the whole day, really. The screen keeps whatever's on it until something writes over it. Activity 3 gets round that by calling `clear()` every second and redrawing, and it flickers like a dodgy strip light. Activity 4 writes `Count: ` once and then only rewrites the number:

```python
lcd.putstr("Count: ")
for i in range(500):
    lcd.move_to(7, 0)       # just after "Count: "
    lcd.putstr(str(i))
```

No clear, no flicker. That's fine for a counter that only goes up, because each number is at least as long as the last. Temperatures go down, though. The guide warns you: drop from 10.1 to 9.9 and you get `9.91`, because the old `1` is still sat at the end. Its answer is to clear the screen. The lesson's answer is to make every number the same width:

```python
lcd.putstr("{:5.1f}".format(21.4))   # " 21.4": always 5 characters, spaces in front
```

Five characters every time, so the new number always covers the old one. Boring. Works.

**Lowest and highest.** Activity 6 takes the first reading as both the low and the high, then checks every new one with `<` and `>`. Only a new record gets rewritten. The quickest way to test the high is to breathe on the sensor, as on Day 9.

**Naming the colours.** Activity 7 brings the strand in: a dictionary of colour names to colours, the strand shows one, and the screen says which. The guide points out that a dictionary doesn't promise to keep things in order. So the lesson loops over a list of names instead, and asks the dictionary for each colour as it goes.

**Random colours.** Activity 8 picks three random numbers from 0 to 255 every five seconds, shows the colour on the strand and its R, G and B on the screen. The guide's recap calls it "Our usual re-use of your newfound knowledge (hello there random!)". The lesson sends a fifth of each value to the strand so you've still got your eyesight on Boxing Day, same as Day 10. The screen still shows the full numbers.

**Scrolling.** Activity 9 shows the first sixteen characters, `text[:16]`, then moves the first character to the end, `text[1:] + text[0]`, and shows it again. Do that every half a second and the message slides left. Sixteen spaces on the end leave a gap before it comes back round.

**The stop button.** Still there, still satisfying. Everything that loops stops on BOOTSEL as well as Ctrl+C, and clears the screen on the way out.

### Extras

- **`00_i2c_scan.py`:** scans the bus and names what it finds, and if only one device answers, it tells you which one to go and check.
- **`10_custom_chars.py`:** draw your own characters. Every character on the screen is a grid of dots, 5 wide and 8 tall. `custom_char(slot, rows)` stores one of your own in one of eight slots, as eight numbers, one per row of dots:

  ```python
  TREE = [0b00100,
          0b01110,
          0b00100,
          0b01110,
          0b11111,
          0b01110,
          0b11111,
          0b00100]
  lcd.custom_char(0, TREE)
  lcd.putstr(chr(0) + " Let it Glow! " + chr(0))
  ```

  Squint at the ones and you can see the tree. A snowflake and a present get the same treatment. Snow falls at random on the bottom row and the strand twinkles warm white.

- **`11_christmas_countdown.py`:** a countdown to Christmas, to the second. The catch is the Pico doesn't know what day it is. Its clock starts at 2021 every time it powers up. The lesson runs `mpremote rtc --set` first, which copies the time from the computer onto it. Then `time.mktime()` turns Christmas into a number of seconds, and `divmod()` splits what's left into days, hours, minutes and seconds:

  ```text
  Christmas in:
    1d 14h 03m 22s
  ```

  The bottom row is rewritten every second at a fixed width, activity 4's trick again. Candy cane on the strand, and on Christmas Day itself it says Merry Christmas and the strand goes rainbow.

## Bonus: Day 12.5, say it on the screen

Twelve boxes, and I wasn't quite done. Activity 9's scrolling text is great, but the message is baked into the code, and changing it means editing Python. I wanted to type something at the keyboard and have it scroll across the screen, with the Day 12 pictures in it. Obviously. So I asked for a bonus.

So there's a Day 12.5. It comes in two halves, because the Pico can't see my keyboard:

- **`say.sh`** runs on the laptop. It asks for a message, saves it to a file, `mpremote cp`s that across to the Pico as `message.txt`, and starts the scroller.
- **`scroller.py`** runs on the Pico. It opens `message.txt`, swaps the emoticons in, and scrolls it.

```bash
./let-it-glow/day12.5/say.sh "Merry Christmas /tree|from the Pico /smile"
```

Or run it with no message and it asks you. My first go, the classic:

![A photo of the laptop screen mid-lesson: step 7 lists the emoticons, /tree to /smile, and step 8 has run say.sh, which lists them again and waits at 'Your message:' with '/tree this is a test! /star' typed in](/assets/img/posts/let-it-glow-day-12/say-sh-in-the-lesson.jpeg){: width="450" height="600" }
_Steps 7 and 8 of the lesson. The emoticon list, then `Your message: /tree this is a test! /star`. Every first message is a test message. It's the law._

The file's the clever bit, if any of it is. The Pico's got a little filesystem, like a tiny USB stick, and that's where the libraries went on Days 9 and 12. A text file goes on the same way, and `open("message.txt")` reads it just like Python on the laptop would. New words, no new code.

**Emoticons.** Type a slash and a name and you get a picture. The LCD only has eight slots for home-made characters, so there are eight: Day 12's `/tree`, `/snow` and `/present`, plus `/star`, `/bell`, `/heart`, `/cane` and `/smile`. `/gift` and `/snowflake` work too, and `//` gets you a plain slash for anyone who wants to scroll a file path at their family. The swapping is a loop over the characters: see a `/`, collect the letters after it, and if they spell a name on the list, put in that picture instead.

```python
EMOTICONS = {
    "tree":  [0b00100, 0b01110, 0b00100, 0b01110, 0b11111, 0b01110, 0b11111, 0b00100],
    "heart": [0b00000, 0b01010, 0b11111, 0b11111, 0b01110, 0b00100, 0b00000, 0b00000],
    # ...and six more
}
```

`say.sh --emoticons` lists them by reading that dictionary straight out of `scroller.py`, so if you draw your own, the list keeps up.

![The LCD propped at the edge of the desk mat, lit blue, with a row of the little home-made emoticons across it, and the breadboard and its jumpers behind](/assets/img/posts/let-it-glow-day-12/emoticons-on-the-lcd.jpeg){: width="311" height="553" }
_The emoticons on the real thing. Tiny, five dots wide, and very pleased with themselves._

A few other bits:

- **Two rows.** A `|` splits the message: top row before it, bottom row after. A row that fits sits still in the middle; a longer one scrolls.
- **Plain English only.** The screen's built-in font is letters, numbers and punctuation, plus your eight pictures. A `£` or a phone emoji comes out as `?`.
- **No computer needed.** MicroPython runs a file called `main.py` every time the Pico powers up. Copy the scroller on as `main.py`, and it'll show your message from any USB plug. `say.sh --save-only` changes the message while it's installed, and the lesson has a step to take it off again. Do that before the next project, or it'll start every time you plug the Pico in.

### Will it run off a battery pack?

The first thing I asked once it worked: can I just plug the Pico into a micro USB battery pack, and it'll run the lights and the message? And is the USB power self-regulating?

**Yes, once it's `main.py`.** The pack powers the Pico, MicroPython runs `main.py` at power-up, and off it goes. Message, twinkle, the lot. No laptop.

![The breadboard and the LCD on a white shelf, away from the desk, with a single black USB cable running off to the right to the battery pack. The screen is lit blue, scrolling part of 'a Blinky New Year' on the top row with the emoticons along the bottom](/assets/img/posts/let-it-glow-day-12/on-battery-power.jpeg){: width="553" height="311" }
_Off the desk, onto a shelf, and running off a battery pack. No laptop in sight. "...and a Blinky New Year" on its way round the top row._

**And it's regulated, twice.** The pack puts out a regulated 5 V, because that's what USB is. Then the Pico has its own regulator on board, which turns that into a steady 3.3 V for its chip and the 3V3 OUT pin, so the sensor and the GPIO pins are looked after. The strand and the LCD are on VBUS, pin 40, which is the USB 5 V passed straight through. The Pico doesn't regulate that, but it doesn't need to: the pack already has, same as the laptop does.

**The catch is it doesn't draw enough.** Roughly 25 mA for the Pico, 20 to 30 for the backlight, and a few each for the LEDs, because the twinkle never goes past 40. Call it 60 to 100 mA all in. Plenty of power banks decide nothing's plugged in below about 100 mA and switch themselves off after half a minute. So if the screen goes dark, blame the pack, not the code. Some have a low-power mode for exactly this, often a double press of the button. The flip side: a 10,000 mAh pack should keep it going for well over a day.

A couple more:

- **Any micro USB cable will do**, even a charge-only one. Nothing needs to talk to the Pico.
- **BOOTSEL still stops it**, and it stays stopped until you unplug it and plug it back in. Don't hold BOOTSEL while plugging in, though: that's firmware mode.
- **New message?** Back on the laptop, `say.sh --save-only "..."`. mpremote stops `main.py` to make the change.

It's in [`let-it-glow/day12.5`](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day12.5), with a lesson like every other day.

There were other things I thought of to extend even this little addition. ( random line from a text file, randomise the lights on power, just for example) I could keep going; the one thing this fun little kit has done is light a very big creative spark for electronics; it was smouldering interest before. 

- Something I was looking at during lockdown (yes, that long ago!) but was limited by funds and space, but now realise I can proxy reducing the need for both until I have them. [https://github.com/abuxton/mc-loom-sim](https://github.com/abuxton/mc-loom-sim)
- A thing that amuses me, so I thought to build. [https://github.com/abuxton/my-social-meter](https://github.com/abuxton/my-social-meter)
- I'm the Big generation. And with the new emergence of A.I., why would I not consider this [https://github.com/abuxton/my-zoltar](https://github.com/abuxton/my-zoltar)
- Apple is bringing one of the books that formed my adult life to TV, and across social media I fell down a rabbit hole of cyberdecks. So of course I crossed the two in ideation [https://github.com/abuxton/my-cyber-books](https://github.com/abuxton/my-cyber-books)

But those are for you, the reader, to keep an eye on or await 2027 updates to this space and see...

## That's it for the calendar

Fiddly wires aside, it was a fun day. And unlike a certain keypad, the screen's a proper, reusable component. It's going on the pile.

The guide signs off with "That's it folks, it's the end of Let it Glow :(", and explains it's twelve days, not twenty-five, to keep it affordable. Twelve boxes, then:

1. [Day 1]({% post_url 2026-12-01-let-it-glow-pico-advent-day-1 %}): the Pico, and getting started
2. [Day 2]({% post_url 2026-12-03-let-it-glow-pico-advent-day-2 %}): one LED, one resistor
3. [Day 3]({% post_url 2026-12-05-let-it-glow-pico-advent-day-3 %}): two buttons
4. [Day 4]({% post_url 2026-12-07-let-it-glow-pico-advent-day-4 %}): a bar graph
5. [Day 5]({% post_url 2026-12-09-let-it-glow-pico-advent-day-5 %}): DIP switches
6. [Day 6]({% post_url 2026-12-11-let-it-glow-pico-advent-day-6 %}): RGB LEDs
7. [Day 7]({% post_url 2026-12-13-let-it-glow-pico-advent-day-7 %}): a slider
8. [Day 8]({% post_url 2026-12-15-let-it-glow-pico-advent-day-8 %}): a ring of twelve
9. [Day 9]({% post_url 2026-12-17-let-it-glow-pico-advent-day-9 %}): a temperature sensor
10. [Day 10]({% post_url 2026-12-19-let-it-glow-pico-advent-day-10 %}): a strand of fifteen
11. [Day 11]({% post_url 2026-12-21-let-it-glow-pico-advent-day-11 %}): a keypad
12. Day 12: a screen, and half a day more to type on it

And the repo's already got room for The Pi Hut's other Pico calendar, 2022's [12 Projects of Codemas](https://thepihut.com/pages/maker-advent-2022-guides), which has its own folder waiting for next December.

The guide's last line is "Have a Merry Blinkmas and a Blinky New Year, from everyone at The Pi Hut!" I've let worse puns go this month. Not many, mind.

Everything's in [abuxton/pihut-advent](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day12) if you're playing along. Put the kettle on, and Merry Christmas.

**Update, 29th of December:** the series now has an epilogue. [Let it Glow, Visualised]({% post_url 2026-12-29-let-it-glow-pico-visualized %}) follows one script from the Mac to the LED, one click at a time.

## References

- [The Pi Hut: Day 12 – Dazzling Displays](https://thepihut.com/blogs/raspberry-pi-tutorials/let-it-glow-maker-advent-calendar-day-12-dazzling-displays)
- [abuxton/pihut-advent, Day 12](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day12)
- [abuxton/pihut-advent, Day 12.5](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day12.5), the bonus
- [T-622/RPI-PICO-I2C-LCD](https://github.com/T-622/RPI-PICO-I2C-LCD), the LCD library
- [MicroPython docs: machine.I2C](https://docs.micropython.org/en/latest/library/machine.I2C.html)
- [mpremote docs](https://docs.micropython.org/en/latest/reference/mpremote.html)
- [Let it Glow, Day 11: Merry Membrane, and a Passcode for the Presents]({% post_url 2026-12-21-let-it-glow-pico-advent-day-11 %})
- [Let it Glow, Day 9: Ice Cold Coding, and a Library That Moved On]({% post_url 2026-12-17-let-it-glow-pico-advent-day-9 %})
- [Pico pinout](https://pico.pinout.xyz)

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
