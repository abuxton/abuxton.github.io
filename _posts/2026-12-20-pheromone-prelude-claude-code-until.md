---
layout: post
title: "Before January: Claude Code, Pheromone, and the Move to Until"
date: 2026-12-20 09:00:00 +0000
categories: [ai, development]
tags: [pheromone, claude-code, agents, spec-driven-development, speckit, until, adr]
---

This is a short one, I promise. Something has changed in how [Pheromone](https://github.com/abuxton/pheromone) is being built, and the January series about it will make a lot more sense if I own up to it first.

In January I'm writing five posts, one a week, about how Pheromone is developed: how it's structured, its architecture decision records (ADRs), its agentic skills, its evidence and how it's looked after. They're about the practice, not the product. Pheromone is public, but it is very much not finished, and I'm not going to stand here and pretend otherwise. You'd only find out.

Two things have moved since I planned that series. The coding agent changed, and the way the work gets planned is about to change as well.

## I wandered off, and a different agent picked it up

Pheromone started in March 2026 with GitHub Copilot. Then, in the grand tradition of side projects everywhere, it stopped. No commits between April and 12 December. Eight months. I'd love to tell you it was resting. It was not resting.

On 12 December I opened it up with [Claude Code](https://claude.com/claude-code) and asked it to get reacquainted, which is a polite way of saying "please work out what I was doing, because I can't remember". It had nothing to go on but the repository itself: the [ADR index](https://github.com/abuxton/pheromone/blob/f664e8e/docs/adr/INDEX.md), the specs, the constitution and [`AGENTS.md`](https://github.com/abuxton/pheromone/blob/f664e8e/AGENTS.md). Turns out that was enough to work from. It was also more than enough to find things wrong with.

In one day it:

- synced the ADR index with the ADR files, which had quietly drifted apart ([#140](https://github.com/abuxton/pheromone/pull/140));
- upgraded Go and patched the vulnerable dependencies ([#141](https://github.com/abuxton/pheromone/pull/141));
- made CI, CodeQL and the security scan run on every pull request ([#143](https://github.com/abuxton/pheromone/pull/143));
- fixed two access-control bugs in the API ([#145](https://github.com/abuxton/pheromone/pull/145), [#146](https://github.com/abuxton/pheromone/pull/146));
- found that the GoSec scan had been happily analysing nothing at all, fixed it, and then fixed what it found once it could actually see ([#148](https://github.com/abuxton/pheromone/pull/148));
- got pre-commit passing and running in CI, and took the lint backlog from 60 findings to 0 ([#149](https://github.com/abuxton/pheromone/pull/149), [#150](https://github.com/abuxton/pheromone/pull/150));
- wrote a [delivery roadmap](https://github.com/abuxton/pheromone/blob/f664e8e/.specify/memory/plan-004-roadmap.md) in four milestones, the first of which is now done ([#151](https://github.com/abuxton/pheromone/pull/151)).

The GoSec one stings a bit. I had a green security check for months, and it was green because it wasn't looking. That's not a security scan, that's a nice colour.

It also opened about fifteen issues. Some of them are honest admissions that the code does less than the documents suggest: the server doesn't serve gRPC yet ([#133](https://github.com/abuxton/pheromone/issues/133)), the store isn't wired in ([#134](https://github.com/abuxton/pheromone/issues/134)), and the agent doesn't run its reasoning loop ([#135](https://github.com/abuxton/pheromone/issues/135)). So, to be clear, the "agentic platform" currently has an agent that loads its config and then has a little sit down.

The rest are decisions it left for me: which ADRs to actually accept ([#126](https://github.com/abuxton/pheromone/issues/126) to [#129](https://github.com/abuxton/pheromone/issues/129)), and what the agent should be allowed to run on the host before any of that reasoning loop gets wired up ([#147](https://github.com/abuxton/pheromone/issues/147)).

That split is the bit I find most interesting. The agent did the work that had a right answer. It wrote down, and then stopped at, the work that needed someone to make a call. Annoyingly, that someone is me.

## In Claude's words

It felt a bit rude to write about what Claude did without letting it speak for itself, so I asked. This is what it wrote, unedited:

> I don't remember Pheromone between sessions. Each time I start, the repository is all I have, so the ADRs, the specs and `AGENTS.md` are not background reading for me. They are the project. When they disagreed with each other or with the code, I couldn't ask what someone had meant in March. I could only record the disagreement as an issue and fix the parts where the code itself showed what was right.
>
> That is also where I stopped. Accepting an ADR, or deciding how much a shell command may do on someone's machine, is a judgement about what the project should be. I can lay out the options and the evidence. The decision belongs to the maintainer, and I would rather leave an open issue than a quiet assumption.
>
> The structure in this repository outlasted the tool that wrote most of it. It did not keep itself up to date. Both of those are true, and January's posts should show both.

"It did not keep itself up to date." Fair. Harsh, but fair.

## From specs to plans

Pheromone was built spec-first. Most of the early work went through [Speckit](https://github.com/abuxton/pheromone/blob/f664e8e/speckit.yml): a [constitution](https://github.com/abuxton/pheromone/blob/f664e8e/.specify/memory/constitution.md), then a spec, a plan and a task list for each feature, with an agent for each stage. [User access control](https://github.com/abuxton/pheromone/tree/f664e8e/specs/001-user-access-control) is the fullest example, all the way from research and a data model through to contracts and tasks.

OpenSpec skills are installed in there too. Installed is the operative word. They never became how the work actually got done, and I'll be honest about the difference in January, because "I installed it" and "I used it" are not the same sentence, however much my GitHub history would like them to be.

The next step is [Until](https://until.dev/readme). It keeps the plan in Git, like the specs do, but carves the work up differently: a ticket becomes a plan, a person reviews the plan, agents claim the jobs in it, and a check confirms the result.

Why Until? Full disclosure, because that's how this blog works: I'm friends with the people who build it. That's not the only reason, though. The way it works lines up with what I'm interested in and how I actually use AI, so it's a good fit for Pheromone, and I'll be talking it through with the team behind it (hello, Dylan) as we go. You can weigh what I say about it with that in mind.

I'm setting it up on Pheromone now and haven't used it on real work yet, so I'm not going to tell you what it's like. That would be making it up, and I'd rather tell you in January, with examples, including the bits that go wrong.

What I want to find out is fairly simple. Spec-driven development gave the agent an awful lot to read. Does a reviewed plan give me a better place to put my judgement? Or just a new place to forget to?

## What January covers

- **3 January:** how the repository and its decisions are structured, and which parts survived the change of agent.
- **10 January:** ADRs and specs as a discipline, including what drifted while nobody was looking (me, I was nobody).
- **17 January:** skills, the move to Until, and where human judgement sits.
- **24 January:** evidence, local environments and observability.
- **31 January:** security, identity and looking after a public project.

See you on the 3rd. Bring coffee.

## Sources

Pheromone links are pinned to commit [`f664e8e`](https://github.com/abuxton/pheromone/tree/f664e8e).

- [Pheromone](https://github.com/abuxton/pheromone) and its [ADR index](https://github.com/abuxton/pheromone/blob/f664e8e/docs/adr/INDEX.md)
- [Plan 004: delivery roadmap](https://github.com/abuxton/pheromone/blob/f664e8e/.specify/memory/plan-004-roadmap.md)
- [Speckit specs](https://github.com/abuxton/pheromone/tree/f664e8e/specs) and [`.specify/`](https://github.com/abuxton/pheromone/tree/f664e8e/.specify)
- [Until](https://until.dev/readme)
- [Claude Code](https://claude.com/claude-code)

_This series was planned with GitHub Copilot and drafted with Claude Code._

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
