---
layout: post
title: "A Motorcycle Loom on the Desk, Day 5: Blinkers, and a Bit Less Chaos"
date: 2026-12-29 15:10:00 +0000
categories: [hardware, learning]
tags: [arduino, arduino-mega, motorcycle, electronics, indicators, relays, do-nothing-scripting, claude-code, wireviz, fault-finding]
---

Right. It's the 29th of December, and the motorcycle I haven't got can now tell you which way it isn't going. [Day 4]({% post_url 2026-12-28-mc-loom-sim-day-4 %}) gave it handlebars, a box of buttoms and a small amount of smoke. Today the left and right buttons get something to do: four amber lamps, a green light on the dash, and hazards.

Nothing smoked. I'm as surprised as you are.

![The Day 5 bench: a small breadboard with four yellow LEDs on the left, the blue relay board in the middle and the main breadboard on the right, with a black wrap holding a bundle of coloured wires together above them](/assets/img/posts/mc-loom-sim-day-5/tidied.jpg){: width="1200" height="838" }
_Four indicators, bottom left. Note the wire tie._

## What's new on the bench

- Four yellow LEDs, front and rear on each side
- One green LED, the tell-tale on the dash
- Five 220 ohm resistors, with the right fourth stripe this time
- Another little breadboard, just for the lamps
- Two more of the relay board's eight relays
- Eleven more jumper wires, plus the ones I've used to make the short ones longer

## The theory, with a brew

**Flashing a light is easy. Flashing it while you do something else isn't.** The first thing anybody learns on an Arduino is to turn a light on, `delay`, turn it off, `delay` again. The trouble is that `delay` stops everything. The Mega's stood there counting, and it can't see your thumb while it does it. The other way is `millis()`, which is a clock. You look at it, work out whether the light should be on or off right now, and get on with your day.

**There's a rule for the speed.** The UK's lighting regulations want between 60 and 120 flashes a minute, and the rider has to be able to tell they're working. Mine does 90, which is bang in the middle, and that's what the green light's for.

