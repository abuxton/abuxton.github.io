---
layout: post
title: "A Motorcycle Loom on the Desk, Day 3: Ignition, and the Wire I Left Out"
date: 2026-12-27 19:49:33 +0000
categories: [hardware, learning]
tags: [arduino, arduino-mega, motorcycle, electronics, relays, do-nothing-scripting, claude-code, wireviz, fault-finding]
---

Right. It's the 27th of December, and the motorcycle I haven't got now has an ignition key. [Days 1 and 2]({% post_url 2026-12-26-mc-loom-sim-days-1-and-2 %}) left me with a battery, an earth, some heated grips that are really a red LED (light-emitting diode), and one rail on the breadboard doing nothing at all. That rail's the ignition feed. Today it gets a key, a relay and a reason to exist.

And it works. It definitely looks like something out of the Gremlins' Christmas party so far, mind. They had [Kingston Falls]({% post_url 2026-12-19-let-it-glow-pico-advent-day-10 %}) on Day 10 of the advent calendar and [the electronics shop]({% post_url 2026-12-23-let-it-glow-pico-advent-day-12 %}) on Day 12, so I suppose it was only a matter of time before they found the bike.

![The real Day 3 bench on a white desk: the blue eight-relay board beside the breadboard, the Mega behind, the key switch lying at the back on its red and black leads, and jumper wires looping over all of it](/assets/img/posts/mc-loom-sim-day-3/bench.jpg){: width="1200" height="924" }
_Day 3, in all its glory. The key's lying down at the back left, on the end of the red and black wires. Nobody feed it after midnight._

## What's new on the bench

- A board with eight relays on it, of which I'm using one
- A key switch, with an actual key
- A blue LED for the ignition light, and a resistor to keep it alive
- Another resistor for the key, which I'll get to
- More jumper wires, as if it needed them

## The theory, with a brew

**Why not just wire the key to the lights?** Because on a bike that puts all the current through the key. A relay's a switch with an electromagnet in it, so the key only has to wake the magnet up, and the magnet pulls the big switch over. The heavy current goes from the battery to the relay to the lights and never goes anywhere near your key. On my desk it's feeding one LED, so it's a bit like hiring a crane to lift a teabag, but the wiring's the same idea.

**Three screws, and you want two of them.** Each relay's got a COM (common), an NC (normally closed) and an NO (normally open). COM's the one that moves. With the relay off it's touching NC, and with the relay on it swings over to NO. I want everything dead with the key out, so the battery goes into COM and the ignition rail comes out of NO. Hang on to COM, we'll be seeing it again.

**There's a jumper on the board, and it has to come off.** The relay board's really two halves, one that listens to the Mega and one that does the heavy lifting, and a little blue jumper joins their power together so you can run the lot from one supply. Very handy, if you've got one supply. I've got two, the Mac's USB and the power module, and after all that fuss on Day 2 about never joining the two 5Vs, there's a jumper sat there ready to do it for me. So off it comes, before any wires go on. If you've spotted a bit of blue on those pins in the photo, that's it. It's on the middle pin only, so it's not lost, and it's not doing anything meaningful.

**It's all backwards.** Of course it is. You turn a relay on by pulling its pin LOW, and off by setting it HIGH. That matters most when the Mega's waking up, because if a pin's LOW for even a moment, its relay clicks, and relay 2's going to be the starter motor. I'd rather the bike didn't try to start itself every time I plug it in. So the very first thing the code does is this, for all eight:

```cpp
digitalWrite(RELAY_PINS[i], HIGH);
pinMode(RELAY_PINS[i], OUTPUT);
```

HIGH first, *then* make it an output. The other way round looks just as sensible, and it isn't.

**The key needs a babysitter.** Turn it on and it puts 5V on one of the Mega's pins. Turn it off and that pin's joined to nothing, and a pin joined to nothing reads whatever it fancies, same as the [keypad]({% post_url 2026-12-21-let-it-glow-pico-advent-day-11 %}) on Day 11. So there's a resistor tying it down to earth until the key says otherwise.

## Building it

There's a picture for each bit of wiring, same as Day 2, with every hole marked. This is what I was aiming for, with the key on:

![Drawing of the Day 3 bench with the key on: the Mega at the top, the breadboard in the middle with the battery lamp and the ignition LED lit, the key switch on the left, and the eight-relay board below with relay 1 switched on](/assets/img/posts/mc-loom-sim-day-3/key-on.svg){: width="880" height="887" }
_How it's meant to look. For how it looks, see above._

