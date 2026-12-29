---
layout: post
title: "Let it Glow, Visualised: One Script From the Mac to the LED"
date: 2026-12-29 08:30:00 +0000
categories: [hardware, learning]
tags: [raspberry-pi-pico, micropython, advent, advent2026, pihut, electronics, raspberry-pi, mpremote, rp2040, claude-code]
---

<link rel="stylesheet" href="{{ '/assets/css/pico-visualised.css' | relative_url }}">
{% include pico-visualised/defs.svg %}

Right. The calendar's done, and [Day 13]({% post_url 2026-12-24-let-it-glow-pico-advent-day-13-ghost-of-christmas-present %}) was the encore. So here's the epilogue.

Every box in the series started the same way. Type a line like this, press Enter, and something on the breadboard does as it's told:

```bash
.venv/bin/python -m mpremote run let-it-glow/day02/01_light_led.py
```

That one's from [Day 2]({% post_url 2026-12-03-let-it-glow-pico-advent-day-2 %}), and it runs four lines of MicroPython:

```python
from machine import Pin
blockLED = Pin(14, Pin.OUT)
blockLED.value(1)
print("Block LED on!")
```

A red LED comes on and the terminal says so. It looks like magic. It isn't. It's a long run of small, boring, understandable steps, and I wanted to see every one of them.