**One button, three jobs.** This is where Day 4's tap, press and hold pays off, and it's borrowed from the [mo.unit](https://manuals.motogadget.com/mo-unit/en/):

| What your thumb does | What you get |
|---|---|
| Tap | three flashes, for changing lanes |
| Press | on, and it cancels itself after 20 seconds |
| Hold for a second | on until you say so |
| Hold both for two seconds | hazards |

**Hazards don't care about the key.** If you've broken down, you want to take the key with you and leave them going. So the two indicator relays take their power straight from the battery rail, and not from the one the ignition switches.

## No green light

The day starts small, with one green LED, one resistor and one wire. Upload the sketch and it flashes by itself.

It didn't. Everything else worked, and the monitor was running, so I told Claude.

It asked what `status` said, and gave me a list of five ways I might have wired it wrong while I was at it. I didn't need the list. This is what came back:

```text
state  IGN
in     LOCK=1 LEFT=0 RIGHT=0 LIGHT=0 START=0 HORN=0 AUX2=0
out    IGN=1 AUX2=0
```

That's yesterday's code. The new sketch only knows about one light and one button, so it shouldn't have a clue what a key is. The upload had never gone on, and the Mega was still happily being Day 4.

"Everything else works" was the clue, and I'd said it myself. Everything else wasn't supposed to.

I uploaded it again, and there it was, flashing away. The wiring had been right all along, which I'd like noted.

## Four out of five thumbs ignored

This sketch flashes the light both ways, `delay` first, and counts how many taps on the left button it notices.

I tapped. It wasn't bothered. It was missing about four in five.

That's about right, as it goes. It only looks at the button once per flash, every two-thirds of a second, and a quick tap's over in a fraction of that. If you want it to notice, you have to be lucky or slow.

Then I typed `millis` and had another go:

```text
using  millis
in     LEFT=0
seen   9
```

Nine out of ten. Same button, same wire, same flash, same thumb. I'll take the blame for the tenth.

## Two relays and four lamps

Now the real thing. Each side gets a relay, and each relay feeds two lamps, one front and one rear.

![The lamp breadboard close up: two pairs of yellow LEDs with a yellow wire joining one pair and a white wire joining the other, a small blue resistor beside each, and a black wire across the end](/assets/img/posts/mc-loom-sim-day-5/lamp-board.jpg){: width="1081" height="1200" }
_Partway through. Yellow joins the left pair, white joins the right pair, and black's the earth. The gap in the middle is for tomorrow's problem._

They tick. If you've ever wondered why an old car's indicators make that noise, it's a relay, and now I've got one on my desk doing it for no reason at all.

{% include embed/video.html src='/assets/img/posts/mc-loom-sim-day-5/blinkers.mp4' poster='/assets/img/posts/mc-loom-sim-day-5/blinkers-poster.jpg' title='Left, right and back again, and what the monitor made of it. No sound. Warning: flashing lights.' %}

Watch the little red lights on the relay board, they come on with the lamps. The screen at the end is the Mega's side of it, right down to `left: hold`. The `horn` and `light` lines are me pressing buttons that don't do anything yet.

This is how it's meant to look with the key off and the hazards on:

![Drawing of the whole Day 5 bench with the key off: relays 5 and 6 are on, all four amber lamps and the green tell-tale are lit, and the blue ignition lamp is dark](/assets/img/posts/mc-loom-sim-day-5/hazards.svg){: width="1680" height="1438" }
_Key off, ignition rail dead, hazards not bothered._

### Don't type the answer

The lesson said "Type status: state OFF, turn hazards". So I typed `state OFF`.

```text
don't know 'state OFF'. Try help
```

Fair enough. I tried `status: state OFF` as well, to be thorough, and it didn't know that either. You type `status`, and the rest is what it says back. Claude wrote it, I read it, and between us we managed to confuse a microcontroller. It's been reworded.

## Managing the chaos

This thing's been looking more and more like something a Gremlin built to catch Gizmo, so I've tried to manage the chaos a little. There are wire ties on it now. The short wires were pulling the boards about as well, so I've extended them, and everything sits better.

![The whole bench from above: relay board, main breadboard, the Mega under its breakout board and the five coloured handlebar buttons, with a wrap gathering one bundle of wires into an arch](/assets/img/posts/mc-loom-sim-day-5/bench.jpg){: width="1043" height="1200" }
_This is the tidy version._

On a real bike this is called a loom, and somebody's paid to make it neat. Normally with heat shrink, that will come later, and so will the self inflicted burns that so far I have avoided even with a smoking resistor. 

We've started a [parts list](https://github.com/abuxton/mc-loom-sim/blob/day-05/docs/parts.md) too, with a drawing of everything on the bench and which day needs it. The dodgy 10 ohm resistor from Day 4 has its own section. It's earned it.

## Then break it

Two faults again, and this time the controller hasn't got a clue about either of them.

Pull the lamp board's earth wire off with the hazards going, and all four lamps die. The relays carry on ticking and so does the green light. It's yesterday's lesson from the other end: four dark lamps at once isn't four bad lamps, it's the one wire they share.

The second one's worse. Pull the wire between the front left lamp and the rear left:

![Drawing of the lamp board with the yellow front-to-rear wire pulled out: the front left lamp is lit and the rear left one is dark, while the green tell-tale is still lit](/assets/img/posts/mc-loom-sim-day-5/rear-lamp-out.svg){: width="1680" height="1438" }
_The front's flashing, the dash is flashing, and the car behind you knows nothing about it._

The dash says you're indicating. You think you're indicating. The Mega told the relay to switch, and it never checks that a lamp lit. It'll learn to on Day 10.

## The loom so far

![Day 5's wiring diagram, with everything from the earlier days in white and the lamps, the tell-tale and the new relay wiring in yellow](/assets/img/posts/mc-loom-sim-day-5/day05.svg){: width="6240" height="2117" }
_Day 1 was a USB cable. I'm going to keep saying it._

The code's in [`firmware/loom`](https://github.com/abuxton/mc-loom-sim/tree/day-05/firmware/loom), and Claude wrote it. The flashing's one line. Everything round it is working out what I meant.

## What's next

Day 6 is lights: low beam, high beam, a rear light and the blue one on the dash. That's what the gap in the middle of the lamp board's for.

### Things I'm not buying

The temptation to get one of [these ride-on motorcycles](https://www.costway.co.uk/12v-electric-battery-powered-ride-on-motorcycle-with-training-wheels-black.html) off eBay, just to cut the cockpit off for my workbench and wire it up, is compelling. It's a 12V toy with training wheels, it's meant for a small child, and it'd have actual handlebars.

But I'll be good. For now!

That, and a rubber duck for the handlebars I don't have. If you've not met rubber duck debugging, you explain your problem to the duck, out loud, and somewhere in the middle of it you spot what you've done. It would've been handy today. "Everything else works, there's just no green light" is exactly the sort of thing you should have to say to a duck.

Claude says it's the only thing on the bench that needs no resistor and can't go in backwards. But Claude's my duck already, so a rubber one would only be a proxy for talking to Claude.

They're both on the parts list, under wish list. Claude's drawn the duck.

Everything's in [abuxton/mc-loom-sim](https://github.com/abuxton/mc-loom-sim/tree/day-05/day05) if you're playing along. Put the kettle on, and check your upload actually uploaded.

## References

- [Day 5's lesson](https://github.com/abuxton/mc-loom-sim/tree/day-05/day05), with a picture for each wiring step
- [Road Vehicles Lighting Regulations 1989, Schedule 7](https://www.legislation.gov.uk/uksi/1989/1796/schedule/7/made), the bit about indicators, as first made
- [Arduino: `millis()`](https://docs.arduino.cc/language-reference/en/functions/time/millis/)
- [motogadget mo.unit manual](https://manuals.motogadget.com/mo-unit/en/), the box all this is standing in for
- [WireViz](https://github.com/wireviz/WireViz)

I wrote this with AI help. Claude Code wrote the firmware and the lesson, and drew the diagrams. The wiring's mine, and so are the wire ties.

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
