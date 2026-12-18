---
layout: post
title: "Before January: Claude Code, Pheromone, and the Move to Until"
date: 2026-12-20 09:00:00 +0000
categories: [ai, development]
tags: [pheromone, claude-code, agents, spec-driven-development, speckit, until, adr]
---

This is a short one. Something has changed in how [Pheromone](https://github.com/abuxton/pheromone) is being built, and the January series about it will make more sense if I say so first.

In January I'm writing five weekly posts about how Pheromone is developed: its structure, its architecture decision records (ADRs), its agentic skills, its evidence and its stewardship. They are about the practice, not the product. Pheromone is a public project, but it is not finished, and I'm not going to pretend otherwise.

Two things have moved since I planned that series. The coding agent changed, and the way work gets planned in the repository is about to change too.

## A different agent picked it up

Pheromone started in March 2026 with GitHub Copilot. Then it stopped. There were no commits between April and 12 December.

On 12 December I opened the repository with [Claude Code](https://claude.com/claude-code) and asked it to get reacquainted. It had nothing to go on but the repository: the [ADR index](https://github.com/abuxton/pheromone/blob/f664e8e/docs/adr/INDEX.md), the specs, the constitution and [`AGENTS.md`](https://github.com/abuxton/pheromone/blob/f664e8e/AGENTS.md). That turned out to be enough to work from, and more than enough to find problems in.

In one day it:

- synced the ADR index with the ADR files, which had drifted apart ([#140](https://github.com/abuxton/pheromone/pull/140));
- upgraded Go and patched vulnerable dependencies ([#141](https://github.com/abuxton/pheromone/pull/141));
- made CI, CodeQL and the security scan run on every pull request ([#143](https://github.com/abuxton/pheromone/pull/143));
- fixed two access-control bugs in the API ([#145](https://github.com/abuxton/pheromone/pull/145), [#146](https://github.com/abuxton/pheromone/pull/146));
- found that the GoSec scan had been quietly analysing nothing, and fixed it along with what it then found ([#148](https://github.com/abuxton/pheromone/pull/148));
- got pre-commit passing and running in CI, and took the lint backlog from 60 findings to 0 ([#149](https://github.com/abuxton/pheromone/pull/149), [#150](https://github.com/abuxton/pheromone/pull/150));
- wrote a [delivery roadmap](https://github.com/abuxton/pheromone/blob/f664e8e/.specify/memory/plan-004-roadmap.md) in four milestones, the first of which is now done ([#151](https://github.com/abuxton/pheromone/pull/151)).

It also opened about fifteen issues. Some are honest admissions that the code does less than the documents suggest: the server doesn't serve gRPC yet ([#133](https://github.com/abuxton/pheromone/issues/133)), the store isn't wired in ([#134](https://github.com/abuxton/pheromone/issues/134)), and the agent doesn't run its reasoning loop ([#135](https://github.com/abuxton/pheromone/issues/135)). Others are decisions it left for me: which ADRs to accept ([#126](https://github.com/abuxton/pheromone/issues/126)–[#129](https://github.com/abuxton/pheromone/issues/129)), and what the agent should be allowed to execute on the host before any of that loop gets wired up ([#147](https://github.com/abuxton/pheromone/issues/147)).

That split is the part I find most interesting. The agent did the work that had a right answer. It wrote down, and then stopped at, the work that needed someone to decide.

## In Claude's words

I asked Claude to say what its part was, in its own words. This is what it wrote:

> I don't remember Pheromone between sessions. Each time I start, the repository is all I have, so the ADRs, the specs and `AGENTS.md` are not background reading for me. They are the project. When they disagreed with each other or with the code, I couldn't ask what someone had meant in March. I could only record the disagreement as an issue and fix the parts where the code itself showed what was right.
>
> That is also where I stopped. Accepting an ADR, or deciding how much a shell command may do on someone's machine, is a judgement about what the project should be. I can lay out the options and the evidence. The decision belongs to the maintainer, and I would rather leave an open issue than a quiet assumption.
>
> The structure in this repository outlasted the tool that wrote most of it. It did not keep itself up to date. Both of those are true, and January's posts should show both.

## From specs to plans

Pheromone was built spec-first. Most of the early work went through [Speckit](https://github.com/abuxton/pheromone/blob/f664e8e/speckit.yml): a [constitution](https://github.com/abuxton/pheromone/blob/f664e8e/.specify/memory/constitution.md), then a spec, a plan and a task list for each feature, with a set of agents for each stage. [User access control](https://github.com/abuxton/pheromone/tree/f664e8e/specs/001-user-access-control) is the fullest example, from research and data model through to contracts and tasks. OpenSpec skills are installed in the repository too, but they never became how the work was actually done, and I'll be honest about that difference in January.

The next step is [Until](https://until.dev/readme). It keeps the plan in Git, like the specs, but organises the work differently: a ticket becomes a plan, a person reviews the plan, agents claim the jobs in it, and a check confirms the result. I'm setting it up on Pheromone now and haven't used it on real work yet, so I'm not going to tell you what it's like. I'll tell you in January, with examples.

What I want to find out is simple. Spec-driven development gave the agent a great deal to read. Does a reviewed plan give me a better place to put my judgement?

## What January covers

- **3 January:** how the repository and its decisions are structured, and which parts survived the change of agent.
- **10 January:** ADRs and specs as a discipline, including what drifted while nobody was looking.
- **17 January:** skills, the move to Until, and where human judgement sits.
- **24 January:** evidence, local environments and observability.
- **31 January:** security, identity and looking after a public project.

See you on the 3rd.

## Sources

Pheromone links are pinned to commit [`f664e8e`](https://github.com/abuxton/pheromone/tree/f664e8e).

- [Pheromone](https://github.com/abuxton/pheromone) and its [ADR index](https://github.com/abuxton/pheromone/blob/f664e8e/docs/adr/INDEX.md)
- [Plan 004: delivery roadmap](https://github.com/abuxton/pheromone/blob/f664e8e/.specify/memory/plan-004-roadmap.md)
- [Speckit specs](https://github.com/abuxton/pheromone/tree/f664e8e/specs) and [`.specify/`](https://github.com/abuxton/pheromone/tree/f664e8e/.specify)
- [Until](https://until.dev/readme)
- [Claude Code](https://claude.com/claude-code)

_This series was planned with GitHub Copilot and drafted with Claude Code._

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