The idea comes from [OS Visualized](https://os-visualized.vercel.app/), which takes one thing, like a system call or `count++`, and steps through it all the way down, one click at a time. I've pinched the format, not the design or the code. And the Pico makes a good subject for it, because it has no operating system at all. So what plays the part of the OS when there isn't one? MicroPython, mostly. We'll get there.

**How to read this.** Each section has a diagram and a **Next** button. Click through, or use the arrow keys once you've clicked a button. Every step names something real: a file, a command, a byte, a register or a pin. You don't need a Pico to follow along.

## 0. On the Mac: the venv

Before a single byte goes near the Pico, the Mac has to work out what `.venv/bin/python -m mpremote` even means. This is the bit that bit me on Day 2, when I moved the folder.

<div class="pv" data-pv>
<div class="pv-figure">{% include pico-visualised/venv.svg %}</div>
<ol class="pv-steps">
<li><strong>zsh reads the line.</strong> The first word, <code>.venv/bin/python</code>, has a slash in it, so zsh doesn't search <code>$PATH</code> at all. It runs that exact file, relative to where you're standing. (The lesson scripts <code>cd</code> to the repo's root first, so it's always there.)</li>
<li><strong>It's a symlink.</strong> <code>.venv/bin/python</code> points to <code>python3.15</code>, which points to <code>/opt/homebrew/opt/python@3.15/bin/python3.15</code>. The venv doesn't hold its own Python. It holds a signpost to Homebrew's.</li>
<li><strong>Python notices it's in a venv.</strong> On start-up it looks for <code>pyvenv.cfg</code> one folder up from the <code>bin</code> it was started from. It finds <code>home = /opt/homebrew/opt/python@3.15/bin</code> and <code>include-system-site-packages = false</code>, so <code>sys.prefix</code> becomes <code>.venv</code> and imports come from <code>.venv/lib/python3.15/site-packages</code>. That's most of what a venv is: a config file and a folder of packages.</li>
<li><strong><code>-m mpremote</code> finds the package.</strong> Python looks up a module called <code>mpremote</code>, finds mpremote 1.29.0 in site-packages, and runs its <code>__main__.py</code>. That hands <code>run let-it-glow/day02/01_light_led.py</code> to mpremote's command parser.</li>
<li><strong>Why not just type <code>mpremote</code>?</strong> There is a <code>.venv/bin/mpremote</code>, but it's a tiny script whose first line is <code>#!/Users/…/PiHut-advent/.venv/bin/python</code>. That's an absolute path, written by pip when mpremote was installed into the venv. Move the folder and it points at nothing, and you get Day 2's "bad interpreter". <code>python -m</code> never reads that line, so it keeps working.</li>
<li><strong>mpremote finds the Pico.</strong> You didn't say which port, so mpremote asks pyserial for every serial port, sorts them, and takes the first one with a USB vendor and product ID. The Pico running MicroPython reports <code>2E8A:0005</code> (Raspberry Pi's vendor ID, MicroPython's product ID) and shows up as <code>/dev/cu.usbmodem…</code>. mpremote opens it at 115200 baud, a number USB serial ignores, and takes an <strong>exclusive lock</strong>. That lock is the one-at-a-time rule: while one mpremote holds the port, another one can't have it.</li>
</ol>
</div>

## 1. Down the wire

The Pico appears to the Mac as a USB serial port (USB CDC, the communications device class, if you want the acronym). There are no files being copied here. mpremote just types at the Pico, very fast, using control characters. I'd assumed it was Ctrl-C, Ctrl-A, the script, then Ctrl-D to run it. Close, but [mpremote's source](https://github.com/micropython/micropython/tree/v1.29.0/tools/mpremote) has two extra steps.

<div class="pv" data-pv>
<div class="pv-figure">{% include pico-visualised/wire.svg %}</div>
<ol class="pv-steps">
<li><strong>Ctrl-C: stop whatever's running.</strong> mpremote sends <code>\r\x03</code>. If <code>main.py</code> was looping away, that interrupts it. Then it reads and throws away anything the Pico had already printed, so it starts with a clean slate.</li>
<li><strong>Ctrl-A: the raw REPL.</strong> mpremote sends <code>\r\x01</code> and waits for the Pico to reply <code>raw REPL; CTRL-B to exit</code> and a <code>&gt;</code> prompt. The raw REPL (read–eval–print loop) is the machine-friendly one: no echo, no <code>&gt;&gt;&gt;</code>, no auto-indent.</li>
<li><strong>Ctrl-D: a soft reset.</strong> This is the first command of the session, so mpremote sends <code>\x04</code> to start from scratch. The Pico prints <code>MPY: soft reboot</code>, wipes the heap and runs <code>boot.py</code> again. It doesn't run <code>main.py</code>, because it's in raw mode. Then it's back at the raw prompt.</li>
<li><strong>"Can we do raw paste?"</strong> mpremote sends <code>\x05A\x01</code>. The Pico answers <code>R\x01</code> (yes), then <code>80 00</code>, which is 128 as a little-endian number: the size of its flow-control window. It's half of a 256-byte buffer. Then a <code>\x01</code>, meaning "and the other half's free too".</li>
<li><strong>The script, 128 bytes at a time.</strong> All 418 bytes of <code>01_light_led.py</code> go down the wire, comments included. The Pico sends a <code>\x01</code> each time it has room for another 128, and mpremote waits for one before it sends more. No byte gets dropped because the Pico was busy.</li>
<li><strong>Ctrl-D: that's the lot.</strong> mpremote sends <code>\x04</code> for "end of data", and the Pico echoes <code>\x04</code> back to say it's got it. In plain raw mode Ctrl-D would mean "now run it". In raw-paste mode the Pico has already started on it, which is the next chapter.</li>
</ol>
</div>

## 2. On the Pico: the not-an-OS

On the Mac, plenty sits between your program and the hardware: a kernel, drivers, a file system, a scheduler. The Pico has none of that. When it powers up, there's the chip, the flash memory beside it, and whatever firmware you put there. On [Day 1]({% post_url 2026-12-01-let-it-glow-pico-advent-day-1 %}) that was MicroPython.

<div class="pv" data-pv>
<div class="pv-figure">{% include pico-visualised/firmware.svg %}</div>
<ol class="pv-steps">
<li><strong>Power on: the boot ROM.</strong> The RP2040 starts in 16 KB of ROM (read-only memory) that was fixed when the chip was made. It checks the BOOTSEL button first. Held down, it turns the Pico into the <code>RPI-RP2</code> USB drive from Day 1, waiting for a <code>.uf2</code> file (USB Flashing Format, Microsoft's drag-and-drop firmware format). Not held, it boots from flash, and falls back to the drive if there's nothing valid there.</li>
<li><strong>Flash: boot2, then the firmware.</strong> The first 256 bytes of flash are "boot2", which sets the flash chip up so code can run straight out of it (execute-in-place). Then the MicroPython firmware starts: the <code>.uf2</code> copied across on Day 1 (the repo keeps it as <code>firmware/RPI_PICO-20260824-v1.29.0.uf2</code>).</li>
<li><strong>MicroPython sets up house.</strong> In <code>ports/rp2/main.c</code> it carves the garbage-collected heap out of RAM, mounts the littlefs file system at <code>/</code>, runs <code>boot.py</code>, starts USB, runs <code>main.py</code> if there is one, and then sits in the REPL waiting for us. Apart from carving out the heap, it does all of that again on every soft reset (the heap is swept clean and reused, not carved again).</li>
<li><strong>So who does the OS's jobs?</strong> Memory: the garbage collector. Files: littlefs. Drivers: the <code>machine</code> module and the Pico SDK under it. A shell: the REPL. Scheduling: almost nobody. Your script runs on its own unless you ask <code>_thread</code> for the second core, and interrupts cut in when they need to. It's not an operating system, but it covers most of the jobs one would.</li>
</ol>
</div>

## 3. Compile, on the Pico

Here's a surprise. The Pico doesn't save your script and then compile it. In raw-paste mode, MicroPython's lexer reads straight from the USB stream, so lexing and parsing start while the bytes are still arriving. The compiler proper waits for the last byte. Nothing gets written to flash.

<div class="pv" data-pv>
<div class="pv-figure">{% include pico-visualised/compile.svg %}</div>
<ol class="pv-steps">
<li><strong>Bytes in.</strong> The raw-paste reader hands bytes to the lexer one at a time as they come off the USB, sending its <code>\x01</code> "more please" every 128.</li>
<li><strong>The lexer: bytes to tokens.</strong> <code>py/lexer.c</code> turns characters into tokens: <code>from</code>, <code>machine</code>, <code>import</code>, <code>Pin</code>, a newline, and so on. The comments vanish here, so they cost bytes on the wire but nothing on the Pico.</li>
<li><strong>The parser: tokens to a tree.</strong> <code>py/parse.c</code> builds a parse tree: an import, then an assignment whose right-hand side is a call to <code>Pin</code> with two arguments, and so on. Names like <code>blockLED</code> become interned strings called qstrs. Short string literals do too, up to 10 characters. <code>"Block LED on!"</code> is 13, so it gets a string object of its own on the heap.</li>
<li><strong>The compiler: tree to bytecode.</strong> <code>py/compile.c</code> walks the tree four times: to work out the names, then the stack size, then the code size, and finally to emit the bytecode through <code>py/emitbc.c</code>.</li>
<li><strong>Bytecode, ready to go.</strong> Out comes one small function object for the whole script: 47 bytes of bytecode, header and line numbers included. The parse tree is thrown away, and MicroPython calls the function.</li>
</ol>
</div>

And here's that bytecode. The Pico won't print it for you, so this comes from `mpy-cross` 1.29.0, the same compiler built to run on the Mac, run over the same file. The instructions match what the Pico runs. `mpy-tool` has swapped its table indexes for readable names; on the board those indexes differ, but the instructions don't.

```text
LOAD_CONST_SMALL_INT 0
LOAD_CONST_STRING Pin
BUILD_TUPLE 1
IMPORT_NAME machine
IMPORT_FROM Pin
STORE_NAME Pin
POP_TOP
LOAD_NAME Pin
LOAD_CONST_SMALL_INT 14
LOAD_NAME Pin
LOAD_ATTR OUT
CALL_FUNCTION 2
STORE_NAME blockLED
LOAD_NAME blockLED
LOAD_METHOD value
LOAD_CONST_SMALL_INT 1
CALL_METHOD 1
POP_TOP
LOAD_NAME print
LOAD_CONST_OBJ 'Block LED on!'
CALL_FUNCTION 1
POP_TOP
LOAD_CONST_NONE
RETURN_VALUE
```

You can see the four lines in there if you squint. `LOAD_CONST_OBJ` is the 13-character string getting its own object, as promised.

## 4. Run: from bytecode to a register

Now the virtual machine (VM) in `py/vm.c` works down that list. Most of it is shuffling names about. The interesting bit is where `Pin(14, Pin.OUT)` and `.value(1)` stop being Python and turn into writes to the chip's registers. Every address here is checked against the Pico SDK's RP2040 register headers.

<div class="pv" data-pv>
<div class="pv-figure">{% include pico-visualised/registers.svg %}</div>
<ol class="pv-steps">
<li><strong>Import.</strong> <code>IMPORT_NAME machine</code> doesn't read a file. <code>machine</code> is built into the firmware, written in C. <code>IMPORT_FROM Pin</code> pulls out the <code>Pin</code> class.</li>
<li><strong><code>Pin(14, Pin.OUT)</code> drops into C.</strong> <code>CALL_FUNCTION 2</code> lands in <code>mp_pin_make_new</code> in <code>ports/rp2/machine_pin.c</code>. Mode is OUT and there's no starting value, so it calls <code>mp_hal_pin_output(14)</code>.</li>
<li><strong>Make it an output.</strong> The Pico SDK's <code>gpio_set_dir(14, GPIO_OUT)</code> writes <code>0x4000</code> (bit 14) to <code>GPIO_OE_SET</code> at <code>0xd0000024</code>, in the block called SIO (single-cycle IO, the fast lane for driving GPIO, general-purpose input/output, pins). OE means output enable.</li>
<li><strong>Hand the pin to SIO.</strong> <code>gpio_set_function(14, GPIO_FUNC_SIO)</code> turns on the pad's input enable and turns off its output disable (pad register <code>0x4001c03c</code>). Then it writes <code>5</code> to <code>GPIO14_CTRL</code> at <code>0x40014074</code>, which tells the pin to take orders from SIO rather than from, say, I2C or PWM. Last, <code>gpio_set_pulls(14, 0, 0)</code> turns off both pull resistors, because no <code>pull=</code> was given. The pin is now an output, and still low (unless an earlier run left it high, since a soft reset doesn't touch it).</li>
<li><strong><code>.value(1)</code>: one store.</strong> <code>LOAD_METHOD value</code> and <code>CALL_METHOD 1</code> land in <code>machine_pin_value</code>, which passes straight on to <code>machine_pin_call</code>, which calls <code>gpio_put(14, 1)</code>. That writes <code>0x4000</code> to <code>GPIO_OUT_SET</code> at <code>0xd0000014</code>. One 32-bit write, and GP14 goes to 3.3 V.</li>
<li><strong>Why "SET" registers?</strong> Writing a 1 sets that bit and writing a 0 leaves it alone. So the Pico never has to read the register, change one bit and write it back, and the other 29 pins can't get trodden on along the way.</li>
</ol>
</div>

## 5. The pin and the circuit

That's the software done. Everything after that write is plain physics, and it's the Day 2 circuit: GP14 (physical pin 19), a 100 Ω resistor, the blocky red LED, and back to GND (physical pin 18). Here it is twice, as a schematic and as a simplified breadboard. The [Day 2 post]({% post_url 2026-12-03-let-it-glow-pico-advent-day-2 %}) has The Pi Hut's proper photo.

<div class="pv" data-pv>
<div class="pv-figure pv-pair">{% include pico-visualised/schematic.svg %}{% include pico-visualised/breadboard.svg %}</div>
<ol class="pv-steps">
<li><strong>GP14 is high.</strong> Physical pin 19 now sits at 3.3 V. In code it's <code>Pin(14)</code>; on the board it's pin 19. That catches everyone once.</li>
<li><strong>Through the resistor.</strong> The 100 Ω resistor shares a breadboard lane with the jumper from pin 19, and its other leg shares one with the LED's anode. About 1.3 V gets dropped across it.</li>
<li><strong>Through the LED.</strong> The red LED drops roughly 2.0 V. The anode (+) is the leg on the side with the text. Turn it round and nothing lights, and nothing breaks either.</li>
<li><strong>Back to GND, and it lights.</strong> The loop closes at pin 18. Ohm's law: (3.3 − 2.0) / 100 ≈ <strong>13 mA</strong>, the same figure as the Day 2 README. That's what's crawling round the wires.</li>
<li><strong>The paper maths, flagged as such.</strong> 13 mA is the sum on paper. The pin's drive strength resets to 4 mA, which is how much current the pad can supply while still meeting its voltage spec, not a hard limit. Ask for more and the pin's voltage sags a bit, so I'd expect the real current to be somewhat under 13 mA. Nobody's put a meter on it yet.</li>
</ol>
</div>

And here's a resistor you can swap. Same paper maths: 1.3 V divided by whatever you pick.

{% include pico-visualised/slider.html %}

## 6. And back up

The LED's lit, but the script isn't finished. There's still `print("Block LED on!")`, and that has to make the whole trip in reverse.

<div class="pv" data-pv>
<div class="pv-figure">{% include pico-visualised/back.svg %}</div>
<ol class="pv-steps">
<li><strong><code>print</code> goes out over USB.</strong> The VM calls <code>print</code>, which writes to stdout. On the Pico, stdout goes out through the USB serial port (<code>mp_usbd_cdc_tx_strn</code>, if you're following along in the source), back up the cable to <code>/dev/cu.usbmodem…</code>.</li>
<li><strong>Two end markers.</strong> The script finishes and the Pico sends <code>\x04</code> for "end of output", then <code>\x04</code> again for "end of errors". There weren't any errors, so the second part is empty. mpremote has been reading up to each <code>\x04</code>, printing what it gets, and you see <code>Block LED on!</code> in the terminal.</li>
<li><strong>Ctrl-B, and let go.</strong> mpremote sends <code>\r\x02</code> to put the Pico back in the friendly REPL, closes the port and drops its lock. The next mpremote can have it now.</li>
<li><strong>The LED stays on.</strong> Nothing told GP14 to go low, so it doesn't. Pins keep their last state, which is why Day 2's fade script tidies up after itself. The loop's closed: one line typed on the Mac, one red light on the desk, and every step in between has a name.</li>
</ol>
</div>

## What's not in here (yet)

This is the first version, and it only follows the one script. The later boxes each brought a new idea that deserves the same treatment:

- PIO (programmable I/O) state machines timing the addressable LEDs ([Day 6]({% post_url 2026-12-11-let-it-glow-pico-advent-day-6 %}), [Day 8]({% post_url 2026-12-15-let-it-glow-pico-advent-day-8 %}), [Day 10]({% post_url 2026-12-19-let-it-glow-pico-advent-day-10 %}))
- I2C (inter-integrated circuit, a two-wire bus) talking to the temperature sensor ([Day 9]({% post_url 2026-12-17-let-it-glow-pico-advent-day-9 %}))
- Interrupts and the BOOTSEL stop button (Day 10)
- The membrane keypad and its pull-downs ([Day 11]({% post_url 2026-12-21-let-it-glow-pico-advent-day-11 %}))
- The I2C LCD ([Day 12]({% post_url 2026-12-23-let-it-glow-pico-advent-day-12 %}))

I've also left out an in-browser Pico emulator. [rp2040js](https://github.com/wokwi/rp2040js) could run the real firmware and show the register flip live, which is lovely, but it's a whole app. That's version 2 territory.

## Where the facts came from

Every step above is checked against source, not memory:

- **mpremote 1.29.0**, as installed in the repo's `.venv`: `transport_serial.py` for the Ctrl-C, Ctrl-A and Ctrl-D handshake, the raw-paste exchange and the exclusive lock; `commands.py` for picking the port.
- **MicroPython v1.29.0**: `shared/runtime/pyexec.c` for raw paste and the 256-byte buffer; `ports/rp2/main.c` for the boot order; `ports/rp2/machine_pin.c` and `ports/rp2/mphalport.h` for `Pin`; `py/parse.c` for the 10-character string rule; `py/emit.h` for the four compiler passes.
- **Pico SDK** (the version MicroPython 1.29.0 pins): `hardware/gpio.h` and `gpio.c`, plus the RP2040 register headers for every address and the 4 mA drive default.
- **The bytecode**: `mpy-cross` 1.29.0 and `tools/mpy-tool.py -d`.
- **The circuit**: the Day 2 README in [abuxton/pihut-advent](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day02).

If you spot a step that's wrong, tell me and I'll fix it.

## References

- [OS Visualized](https://os-visualized.vercel.app/), the inspiration for the format
- [abuxton/pihut-advent, Day 2](https://github.com/abuxton/pihut-advent/tree/main/let-it-glow/day02)
- [Let it Glow, Day 1]({% post_url 2026-12-01-let-it-glow-pico-advent-day-1 %}) and [Day 2]({% post_url 2026-12-03-let-it-glow-pico-advent-day-2 %})
- [MicroPython docs: mpremote](https://docs.micropython.org/en/latest/reference/mpremote.html), including the raw REPL and raw-paste mode
- [MicroPython v1.29.0 source](https://github.com/micropython/micropython/tree/v1.29.0)
- [Pico SDK: hardware_gpio](https://github.com/raspberrypi/pico-sdk/tree/master/src/rp2_common/hardware_gpio)
- [RP2040 datasheet](https://datasheets.raspberrypi.com/rp2040/rp2040-datasheet.pdf)
- [Pico pinout](https://pico.pinout.xyz)

I wrote this with AI help. The idea and the OS Visualized inspiration were mine. Claude Code read the mpremote, MicroPython and Pico SDK source, compiled the script with `mpy-cross` to get the real bytecode, and drew the diagrams and the step-through.

<script src="{{ '/assets/js/pico-visualised.js' | relative_url }}" defer></script>

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
