---
layout: post
title: "Let it Glow, in the Browser: Simulator First, Breadboard Second"
date: 2026-12-30 07:09:48 +0000
categories: [hardware, learning]
tags: [raspberry-pi-pico, micropython, advent, advent2026, pihut, electronics, simulator, velxio, rp2040js, do-nothing-scripting, claude-code, ghost-engineering]
---

Right. I said [yesterday's post]({% post_url 2026-12-29-let-it-glow-pico-visualized %}) was the epilogue. I also said an in-browser Pico emulator was "a whole app" and "version 2 territory". Well, it's the 30th of December and version 2 is live. So that went well.

Every Let it Glow day now has a page you can do in a browser, with a simulated Pico beside the lesson that actually runs the day's scripts. No Pico, no breadboard, no account:

**[blog.abcdevelopment.co.uk/pihut-advent](https://blog.abcdevelopment.co.uk/pihut-advent/)**

That's this blog's domain, with the [pihut-advent repo](https://github.com/abuxton/pihut-advent) served by GitHub Pages underneath it. Before the how, here's the why, in my own words.

## Ghost engineering, for hardware

This is part of my adventure learning electronics, and building an approach to learning that suits me. I suppose I'm bringing [ghost engineering]({% post_url 2026-07-14-control-the-ideas-not-the-code-is-ghost-engineering %}) to hardware at this point. I have a weird want to share what I learn, and the path I took to learn it, and not just the finished thing.

My takeaway is the ordering. With what AI enables now, I should have recognised the idea of a simulator sooner. The simulator should come straight after Reading The F\*\*\*ing Manual (RTFM), and before the hardware.

Not so much in this case, but look back at my [motorcycle loom project]({% post_url 2026-12-26-mc-loom-sim-days-1-and-2 %}). I spent £100 (probably more, I'm not looking at the receipts) to save £900 on [motogadget](https://manuals.motogadget.com/mo-unit/en/) hardware. I could have saved both by using the £15 to £90 I've spent on Claude this month.

Instead I got the calendar of hardware. I used GitHub Copilot at the time to write the lessons and the code, and Claude nearer the time to review and update them, and to help me run it and rubber duck it while I put it together. I enjoyed the experience immensely.

But the takeaway then, and the same with the loom, is that I'm only learning shallowly. By [Day 4 of the loom]({% post_url 2026-12-28-mc-loom-sim-day-4 %}) I'd taken to running commands by hand, and stopping to read the code properly (Python, C++) while I stopped to plug in wires and rubber duck the hardware. I can already see where having the simulator first, to run through the code before building the hardware, would reinforce the learning, both the code and the hardware.

This time the simulator turned up last, after the calendar was empty. Better late than never.

## So what's the point?

The point is learning and enablement. Especially with AI. It's amazing tooling; it's an enabler, and it's sped up ideation to realisation by an order of magnitude. But it's truly a terrible teacher.

If you want to learn something, the old rules still apply: x number of hours of YOU doing is how you master something. If you are going to use AI to enable you, then you need to find the balance.

- Read first, preferably more than once. I don't mean ask the AI to read, open the manual ( RTFM ). You may only skim it, then ask AI to explain it like you're 5 ( ELI5 ) but then read what you've asked the AI to write ( RTFAIM. is that a thing? maybe we should make that a thing! )
- Do it once. This is where the simulator comes in. Enablement, cost savings, and incredibly low friction when AI is building the simulations. ( try building them yourself, and it's the inverse problem. More friction and another thing to learn)
- Do both the first two things together. This is where presenting it on the web comes in. No multiple browser tabs, or a book and the hardware. Instead, we present the matching `teach.sh` beside the simulator with the learning text from the manual pages in one clean webpage for you to read and try at the same time. Reinforcement, enablement and very low friction. Again, the AI part is enablement without further friction ( otherwise now you're learning HTML and Python to go with your Python and simulator)
- If you're not happy you can replay that third part as many times as you like. There is no pay to play. Enjoy!
- Finally, open the boxes. Don't open all of them ( you will, or you have, I know the advent calendar approach was the only thing that stopped me ). If you don't have boxes, ask your agent to suggest the parts list, or you can use the old way and simply go shopping. I'm from the UK; we only ever had a pale imitation of Radio Shack, and Maplins died out, but there are a lot of online alternatives that are not Amazon.
- There is always one more thing with me. Have fun. You learn better when you enjoy it.

## What did we build

There's one page per day, Days 1 to 13, with the bonus 12.5 and 13.5. ( yes, the Flipper days too) Each one is that day's `teach.sh`, a step at a time, with the simulated Pico on the right and its serial console underneath. There's a link to The Pi Hut's own guide for the day at the top, because that's still the manual.

Each lesson has two ways through:

- **Simulator.** Every script has a Run button. You can edit the code first, and the `>>>` prompt under the Pico is a live REPL (read, eval, print loop), so you can poke it by hand.
- **My own Pico.** The same steps, with the wiring and the exact `mpremote` command for a real board. That's the route I took in December.

The parts are wired to the same pins as the real circuits, and the colour orders match my kit. The RGB LEDs, the ring and the strand each take their colours in a different order, and the simulated ones do too. The buttons, sliders, DIP switches, keypad, BOOTSEL button and temperature sensor all respond when you click them. Day 11's passcode works. Day 12's LCD shows its text. Day 13 even has a stand-in Flipper Zero under the Pico, so you can send a message and change the lights without owning one.

Day 13.5 is the exception, and it's text only. It turns the Flipper into a USB keyboard typing into your computer, and there's no honest way to fake that on a web page.

Claude ran Day 2 in Chrome before the merge. Click Run, the red LED lights, and the console says `Block LED on!`. Same four lines of MicroPython as in yesterday's post, no breadboard. I ran some of the others, white lights are a little underwhelming on light pages. Maybe it needs a dark mode!

## The simulator: Velxio, the open-source bit

The Pico isn't ours. It's [Velxio](https://github.com/davidmonterocrespo24/velxio), an open-source simulator by David Montero Crespo and contributors. It runs Arduino, ESP32, Pico and a lot more besides ( No, not a Flipper, but we just drew one and plugged it in as it supports that). For the Pico it's built on [rp2040js](https://github.com/wokwi/rp2040js), which emulates the RP2040 chip itself, and runs real MicroPython firmware on it. So the code isn't being faked line by line. A pretend chip is running the actual firmware.

Velxio comes two ways.

**The hosted one, at [velxio.dev](https://velxio.dev).** It's a full online editor. You can try it without an account, and the free tier covers the Pico and saving public projects. The paid plans start at a few dollars a month and add more boards, private projects, an AI tutor, and on the top plan a way to drive projects from Claude Code over MCP (Model Context Protocol). The pricing page doesn't quite agree with itself on the figures, so check there rather than trusting me.

It wasn't what I wanted for this, though, because I wanted the lesson and the Pico on the same page. When Claude checked in December, a saved project's embed showed the circuit but had no Run button, serial monitor or editor, and velxio.dev doesn't let other sites frame its editor.

**The open-source one, on GitHub.** It's licensed under AGPL-3.0 (the GNU Affero General Public License), and you can self-host the whole editor with Docker if you like. We didn't need the whole editor. Claude took the 67 files of the simulator the Pico needs, unchanged, at [one pinned commit](https://github.com/davidmonterocrespo24/velxio/tree/dcb86dd9f38f92f26c0da79426383b77b0e32104), and wrapped them in a small player of our own. It's about 1 MB, and 624 KB of that is the firmware. It adds the two things the lessons needed that the simulator didn't do: a BOOTSEL button, and programs that save files.

The catch is the licence, and I'd rather say so plainly. AGPL means the [`web/player/`](https://github.com/abuxton/pihut-advent/tree/main/web/player) folder is AGPL too, while the rest of the repo stays public domain. Every page credits Velxio and links to the source, as the licence asks. Velxio's own terms say that's free for personal, learning and open-source projects, and that closed-source products need a paid licence. This is none of the latter. The [player's README](https://github.com/abuxton/pihut-advent/blob/main/web/player/README.md) has the full list of what's inside, plus one loose end: the Pico boot ROM's floating-point code has terms that don't mention simulators.

It's worth saying what it can't do, too, since I've just argued for simulators first. It's not an electrical simulation. Put the LED in backwards or leave out the resistor and the simulated Pico won't mind. The real one won't either, mostly, but the LED won't light. The simulated firmware is MicroPython 1.20.0, a bit older than the 1.29.0 on my real Pico. And busy code runs slower than on the real thing. So it's the place to understand the code and the wiring diagram first. It's not a replacement for physically doing the thing. It's more like an aide memoire at this point.

## How the lessons are made

Here's the bit that keeps it honest. Nobody wrote the pages by hand, and none of the lessons changed to make them.

Every day already had a `teach.sh`, a [do-nothing script]({% post_url 2026-10-23-devops-sre-operator-toolkit-do-nothing-scripting %}). It explains each step, shows you the command, and runs nothing unless you press `r`. That came out of [Day 1]({% post_url 2026-12-01-let-it-glow-pico-advent-day-1 %}), when Claude did the whole thing for me in two minutes, and I learned next to nothing.

A small Python script, `web/build.py`, reads each day's `teach.sh`, `README.md` and scripts, and builds the page from them. The words and the steps are the same ones the terminal shows. A short table in the script covers the handful of steps that are different in a browser, like "Is the Pico there?", which you don't need to ask when the Pico is a drawing. Steps about committing your work are left out. Change a lesson, run the build, and the page follows. `python3 web/build.py --check` says whether they've drifted.

The look and the shape come from my [dojo](https://github.com/abuxton/dojo) or [**spoilers**](https://blog.abcdevelopment.co.uk/dojo), where I keep everything I'm learning. Its lessons are made with Matt Pocock's [`teach` skill](https://github.com/mattpocock/skills), which wants each lesson short, self-contained and beautiful, with one clear win, and pointing at a primary source. A do-nothing script turns out to be a pretty good fit for that: one step, one command, one thing that happens, and The Pi Hut's guide as the source. The pages just add a Pico you can't wire up wrong.

## Who did what

I wrote this with AI help, and I'd rather be clear about who did what. The idea, the ordering argument and the point of it all are mine. A Claude Code session in the cloud built the player, the build script and the pages, and ran all 124 scripts and snippets in Chromium to check none of them threw a Python error. Claude Code on my laptop reviewed it, ran Day 2 in Chrome, merged it, and checked the GitHub Pages deploy. I played the pages, set up GitHub Pages, and wrote the two sections about why. Then Claude tidied my words up, and I'll let you guess whose typos it took out.

The pages are at [blog.abcdevelopment.co.uk/pihut-advent](https://blog.abcdevelopment.co.uk/pihut-advent/). Go and light an LED without buying one. Put the kettle on first.


## References

- [The lesson pages](https://blog.abcdevelopment.co.uk/pihut-advent/), and [how they're made](https://github.com/abuxton/pihut-advent/blob/main/web/README.md)
- [The simulated Pico's README](https://github.com/abuxton/pihut-advent/blob/main/web/player/README.md), including its licences and how to use it on another page
- [Velxio on GitHub](https://github.com/davidmonterocrespo24/velxio) and [velxio.dev](https://velxio.dev)
- [rp2040js](https://github.com/wokwi/rp2040js), the RP2040 emulator underneath
- [The Pi Hut: Let it Glow guides](https://thepihut.com/pages/maker-advent-2023-guides)
- [Dan Slimmon: Do-nothing scripting](https://blog.danslimmon.com/2019/07/15/do-nothing-scripting-the-key-to-gradual-automation/)
- [mattpocock/skills](https://github.com/mattpocock/skills), home of the `teach` skill
- [Shadow engineering: the invisible work that matters]({% post_url 2026-04-07-shadow-engineering-the-invisible-work-that-matters %})
- The loom series: [Days 1 and 2]({% post_url 2026-12-26-mc-loom-sim-days-1-and-2 %}), [Day 3]({% post_url 2026-12-27-mc-loom-sim-day-3 %}), [Day 4]({% post_url 2026-12-28-mc-loom-sim-day-4 %}), [Day 5]({% post_url 2026-12-29-mc-loom-sim-day-5 %})

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
