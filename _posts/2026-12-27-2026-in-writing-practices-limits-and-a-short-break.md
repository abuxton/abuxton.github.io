---
layout: post
title: "2026 in Writing: Practices, Limits, and No Break After All"
date: 2026-12-27 09:00:00 +0000
categories: [writing, ai]
tags: [reflection, year-in-review, ai-agents, accessibility, agent-harnesses, sandboxes, local-models, open-source]
---

Right. Year-end review time, which is the bit where a blogger is legally required to look back fondly over their output and pretend they planned all of it. I didn't. This one was planned for the 13th of December, then an advent calendar happened, so it's a fortnight late and the year's got a fair bit more in it than the plan did.

So this isn't a list of everything I published in 2026. There's an archive for that, and it's a lot longer than January me would have bet on. Instead I want to answer one question: what did writing in public this year actually teach me about using AI without handing over my judgement, my safety, or my care for the people on the other end of it?

The short answer's a bit embarrassing. It's mostly stuff we already knew. Write the procedure down. Pin what you depend on. Keep the blast radius small. Read what comes back. Decide on purpose what you're promising to other people. None of that was invented this year. It just got a lot harder to pretend we didn't need it.

The long answer has four parts. Get a brew.

## Writing became possible again

The year really starts in May, with [Writing Again, This Time It Is Different]({% post_url 2026-05-09-writing-again-this-time-it-is-different %}). I'm dyslexic and dyspraxic, which, as I said at the time, are two of the more annoying words to have to spell when that's the hand you've been dealt. For years, writing meant the thought turned up clearly enough and then got mugged on the way to the page. This blog has had more fresh starts than a January gym membership, and it never stopped because I ran out of opinions. It stopped because every post cost more than it should, and the drafts quietly died in a folder.

What changed wasn't some magic model. It was a workflow. An idea goes in an issue, an agent works it up into a draft and a pull request, and then I do the bit I actually like: arguing with it, fixing the tone, and deciding whether it goes out. In that post I put it as:

> "It is the difference between wanting to write and actually writing."

I still think that's the most honest sentence I wrote all year. It does come with a catch, though, and I'll be upfront about it. The agent helps me get to my voice more often. It doesn't get to *be* my voice. Every post this year went through me. By December I'd started saying so at the bottom of each one: who wrote the code, who drew the diagrams, and who did the wiring, including the LED I put in backwards on [Day 7]({% post_url 2026-12-13-let-it-glow-pico-advent-day-7 %}). The ones that came out too neat and too polished, the ones that sound like a very well-behaved robot wearing my coat, are the ones I'd rewrite first. The accessibility win only counts while the judgement stays mine.

## Good agentic work is ordinary engineering practice

If there's a thread running through the technical posts, it's that the interesting part of agentic work isn't the prompt. Sorry, prompt engineers. It's everything round the edges.

It started small, with [Building Agent Skills: Do-Nothing Scripting and Gradual Automation]({% post_url 2026-04-05-building-agent-skills-do-nothing-scripting %}). Dan Slimmon's do-nothing pattern says you start by writing the procedure as a script that automates absolutely nothing, then swap out one step at a time once you trust it. A skill file is the same trick: a written-down procedure an agent can follow. It turned out to be a decent way to build a skills repository. Later it held up an [operator toolkit]({% post_url 2026-10-23-devops-sre-operator-toolkit-do-nothing-scripting %}) and, somehow, [an advent calendar's worth of blinking Pico LEDs]({% post_url 2026-12-01-let-it-glow-pico-advent-day-1 %}), one `teach.sh` per box. I did not see that last one coming.

By late summer the idea had grown up a bit. [Docker Sandboxes for Safer AI Agents]({% post_url 2026-08-26-docker-sandboxes-safer-ai-agents %}) was about giving an agent a disposable workspace: explicit mounts, no credentials lying about, and network access only when the job needs it. The line from that post I keep coming back to is the default it argues for:

> "the next task does not inherit the last task's trust."

Then [Agent Harnesses Need the Boring Practices Too]({% post_url 2026-09-06-agent-harnesses-boring-practices %}) made the general case. Skills, instructions, MCP servers and model settings are dependencies, so treat them like dependencies. Declare them, pin them, review changes to them, build them into a clean environment, and bin the environment when you're done. Its last line is the closest thing this blog has to a thesis, which is a worrying thing to discover in December:

> "The agentic future does not need fewer harnesses. It needs better ones"

December put it to the test on something that wasn't an agent at all. For the [HashiCorp docs brain]({% post_url 2026-12-18-hashicorp-docs-brain-obsidian-docsbrain %}) I set one rule before anything else: I wasn't maintaining it. If it couldn't be rebuilt from upstream with one command, it wasn't worth having. Same idea, different kit.

