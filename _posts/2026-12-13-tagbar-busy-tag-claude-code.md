---
layout: post
title: "TagBar: Replacing the Busy Tag App With My Own, Built With Claude Code"
date: 2026-12-13 09:00:00 +0000
categories: [development, hardware]
tags: [busy-tag, macos, swift, swiftui, homebrew, esp32, firmware, claude-code, status-light, agents]
image:
  path: /assets/img/posts/tagbar-busy-tag/Screenshot-final-ui.png
  alt: The TagBar panel, with status buttons, colour swatches, pictures on the tag and automation settings
---

I have a [Busy Tag](https://www.busytag.com) on my desk. It's a little USB status light, about the size of a matchbox, with a 240 × 280 colour screen and seven LEDs round the edge. The idea is simple: it goes red when you're busy, so people stop leaning over your shoulder mid-meeting. The hardware is lovely. The app that drives it is, to put it politely, a bit rubbish, and the command line tool works but is clunky enough that I never reach for it.

So on Wednesday morning I plugged it in, installed [`busytag-cli`](https://github.com/busy-tag/busytag-cli) from Homebrew, and asked [Claude Code](https://claude.com/claude-code) for something better: a local app, easy to change the colour, put words on it, copy pictures to it, and hook it into my Mac, my calendar and my notifications. About a morning later I had [TagBar](https://github.com/abuxton/my-busytag-cli), a native menu bar app and `tag` command, released as [v0.1.0](https://github.com/abuxton/my-busytag-cli/releases/tag/v0.1.0) and installable from its own Homebrew tap. Getting there took a frozen tag, a red herring, a firmware upgrade and a second tag I'd forgotten I'd plugged in.

This is how that went, including the bits that went wrong, which were the interesting bits.

![Claude Code in the terminal on the left, the TagBar panel in the middle, and the project tree underneath](/assets/img/posts/tagbar-busy-tag/Screenshot2-dev-desktop.png)
_The working view by the end: the Claude Code session, TagBar itself, and the project tree in the terminal underneath._

## Look before you build

The first thing Claude did was not write any code. It read the [Busy Tag documentation](https://busy-tag.github.io) ([source](https://github.com/busy-tag/busy-tag.github.io)) and went through the [busy-tag GitHub organisation](https://github.com/busy-tag): the [Python examples](https://github.com/busy-tag/busytag-python-examples), the C# [busytag-lib](https://github.com/busy-tag/busytag-lib) that the official app and CLI are built on, and a pile of older widget repos. Then it talked to the tag directly over serial with a few read-only commands to see what it actually said back.

That turned up four things that shaped everything after:

- **It's just a serial port.** The tag shows up as a USB serial device and speaks AT commands, the same style as an old modem. `AT+SC=127,FF0000` turns all seven LEDs red, `AT+SP=def.png` shows a picture, `AT+UF=name,size` uploads one. The [AT command manual](https://busy-tag.github.io/hardware) is decent.
- **It can't draw text.** There's no "show these words" command. If you want "In a meeting" on the screen, you draw it on the Mac as a 240 × 280 picture, upload it, and show it.
- **Mine was on old firmware.** Version 1.0, from May 2024. It also mounts as a tiny USB drive. Busy Tag's own examples describe 1.x as the old way of doing things. File that one away.
- **macOS won't let one app read another app's notifications.** That's a good privacy rule and a bit of a blow to my plan.

The last one changed what "notifications" meant. Instead of reading them, TagBar gets told things: there's a small HTTP API on `127.0.0.1` and a `tag` command on top, so anything that can run a command can flash the tag. It also watches for the obvious "I'm busy" signals the Mac can see without snooping: calendar meetings, and whether the microphone or camera is in use.

## Why Swift, and how it fits together

I hadn't picked a language, so Claude did and said why: native Swift and SwiftUI, as a menu bar app. A calendar integration wants Apple's EventKit, which brings in any calendar macOS already knows about, Google included, without a Google API key in sight. Mic and camera detection come from CoreAudio and CoreMediaIO, which can tell you a device is in use without needing permission to listen. And a native app means no Python runtime or Electron to drag along for a thing that sits in the menu bar all day.

A few ideas from the design are worth pulling out:

- **Status cards are drawn on the Mac.** A big emoji, a title, a smaller line underneath, in the LED colour. The tag just displays a PNG.
- **Uploads are named after their contents.** Each card becomes `tbXXXXXX.png`, where the X's come from a hash of what's on it. Go back to "Busy" and it's already on the tag, so it shows instantly.
- **Something has to decide what wins.** An alert beats a call or meeting, which beats the focus timer, which beats whatever status I picked. If I choose a status myself in the middle of a meeting, mine sticks until that meeting ends, then automatic switching takes over again.

## Then it froze

The first time TagBar tried to put a status card on the tag, the tag stopped answering. Completely. Not even the vendor CLI could get a word out of it.

Claude's first theory was the DTR line: a serial control signal that Python's serial library sets and its Swift code didn't. Plausible, so it wrote a little C helper to set it. Still nothing. So it wrote a tiny standalone probe, and that showed the tag answering perfectly well *without* DTR once it had been unplugged and replugged. Red herring. The tag had simply hung, and the helper got deleted again later.

The real answer was in the vendor's C# library. On firmware below 2.0, it doesn't send pictures over serial at all. It writes them onto that little USB drive and only uses serial to say "show this one". When it does fall back to serial on old firmware, it sends 128 bytes at a time, because the old firmware's USB buffer only holds 64. Claude had been sending 16 KB at a go. Even after slowing right down to 128-byte chunks, a big test picture froze it again.

That's when I asked whether we could just make new hardware for the tag itself, because it seemed a bit ropey. The honest answer: it's an ESP32-S3 chip with a colour screen and some LEDs, so custom firmware is entirely possible, and it can always be recovered through the chip's built-in bootloader. But nothing documents which pins drive the screen and LEDs, so it's a project, not a morning. The sensible first move was Busy Tag's own firmware 2.x, which the vendor CLI can already install.

## Backing up before breaking things

Flashing firmware erases the chip, so before anything else came a full backup. The steps:

1. Unplug the tag, hold the BOOT button, plug it back in and let go. The screen stays dark: that's boot mode.
2. Read all 8 MB of flash and check the copy against the chip before touching anything:

   ```bash
   uvx esptool --chip esp32s3 --port /dev/cu.usbmodem101 --before no-reset --after no-reset read-flash 0 0x800000 backup.bin
   uvx esptool --chip esp32s3 --port /dev/cu.usbmodem101 --before no-reset --after no-reset verify-flash 0 backup.bin
   ```

3. Flash firmware 2.x with `busytag-cli recover /dev/cu.usbmodem101`.
4. Replug normally.

It came back on firmware 2.0 with no USB drive and a proper upload command. A 170 KB picture went over in 6.5 seconds, a status card in under half a second, and the tag carried on answering afterwards. Problem solved, with no custom firmware required. The backup sits on my Mac in case I ever want 1.0 back, which I don't.

## Bugs found by actually using it

The unit tests all passed throughout. The interesting bugs only showed up once I was using the thing.

**Spaces became plus signs.** curl encodes a space as `+`, and Swift's URL parser doesn't turn it back, so `tag image "/System/Library/Desktop Pictures/iMac Blue.heic"` asked for a file with plus signs in the name. One line to fix, once found.

**"The app isn't opening."** It was. It's a menu bar app, so opening it shows no window, just an icon by the clock, and macOS had hidden that icon: behind the notch or by the menu bar settings, we never did work out which. So I opened it again, which started a second copy, and two copies sharing one serial port is asking for garbled commands. The fix was to make opening TagBar always show its panel in a normal window, and to have a second copy tell the first to show itself and then quit.

**Then I could see the panel, and it was wrong.**

![The first TagBar window, with its contents too wide and clipped on the left](/assets/img/posts/tagbar-busy-tag/Screenshot1-layout-fail.png){: width="400" }
_Version one: everything shoved off the left edge. Look at the checkboxes._

The culprit was the colour row. Twelve colour swatches plus a brightness slider came to about 380 points, inside a panel with 312 to spare. SwiftUI's answer was to make the whole panel wider than its window and centre it, so it got cut off on both sides. You can see it on the left: the preview, the text box and the checkboxes all lose their first few letters.

I asked for the window to be wider and to resize when dragged. Claude made the swatches share whatever width there is, gave brightness its own full-width row, opened the window at 460 points wide, let it be dragged bigger, and made it remember where I'd left it.

There was a nice wrinkle in checking the fix. Claude can't screenshot my screen without the Screen Recording permission, and I hadn't given it that. So it added a hidden `--snapshot` option that gets TagBar to draw its own panel to a PNG, checked that at 400 and 620 points wide, and read the images back. No permission needed, and no "trust me, it's fixed now".

![The fixed TagBar panel with everything in view and pictures on the tag listed with thumbnails](/assets/img/posts/tagbar-busy-tag/Screenshot-final-ui.png){: width="468" }
_After: nothing clipped, brightness on its own row, and the pictures on the tag with thumbnails, a rename pencil and a bin._

That screenshot also shows the last fix of the morning. Once pictures were stored on the tag by their own names, the preview in the corner went blank, because the panel had nothing on the Mac to draw. Now TagBar keeps a preview copy of every picture: saved when it copies one, downloaded once from the tag for anything that was already there, and kept up to date on rename and delete. The tag accepts almost any name, by the way: spaces, capitals, emoji. The one thing it refuses is a comma, because commas separate the AT command's arguments.

## "It's gone back to 1.0!"

While I was trying out the Homebrew install, the app cheerfully reported firmware 1.0 again, and a USB drive full of files had reappeared. For a moment it looked like the upgrade had undone itself. It hadn't. I'd plugged in a *second* Busy Tag and forgotten to mention it.

That one got exactly the same treatment: copy its pictures off the USB drive as normal files, boot mode, full backup, verify, flash, replug. Then TagBar put all twelve pictures back under their original names. It took two goes at boot mode, because I let go of the button too early the first time.

## Shipping it

The repo got an MIT licence, a description, topics and some labels. It also doubles as its own Homebrew tap. The formula builds TagBar from source on your Mac, which means macOS doesn't complain about an app from an unidentified developer:

```bash
brew tap abuxton/my-busytag-cli https://github.com/abuxton/my-busytag-cli
brew trust abuxton/my-busytag-cli
brew install tagbar
brew services start tagbar
```

`brew trust` was new to me: recent Homebrew won't load formulae from a third-party tap until you say you trust it. The formula passes `brew audit --strict`, and there's a [v0.1.0 release](https://github.com/abuxton/my-busytag-cli/releases/tag/v0.1.0) with a prebuilt app for anyone not using Homebrew.

## What I'll actually use it for

Red during meetings and whenever the camera's on is most of the value. The `tag` command is the fun part:

```bash
tag busy
tag say "Deploying 🚀" --color 22C55E
tag notify "Build finished" --emoji ✅ --seconds 20
tag timer 25
```

The one I want to set up next is a Claude Code `Stop` hook that runs `tag notify "Claude is done" --emoji 🤖`, so the tag flashes when a long task finishes and I can wander off and put the kettle on in the meantime.

## Who did what

| Me | Claude Code |
| -- | ----------- |
| Plugged in the tag and said what I wanted | Read the vendor docs and code, and tested the tag directly |
| Said "you can do better" and left the how to it | Picked Swift and a menu bar app, and explained why |
| Asked whether new hardware would be less ropey | Found the real cause of the freezes, and the firmware path |
| Held the BOOT button (three times, one of them badly) | Backed up and checked the flash before erasing anything |
| Noticed the app "wasn't opening" and the layout was off | Found the hidden icon, the duplicate copy and the overflowing row |
| Created the repo and asked for a tap and a release | Wrote the formula, passed the audit and published v0.1.0 |
| Took the screenshots | Wrote the first draft of this post from the session |

Claude did most of the typing; I did most of the plugging in and unplugging, and the deciding. It got things wrong: the DTR theory and the 16 KB uploads were both its own mistakes. What I liked is that it found its own mistakes by testing rather than guessing, it backed things up before doing anything that couldn't be undone, and it stopped and asked before reflashing hardware.

The code's all at [abuxton/my-busytag-cli](https://github.com/abuxton/my-busytag-cli). If you've got a Busy Tag gathering dust because the app put you off, have a go.

## References

- [TagBar on GitHub](https://github.com/abuxton/my-busytag-cli) and the [v0.1.0 release](https://github.com/abuxton/my-busytag-cli/releases/tag/v0.1.0)
- [Busy Tag](https://www.busytag.com)
- [Busy Tag documentation](https://busy-tag.github.io) ([source](https://github.com/busy-tag/busy-tag.github.io))
- [Busy Tag AT command manual](https://busy-tag.github.io/hardware)
- [Busy Tag firmware updates and recovery](https://busy-tag.github.io/updates/firmware)
- [busytag-cli](https://github.com/busy-tag/busytag-cli), [busytag-lib](https://github.com/busy-tag/busytag-lib) and the [Python examples](https://github.com/busy-tag/busytag-python-examples)
- [esptool](https://github.com/espressif/esptool)
- [Homebrew: tap trust](https://docs.brew.sh/Tap-Trust)
- [Claude Code](https://claude.com/claude-code)

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
