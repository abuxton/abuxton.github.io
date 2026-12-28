---
layout: post
title: "A Motorcycle Loom on the Desk, Day 4: Handlebars, Smoke and Late Buttoms"
date: 2026-12-28 15:10:00 +0000
categories: [hardware, learning]
tags: [arduino, arduino-mega, motorcycle, electronics, debouncing, do-nothing-scripting, claude-code, wireviz, fault-finding]
---

Right. It's the 28th of December, and today the motorcycle I haven't got gets its handlebars. [Day 3]({% post_url 2026-12-27-mc-loom-sim-day-3 %}) gave it a key and a relay, and I signed off saying more button(m)s were arriving tomorrow.

It's tomorrow. They hadn't. First world problem, I know.

So most of this day about five buttons has none of the five buttons in it. I did set fire to something, mind. Well, it smoked.

![The handlebar breadboard wired up beside the Mega, which has a breakout board full of blue screw terminals on top. Yellow, white, green, grey and orange wires loop between the two, and there are no buttons on the handlebar board](/assets/img/posts/mc-loom-sim-day-4/handlebars.jpg){: width="1200" height="1200" }
_The handlebars. Five buttons' worth of wire and not a buttom in sight. There's a mistake in this picture as well, and we'll get to it._

It looks more and more like something a Gremlin built to catch Gizmo.

## What's new on the bench

- The breakout board, back from the dead, with its pins straightened
- A second breadboard, a little one, to be the handlebars. We have plenty of extra breadboards
- Eleven more jumper wires
- A really useful box lid, for the whole lot to sit on
- Five push buttons, eventually

## The theory, with a brew

**It's backwards again.** A button only joins two wires together. The Mega holds each pin HIGH with a resistor it's got inside, and pressing the button joins that pin to earth and pulls it LOW. So pressed is LOW and let go is HIGH, which reads like a mistake until you've seen it a few times. The good bit is that each button only wants one wire to the Mega and one to earth, and they can all share the same earth.

**One press isn't one press.** There's a bit of springy metal in a button, and when it lands, it bounces. It's all over in a few thousandths of a second and you'd never know, but the Mega's looking thousands of times a second and it sees every bounce as another press. So the code doesn't believe a button until it's held still for 30 milliseconds. That's called debouncing, and the key got the same treatment on Day 3.

