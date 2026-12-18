---
layout: post
title: "2026 in Writing: Practices, Limits, and a Short Break"
date: 2026-12-27 09:00:00 +0000
categories: [writing, ai]
tags: [reflection, year-in-review, ai-agents, accessibility, agent-harnesses, sandboxes, local-models, open-source]
---

This is not a list of everything I published in 2026. There's an archive for that, and it's longer than I expected it to be in January. This is an attempt to answer one question, looking back over the year: what did writing in public clarify about using AI without giving up judgement, safety, or care for the people on the other end of it?

The short answer is that the useful parts were mostly old ideas. Make the procedure explicit. Pin what you depend on. Keep the blast radius small. Review what comes back. Decide on purpose what you're promising to other people. None of that was invented this year. It just became much harder to ignore.

The longer answer has four parts.

## Writing became possible again

The year really starts in May, with [Writing Again, This Time It Is Different]({% post_url 2026-05-09-writing-again-this-time-it-is-different %}). I'm dyslexic and dyspraxic, and for a long time writing meant friction: the thought arrives clearly and then gets mugged on the way to the page. Previous attempts at this blog didn't stop because I ran out of things to say. They stopped because every post cost more than it should have, and the drafts quietly died.

What changed was a workflow, not a model. An idea goes into an issue, an agent works it up into a draft and a pull request, and I review it, argue with it, fix the tone and decide whether it goes out. In that post I put it as:

> "It is the difference between wanting to write and actually writing."

I still think that's the most honest sentence I wrote all year, and it comes with a condition. The agent helps me reach my voice more reliably. It doesn't get to be my voice. Every post this year still went through me, and the ones that read as too neat, too machine-shaped, are the ones I'd rewrite first. The accessibility gain is real only as long as the judgement stays mine.

## Good agentic work is ordinary engineering practice

The thread running through most of the technical writing this year is that the interesting part of agentic work isn't the prompt. It's everything around it.

It started small, with [Building Agent Skills: Do-Nothing Scripting and Gradual Automation]({% post_url 2026-04-05-building-agent-skills-do-nothing-scripting %}). Dan Slimmon's do-nothing pattern says you begin by writing the procedure down as a script that automates nothing, and then replace one step at a time once you trust it. A skill file is the same move: a written-down procedure that an agent can follow. It turned out to be a reasonable way to build a skills repository, and later an operator toolkit and an advent calendar's worth of Pico builds.

By late summer the same idea had grown up. [Docker Sandboxes for Safer AI Agents]({% post_url 2026-08-26-docker-sandboxes-safer-ai-agents %}) was about giving an agent a disposable workspace with explicit mounts, no ambient credentials and network access only when a task needs it. The line from that post I keep coming back to is the default it argues for:

> "the next task does not inherit the last task's trust."

[Agent Harnesses Need the Boring Practices Too]({% post_url 2026-09-06-agent-harnesses-boring-practices %}) then made the general case. Skills, instructions, MCP servers and model configuration are dependencies, so treat them like dependencies: declare them, pin them, review changes to them, build them into a clean environment and throw that environment away afterwards. Its last line is the closest thing this blog has to a thesis:

> "The agentic future does not need fewer harnesses. It needs better ones"

If there's one practical thing I'd hand to anyone starting out with coding agents, it's that. Not a better prompt. A checkout you can reset, a lockfile, a diff you actually read.

## Capability has costs and boundaries

It would be easy to write this year up as one long success story. It wasn't, and some of the most important posts were about what the tools cost.

[AI Burnout and the Loss of an Ideal]({% post_url 2026-04-27-ai-burnout-and-the-loss-of-an-ideal %}) was a response to Ky Decker's post about leaving tech. The point that stayed with me is that a code review isn't only a check that returns a result. It's how a team builds shared understanding, slowly and sometimes awkwardly. When AI output is substituted for that, without anyone being asked, the cost doesn't show up in a productivity metric. It shows up in people who cared about the work and are now worn out by watching it change.

Access is another boundary. [Local Models for Coding: The Detox Experience]({% post_url 2026-08-04-local-models-for-coding-the-detox-experience %}) looked at running models on your own hardware. Local models are slower, less consistent and much less capable than the frontier ones, and they aren't a universal answer. But working within those limits forced clearer instructions and stricter review, and that discipline carried over everywhere else. It also connects to an earlier, more uncomfortable post about [AI coding as a new paywall to inclusion]({% post_url 2026-05-14-ai-coding-a-new-paywall-to-inclusion %}): the free path still exists, but the gap between it and the paid one is wider than it used to be.

And then there's the supply chain. Skills, packages and MCP servers are all ways for instructions to reach a process that can run commands on your behalf. A sandbox can limit what a bad instruction reaches. It can't tell you whether the instruction was honest. That's still a human's job.

None of this makes me an AI sceptic, and none of the good results this year make me an enthusiast. Neither position is complete. What I've tried to do is be specific: this helped here, it cost that there, and here's what I'd check before trusting it.

## Releasing work changes its obligations

The last theme came out of building things rather than writing about them. [AI Enables Projects Before They Are Ready to Be Released]({% post_url 2026-09-27-ai-enables-projects-before-release %}) argued that agentic development lowers the cost of getting an idea to a working repository, and that this moves the hard question later. A functioning repository is evidence that something is possible. It isn't yet a promise to anyone. Publishing is the moment you make that promise, and the promise includes support, security reporting, maintenance and a clear statement of what's out of scope.

I've been living with that since. [Pheromone](https://github.com/abuxton/pheromone) is public, but public isn't the same as production-ready, and its own security policy says so. A Claude Code session came back to it after eight months away this month and found drift that the documented structure had allowed to build up. Writing decisions down doesn't maintain them. That's exactly the kind of thing January is for.

So here's what I think is still unresolved going into 2027:

- **How much of the discipline belongs to the repository, and how much to the tool?** This year I moved from GitHub Copilot to Claude Code for most drafting. Some of the structure survived the change and some didn't.
- **What does reviewed work look like at this speed?** I can now get from idea to working tool in an afternoon. My review hasn't got faster to match, and I'm not sure it should.
- **Who is left out?** Cost, hardware and burnout all decide who gets to work this way, and none of them is solved by a better model.

## A short break, and then January

That's 2026. Thank you for reading, whether you followed the Terraform posts, the agent harness posts, or just turned up for the LEDs in December.

The blog is taking a short break now. It's back on **Sunday 3 January 2027** with the first of five weekly posts on how [Pheromone](https://github.com/abuxton/pheromone) is being developed: its structure, its decision records, where human judgement sits, the evidence behind it and what it means to look after it in public. If you'd like the context first, the [prelude](/ai/development/2026/12/20/pheromone-prelude-claude-code-until.html) went out on 20 December.

Wherever you are, and whatever you observe at this time of year, I hope you find rest, connection, and a gentle start to 2027.

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