If I could hand one thing to anyone starting out with coding agents, it'd be that. Not a cleverer prompt. A checkout you can reset, a lockfile, and a diff you actually read. Boring. Works.

## Capability has costs and boundaries

It'd be easy to write this year up as one long success story. It wasn't, and some of the posts I care most about were about what all this costs.

[AI Burnout and the Loss of an Ideal]({% post_url 2026-04-27-ai-burnout-and-the-loss-of-an-ideal %}) was my response to Ky Decker's post about leaving tech, and I read theirs twice because I recognised it. The point that stuck is that a code review isn't just a check that spits out a result. It's how a team slowly, and sometimes awkwardly, builds a shared understanding. Swap that for generated output without asking anyone, and the cost doesn't show up on a dashboard. It shows up in people who cared about the work and are now knackered from watching it turn into something else. I've got a finite supply of what I call people points, and I know exactly what it feels like when they run out.

Access is another boundary. [Local Models for Coding: The Detox Experience]({% post_url 2026-08-04-local-models-for-coding-the-detox-experience %}) looked at running models on your own kit. Local models are slower, flakier and a lot less capable than the frontier ones, and they're not the answer to everything, whatever the forums tell you. But working inside those limits made me write clearer instructions and review more carefully, and that habit stuck everywhere else. It sits next to an earlier, more uncomfortable post about [AI coding as a new paywall to inclusion]({% post_url 2026-05-14-ai-coding-a-new-paywall-to-inclusion %}). The free road's still there. It's just got a lot more potholes than the toll road next to it.

Then there's the supply chain. Skills, packages and MCP servers are all ways for instructions to reach something that can run commands on your behalf. A sandbox can limit what a dodgy instruction reaches. It can't tell you whether the instruction was honest. That's still a human's job, and usually mine.

None of this makes me an AI sceptic, and none of the good bits make me a cheerleader. Neither position holds up on its own. What I've tried to do is be specific: this helped here, it cost that there, and here's what I'd check before trusting it. Opinions with no evidence behind them are one of my pet hates, so it'd be a bit rich to write them.

## Releasing work changes its obligations

The last theme came from building things rather than writing about them. [AI Enables Projects Before They Are Ready to Be Released]({% post_url 2026-09-27-ai-enables-projects-before-release %}) argued that agents make it much cheaper to get an idea to a working repository, which pushes the hard question further down the road. A working repo is evidence that something's possible. It isn't a promise to anyone. Publishing is when you make the promise, and the promise includes support, somewhere to report security problems, maintenance, and an honest list of what's out of scope.

I've been living with that one since. [Pheromone](https://github.com/abuxton/pheromone) is public, but public isn't production-ready, and its own security policy says so. This month, as I owned up to in the [prelude]({% post_url 2026-12-20-pheromone-prelude-claude-code-until %}), a Claude Code session went back to it after eight months of me not touching it, and found a fair bit of drift that all my lovely documented structure had happily let build up. Turns out writing decisions down doesn't maintain them. Who knew. (Everyone. Everyone knew.) That's exactly what January is for.

So here's what I think is still unresolved going into 2027:

- **How much of the discipline belongs to the repository, and how much to the tool?** This year I moved most of my drafting from GitHub Copilot to Claude Code. Some of the structure survived the move and some didn't.
- **What does proper review look like at this speed?** I can now get from "I wonder if" to a working tool in an afternoon. My reviewing hasn't got any faster, and I'm not convinced it should.
- **Who's being left out?** Cost, hardware and burnout all decide who gets to work like this, and a better model doesn't fix any of them.

## No break, as it turns out, and then January

That's 2026 done, near enough. Thanks for reading, whether you came for the Terraform, the agent harness posts, or just turned up in December to watch me wire LEDs in backwards.

This was meant to be the bit where I say the blog's having a rest. It isn't. I signed off the advent calendar on Christmas Eve, got the Flipper out again the same day, and on Boxing Day started wiring [a motorcycle loom on the desk]({% post_url 2026-12-26-mc-loom-sim-days-1-and-2 %}), with no motorcycle. [Day 3]({% post_url 2026-12-27-mc-loom-sim-day-3 %}) went out today, and Day 4, the handlebar controls, is next. So much for a break.

Then on **Sunday the 3rd of January 2027** the [Pheromone](https://github.com/abuxton/pheromone) series starts: five weekly posts on how it's being built, covering its structure, its decision records, where the human judgement sits, the evidence behind it, and what it means to look after it in public. If you want the context first, the [prelude]({% post_url 2026-12-20-pheromone-prelude-claude-code-until %}) went out on the 20th of December.

Wherever you are, and whatever you observe at this time of year, I hope you find rest, connection, and a gentle start to 2027.

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
