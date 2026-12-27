---
layout: post
title: "A Motorcycle Loom on the Desk, Day 3: a Key, a Click and a Missing Wire"
date: 2026-12-27 19:49:33 +0000
categories: [hardware, learning]
tags: [arduino, arduino-mega, motorcycle, electronics, relays, do-nothing-scripting, claude-code, wireviz, fault-finding]
---

Right. The bike's got a key.

[Last time]({% post_url 2026-12-26-mc-loom-sim-days-1-and-2 %}) I left a rail on the breadboard doing nothing at all. It was the ignition feed, it was waiting for a relay, and now it's got one. Turn the key, something goes click, and the rail comes alive.

It works. It definitely looks like something out of the Gremlins' Christmas party so far, but it works.

![The real Day 3 bench on a white desk: the blue eight-relay board beside the breadboard, the Mega behind, the key switch lying at the back on its red and black leads, and jumper wires looping over all of it](/assets/img/posts/mc-loom-sim-day-3/bench.jpg){: width="1200" height="924" }
_The bench. The key's the bit lying down at the back left. Don't feed it after midnight._

## Why a key needs a relay

A relay's a switch worked by an electromagnet. A small current through the coil pulls a contact over, and the contact carries the big current. So on a bike the key only has to work the coil. The heavy stuff goes from the battery, through the relay, to whatever wants it, and never goes near the key.

Each relay on the board has three screws:

- **COM**, common, the one that moves
- **NC**, normally closed, joined to COM when the relay's off
- **NO**, normally open, joined to COM when the relay's on

I want the ignition dead with the key out, so it's COM and NO. Remember COM. It'll be back.

## Take the jumper off first

There are eight relays on the board, and today only the first one's got a job. The board comes with a little jumper on three pins at the end, joining VCC to JD-VCC.

VCC runs the side that listens to the Mega. JD-VCC runs the coils. The jumper's there so you can run both from one supply, and I've got two: the Mega's on USB, and the bench is on its own power module. Leave the jumper on and it joins the two 5Vs together, and that's the one thing Day 2 said never to do. So it comes off before a single wire goes on.

The bit of blue on those pins in the photo is the jumper. It's on the middle pin only, so it's not lost, and it's not doing anything meaningful.

## LOW means on

The relay board's inputs are backwards. Pull one LOW and its relay comes on. Leave it HIGH and it's off.

It matters most at power-up. If a pin's LOW for even a moment while the Mega's waking up, its relay clicks, and relay 2 is going to be the starter. So this is the first thing the Mega does, for all eight:

```cpp
digitalWrite(RELAY_PINS[i], HIGH);
pinMode(RELAY_PINS[i], OUTPUT);
```

HIGH first, then make it an output. Do it the other way round and there's a moment in between when the pin's LOW.

## The first proper firmware

Days 1 and 2 had their own little sketches. This one stays, and it gets a bit bigger each day. It's in [`firmware/loom`](https://github.com/abuxton/mc-loom-sim/tree/day-03/firmware/loom).

The part that decides whether the bike's on doesn't know anything about pins. It gets told what the lock says and what time it is, and that's its lot. So the tests for it run on the Mac, with no Mega plugged in, and on Day 12 the key can turn into an RFID (radio-frequency identification) tag without that bit of code noticing.

The key also has to hold still for 30 milliseconds before it counts, so a scratchy contact can't set the relay chattering.

Here's how it should look with the key on:

![Drawing of the Day 3 bench with the key on: the Mega at the top, the breadboard in the middle with the battery lamp and the ignition LED lit, the key switch on the left, and the eight-relay board below with relay 1 switched on](/assets/img/posts/mc-loom-sim-day-3/key-on.svg){: width="880" height="887" }
_The plan, again. All square corners and good intentions. Mine's the Gremlins one._

The green lamp (yellow on mine) is straight off the battery, so it's on whatever the key's doing. The blue one's on the ignition rail, so it's only on with the key. Permanent live and switched live, side by side.

The heated grips from Day 2 have gone quiet, by the way. The new firmware doesn't know about buttons until Day 4.

## Things that tripped me up

**The wire I left out.** I got to step 25, where the proper firmware goes on, with the wire to relay 1's COM not in the battery rail. Then I had to go and find the bad connection. Or the lacking connection.

![Drawing of the same bench with the wire from the battery rail to relay 1's COM marked as pulled out: the relay is still switched on and the battery lamp is lit, but the ignition LED is dark](/assets/img/posts/mc-loom-sim-day-3/com-wire-out.svg){: width="880" height="871" }
_The missing wire, marked with a cross. Mine didn't have a cross._

It's a sneaky one. The Mega gives the order, the relay does as it's told and clicks, its little light comes on, and the ignition rail's still dead. The relay's fine. There's just nothing arriving at COM for it to pass on.

Daft thing is, that's step 28. The lesson has you pull that exact wire on purpose, so you can see what it does. I did it three steps early, by accident, and had to work out which wire it was.

Step 26 now tells you to check that wire if you get a click and no light. You're welcome.

**The breakout board, still.** The one with the pins I bent on Day 2. It's sat on the desk upside down, and I still need to fix it. The Mega's managing without for now, with the wires straight into its own sockets.

![The same bench from the other end, with the breakout board upside down at the front, showing its rows of pins](/assets/img/posts/mc-loom-sim-day-3/breakout.jpg){: width="1200" height="980" }
_The breakout at the front, thinking about what I did to it._

## The loom so far

On Day 1 this was a USB cable. I did say it'd get busier. Today's additions are the yellow ones:

![Day 3's wiring diagram: the Mac, Mega, power module and Day 2's lamps and button in white, with the relay board, key switch, ignition rail and ignition lamp added in yellow](/assets/img/posts/mc-loom-sim-day-3/day03.svg){: width="5113" height="1233" }
_The loom, Day 3._

## What's next

Day 4 is the handlebar controls: a row of buttons, and working out a tap from a press from a hold. More button(m)s arrive tomorrow. Put the kettle on.

## References

- [Day 3's lesson](https://github.com/abuxton/mc-loom-sim/tree/day-03/day03), with a picture for each wiring step
- [ELEGOO's 8-channel relay board](https://wiki.elegoo.com/oshw-parts-&-accessories/8-CHANNEL), including how to run the coils from their own supply
- [motogadget mo.unit manual](https://manuals.motogadget.com/mo-unit/en/), the box all this is standing in for
- [WireViz](https://github.com/wireviz/WireViz)
- [Wokwi Elements](https://github.com/wokwi/wokwi-elements), the Mega in the breadboard pictures (MIT licence, © 2020 Uri Shaked)

I wrote this with AI help. Claude Code wrote the firmware and the lesson, and drew the diagrams. The wiring's mine, and so is the wire I left out.

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