**Tap, press, hold.** A [mo.unit](https://manuals.motogadget.com/mo-unit/en/) gets a lot out of a few buttons by timing your thumb, so mine does too. Under a quarter of a second is a tap. Up to a second is a press. Longer than that's a hold. Two quick taps is a double. On Day 5 that's the difference between a lane change, an indicator that cancels itself, and one that stays on until I say so.

## The breakout goes back on

I've bent this board's pins once already, on Day 2, by jumping ahead. It's been on its back with its legs in the air ever since. The pins are straight now, so on it went, and the six wires that were in the Mega moved up into its screw terminals.

Then I turned the key, and nothing happened.

There was a light on, so I thought the ignition was fine and the relay wasn't. It was the battery lamp. That's on whatever the key's doing, I said so myself in the last post, and it still had me.

Claude's first guess was that I'd put a wire in 3.3V instead of 5V. I hadn't. One off the robot. Then it asked the Mega, which is what `status` is for, and got this back every time, key on or key off:

```text
state  OFF
in     LOCK=0
out    IGN=0
```

So the Mega couldn't see the key at all. It was the 5V on the new breakout. The screws are a little loose. That one wire feeds the key *and* the half of the relay board that listens, so one loose screw had taken out the pair of them.

I tightened it up, turned the key, and the blue light came on.

And then the smoke did.

## Ten what, exactly?

The resistor on the key's wire was cooking. That's the one from Day 3, the babysitter that holds the pin down when the key's off. It's meant to be a 10K, ten thousand ohms, and about half a milliamp trickles through it.

I'd fitted a 10. As in ten. Ohms.

![Two strips of small blue resistors on yellow tape, one marked 10 and the other marked 10K, with nine left on each. A single burnt resistor with bent legs lies beside them](/assets/img/posts/mc-loom-sim-day-4/resistors.jpg){: width="1000" height="1000" }
_Exhibit A. One strip says 10, the other says 10K, and there's one missing from each. The one on its own with the bent legs is the body._

Ten ohms across 5V wants to pull half an amp, which is a thousand times more than it should, through a part about the size of a grain of rice. In my defence they're both blue, they've both got five stripes, and the only one that's different is the fourth. Red's a 10K and gold's a 10. In the prosecution's defence, it's written on the strip.

It'd been sat there since Day 3. I swapped it for a real 10K, and everything else seems to have survived, including the Mega.

![The Day 4 bench with the key on: the blue ignition LED and the yellow battery lamp lit, a small red light on the first relay, and the Mega on the right with the blue breakout board on top](/assets/img/posts/mc-loom-sim-day-4/key-on.jpg){: width="1200" height="911" }
_Key on, relay on, blue light on, nothing on fire._

If you've been following along since Day 3, go and look at your fourth stripe. The lesson warns you now.

## Then the key died again

It hadn't, but I had to ask. The first sketch today counts how many times a button bounces, and that's all it does. It's never heard of a key. So the key's meant to be dead while it's on there, and it comes back when the proper firmware does.

Nothing in the lesson said so. I'd already chased one dead key today, so I could've done with being told. Now every upload step has a list of what works and what stops while that sketch is on.

It wasn't the only bit that needed work. "Open the monitor" didn't open the monitor, it printed a command and left you to it. And if you did have the monitor open, the next upload sat there and hung, because only one thing can talk to the Mega at a time. We had that one with the Pico on [Day 11 of the calendar]({% post_url 2026-12-21-let-it-glow-pico-advent-day-11 %}). Claude's fixed all three, and gone back and done the earlier days as well.

This is what doing the lessons is for, I suppose. Claude writes them, and I find out where they don't make sense.

## Handlebars, minus the bars. And the buttons

The handlebars get their own little breadboard, with one earth wire back to the big one. I've colour coded it:

| Button | Colour |
|---|---|
| Left | yellow |
| Right | white |
| Light | green |
| Start | grey |
| Horn | orange |

Right was red to start with. I'm trying to keep black for ground and red for power, and a red wire that isn't power is asking for it.

This is the plan, and Claude's redrawn it with my breakout board and my colours:

![Drawing of the whole Day 4 bench with the key on: the Mega under its breakout board at the top, the handlebar breadboard with five buttons on the right, the main breadboard in the middle with three lamps lit, the key on the left and the relay board below](/assets/img/posts/mc-loom-sim-day-4/bench.svg){: width="1664" height="1464" }
_How it's meant to look, buttons and all._

Now have another look at the photo at the top. Each button gets two long wires, one from the Mega and one to earth, and they need to be two columns apart. Find the orange ones. They're both in column 1. The legs on these buttons are joined up in pairs inside, so with both wires in one column, the horn would've counted as pressed from the moment I pushed the button in, and it would've stayed that way.

I sent Claude the photo, and that's what it came back with. Give the robot its mark back.

### I got impatient

Everything wired, no post. But all a button does is join two wires together, and a jumper wire can do that. So I finished the day with a jumper wire, touching it across where each button's going to go. Quick touch, `left: tap`. Leave it in, `left: hold`. The Mega can't tell the difference between a button and me with a bit of wire.

The heated grips had a real button all along, the big green one I pinched from the advent calendar, and they're back as promised. On Day 2 I had to keep my finger on it. Now it's press for on and press for off, and they go off with the key.

### And then the post came

![The handlebar breadboard with its five buttons fitted, capped in yellow, blue, black, green and red, beside the Mega on a grey repair mat](/assets/img/posts/mc-loom-sim-day-4/buttons.jpg){: width="360" height="327" }
_Buttoms! Left, right, light, start and horn, from the top._

A whole box of them, with coloured caps. In they went where the jumper had been, and they all work. The caps don't match the wires, before anyone writes in. Yellow's the only one that does.

The advent calendar's got its button back as well. There's a new green one on the heated grips. And the lot's moved off the box lid and onto a proper mat with little compartments for the parts, so that's the tidier workbench I said I needed after Day 2. We'll see how long it lasts.

## Then break it

Two faults today.

Pull the one earth wire off the handlebar board and all five buttons die together. It'd be easy to go looking for five bad buttons. When a lot of things go at once, look for the thing they share.

The other one's a chafed wire. Take the left indicator's wire off its button and push it into the earth rail, as if it had rubbed through on the frame:

![Drawing of the same bench with the left button's yellow wire moved from the button to the handlebar board's earth rail](/assets/img/posts/mc-loom-sim-day-4/chafed-wire.svg){: width="1664" height="1464" }
_The yellow wire's missed its button and gone straight to earth._

The Mega says `left: hold`, with nobody touching anything, and it carries on thinking so. A broken wire gives you a button that never works. A chafed one gives you a button that never lets go. Now imagine it's the starter.

## The loom so far

![Day 4's wiring diagram, with the Mac, Mega, power module, relay board, key and lamps in white, and the five handlebar buttons and their shared earth added in yellow](/assets/img/posts/mc-loom-sim-day-4/day04.svg){: width="5207" height="1648" }
_Day 1 was a USB cable. I keep saying it._

The code's in [`firmware/loom`](https://github.com/abuxton/mc-loom-sim/tree/day-04/firmware/loom). Claude wrote it, and the part that works out what your thumb meant still doesn't know what a pin is, so the Mac can test it with a pretend button that bounces.

## What's next

Day 5 is indicators and hazards, which means amber lamps, two more relays, and that `left: hold` finally doing something.

Everything's in [abuxton/mc-loom-sim](https://github.com/abuxton/mc-loom-sim/tree/day-04/day04) if you're playing along. Put the kettle on, and check your fourth stripe.

## References

- [Day 4's lesson](https://github.com/abuxton/mc-loom-sim/tree/day-04/day04), with a picture for each wiring step
- [Arduino: digital pins and `INPUT_PULLUP`](https://docs.arduino.cc/learn/microcontrollers/digital-pins/)
- [motogadget mo.unit manual](https://manuals.motogadget.com/mo-unit/en/), the box all this is standing in for
- [WireViz](https://github.com/wireviz/WireViz)

I wrote this with AI help. Claude Code wrote the firmware and the lesson, and drew the diagrams. The wiring's mine, and so was the smoke.

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