The green light (mine's yellow) comes straight off the battery, so it's on whatever the key's up to. The blue one's on the ignition rail, so it only comes on with the key. That's your permanent live and your switched live, side by side.

### The wire I left out

So. I got to step 25, where the proper firmware goes on, and I'd left the wire to relay 1's COM out of the battery rail. Then I had to go and find the bad connection. Or the lacking connection, as it turned out.

![Drawing of the same bench with the wire from the battery rail to relay 1's COM marked as pulled out: the relay is still switched on and the battery lamp is lit, but the ignition LED is dark](/assets/img/posts/mc-loom-sim-day-3/com-wire-out.svg){: width="880" height="871" }
_The same bench with that wire out. The drawing's got a big red cross to show you where it is. The breadboard hasn't._

It's a sneaky fault, that one. The Mega says go, the relay clicks, its little red light comes on, and the ignition's still dead as a doornail. Everything you can hear or see on the relay board is telling you it's fine. And it is fine. It's switching nothing on, very reliably.

The best bit is that it's step 28. Three steps later the lesson has you pull out that exact wire, on purpose, to see what happens. On Day 2 I jumped ahead and bent the pins. On Day 3 I jumped ahead and did the fault-finding exercise without being told there was one. At least I'm consistent.

Step 26 now says to check that wire if you get a click and no light. That one's on me.

### And the breakout board's still bent

![The same bench from the other end, with the breakout board upside down at the front, showing its rows of pins](/assets/img/posts/mc-loom-sim-day-3/breakout.jpg){: width="1200" height="980" }
_The breakout board, front and centre, on its back with its legs in the air._

That's the board I bent the pins on. I still need to fix that. For now the wires go straight into the Mega, which it doesn't seem to mind.

## The code

Days 1 and 2 were throwaway sketches. This is the first bit of code that's staying, and it gets a bit bigger every day from here. Claude wrote it, and it's in [`firmware/loom`](https://github.com/abuxton/mc-loom-sim/tree/day-03/firmware/loom).

The bit that decides whether the bike's on hasn't got a clue about pins or relays. It gets told what the key's doing and what time it is, and it says on or off. That means it can be tested on the Mac without the Mega plugged in, and on Day 12, when the key turns into an RFID (radio-frequency identification) tag, it shouldn't need to change. It also makes the key hold still for 30 milliseconds before it believes it, so a scratchy contact doesn't have the relay going like a typewriter.

It takes orders now as well. Type `status` at it and it tells you what the key's doing and whether it's told the ignition relay to come on. Told, mind. With my wire out it would've sworn blind the ignition was on.

One casualty. The heated grips have stopped working, because the new code's never heard of buttons. They're back on Day 4.

## The loom so far

On Day 1 this diagram was a USB cable. I did say it'd get busier. The yellow bits are today's:

![Day 3's wiring diagram: the Mac, Mega, power module and Day 2's lamps and button in white, with the relay board, key switch, ignition rail and ignition lamp added in yellow](/assets/img/posts/mc-loom-sim-day-3/day03.svg){: width="5113" height="1233" }
_The loom, three days in. There are eleven to go, if I do the lot._

## What's next

Day 4 is the handlebar controls, which is a row of buttons and some code to tell a tap from a press from a hold. You may remember I'm a bit short of buttons. More button(m)s arrive tomorrow.

Everything's in [abuxton/mc-loom-sim](https://github.com/abuxton/mc-loom-sim/tree/day-03/day03) if you're playing along. Put the kettle on, and check your COM wire.

## References

- [Day 3's lesson](https://github.com/abuxton/mc-loom-sim/tree/day-03/day03), with a picture for each wiring step
- [ELEGOO's 8-channel relay board](https://wiki.elegoo.com/oshw-parts-&-accessories/8-CHANNEL), including how to run the coils from their own supply
- [motogadget mo.unit manual](https://manuals.motogadget.com/mo-unit/en/), the box all this is standing in for
- [WireViz](https://github.com/wireviz/WireViz)
- [Wokwi Elements](https://github.com/wokwi/wokwi-elements), the Mega in the breadboard pictures (MIT licence, © 2020 Uri Shaked)

I wrote this with AI help. Claude Code wrote the firmware and the lesson, and drew the diagrams. The wiring's mine, including the bit I didn't do.

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
