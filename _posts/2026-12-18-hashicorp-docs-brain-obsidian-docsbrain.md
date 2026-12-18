---
layout: post
title: "A HashiCorp Docs Brain in Obsidian, and the Toolkit It Turned Into"
date: 2026-12-18 11:44:48 +0000
categories: [ai, development]
tags: [obsidian, hashicorp, terraform, vault, agents, claude-code, docsbrain, python, uv, llms-txt]
image:
  path: /assets/img/posts/hashicorp-docs-brain/graph.png
  alt: The Obsidian graph of the HashiCorp docs brain, with each product's notes clustered in its own colour
---

I wanted a HashiCorp brain. Not a chatbot, and definitely not another tab with developer.hashicorp.com open in it next to the other eleven. A brain: every page of the HashiCorp docs as plain Markdown, linked together, that I can poke around in [Obsidian](https://obsidian.md) and that an agent can read instead of confidently making things up about Vault namespaces. Terraform, Vault, Consul, Nomad, Packer, Boundary, HCP, the lot. Community, Enterprise and HCP editions. Latest version only.

One rule, set before anything else: I am not maintaining it. I've hand-curated enough wikis in my time to know exactly how that ends, which is six months later with a page called `OLD - do not use (2)`. If it can't be rebuilt from upstream with one command, it isn't worth having.

So on Thursday morning I asked [Claude Code](https://claude.com/claude-code) for a plan. By Friday lunchtime I had [obsidian-vault-hashicorp](https://github.com/abuxton/obsidian-vault-hashicorp), 5,749 notes that rebuild in under a minute, *and* the reusable bits had already been ripped out into their own toolkit, [docsbrain](https://github.com/abuxton/obsidian-vault-docsbrain). Idea, build, step back, refactor. About four hours of actual development, on a Friday, which my own GitHub profile describes as sacred. So much for that.

I'll be honest: the speed is the bit that's stuck with me. Not the typing speed, I've seen agents type fast before. The speed of getting from "I wonder if" to "right, that's working, now what's wrong with how it's shaped?"

![The Obsidian graph of the HashiCorp docs brain, with each product's notes clustered in its own colour](/assets/img/posts/hashicorp-docs-brain/graph.png)
_The finished article, coloured by product. Prettier than it has any right to be. Generated from [hashicorp/web-unified-docs](https://github.com/hashicorp/web-unified-docs), © HashiCorp, Inc., licensed under the [Business Source License 1.1](https://github.com/hashicorp/web-unified-docs/blob/main/LICENSE)._

## Surely someone's done this already?

That was the first question, before a line of code. I asked for a proper look round GitHub, because there's nothing more embarrassing than spending a day building something that's sat there with 2,000 stars the whole time.

Nobody had. The nearest neighbours sit alongside it rather than on top of it:

- [hashicorp/terraform-mcp-server](https://github.com/hashicorp/terraform-mcp-server) does the registry and live HCP Terraform data, but doesn't search the product docs.
- [hashicorp/agent-skills](https://github.com/hashicorp/agent-skills) teaches agents how to write Terraform and Packer.
- Karpathy's [LLM Wiki gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) and [claude-obsidian](https://github.com/AgriciDaniel/claude-obsidian) are good models for laying out a vault for agents: an index note and an `AGENTS.md`.

And nothing that turns HashiCorp's MDX into a vault, so custom it was. I answered six scoping questions, got a four-step plan back, and, in a rare show of restraint, left it overnight.

## What's actually in web-unified-docs

[hashicorp/web-unified-docs](https://github.com/hashicorp/web-unified-docs) is the source of developer.hashicorp.com, and it is not small. About 84,000 `.mdx` files, because it keeps *every* version of every product under `content/<product>/<version>/`. Nobody wants Vault 1.4 docs in their brain. Least of all an agent that'll happily quote them at you.

The good news was that HashiCorp had already done most of the hard thinking:

- **The site knows which version is latest.** Its own build scripts work it out, so the importer does it the same way rather than me inventing a clever rule and getting it wrong.
- **The sidebars are data.** Each product's navigation is JSON, which makes it a ready-made set of hub notes.
- **Links are site URLs.** `/vault/docs/secrets/kv` maps straight to a note at `vault/docs/secrets/kv.md`, so turning links into wikilinks is a lookup, not guesswork.
- **It's MDX, not Markdown.** Partials via `@include`, and JSX components like `<Tabs>` and `<Note>` that Obsidian has never heard of and wouldn't thank you for. They get resolved or flattened into Markdown and callouts.

## Friday morning, before the coffee went cold

I attached an empty repo and said crack on. First job, apparently, was pointing out that my local folder was called `obsidian-hashicorp-vault` and the repo was `obsidian-vault-hashicorp`. That one's on me. I said I'd fix it later. Reader, it did get fixed. Eventually.

Eighteen minutes after that, [PR 1](https://github.com/abuxton/obsidian-vault-hashicorp/pull/1) was up: a Python package called `hcbrain` that clones web-unified-docs, picks the latest version of each product, converts every page and writes the vault. 5,749 notes across 12 products in about 30 seconds.

Then came the first decision that was genuinely mine. The generated notes are about 60 MB, and HashiCorp's docs are under the Business Source License. Commit them to a public repo? No. Absolutely not. The repo holds the tooling, which is MIT, and everyone builds their own vault locally. That one decision survived everything that came after, which is more than I can say for most of my decisions.

The next couple of hours were a run of small, quick PRs:

- **uv and a thin Makefile** ([PR 2](https://github.com/abuxton/obsidian-vault-hashicorp/pull/2)). I asked what it would use to orchestrate the thing. The answer was both, each doing one job: uv for Python and dependencies, `make` as the front door, so humans and agents only need to remember `make setup` and `make sync`. No tox, no nox, no just. I didn't argue.
- **The organiser** ([PR 4](https://github.com/abuxton/obsidian-vault-hashicorp/pull/4)). I wanted it colourful, and grouped in a way that made sense to someone who's actually used the products: API, clients, Enterprise, SaaS, Validated Designs, all cross-referenced. Every note now gets a `type` and an `edition`, there are cross-product hubs like *All - API reference* and *All - HCP (SaaS)*, every product has its own colour, and the Validated Designs link back to their products.
- **Certification study guides.** The tutorials aren't in web-unified-docs, and when the agent asked whether it should fetch them all from developer.hashicorp.com, the answer was a firm no. Only the certification study guides come in, things like the [Terraform Associate study guide](https://developer.hashicorp.com/terraform/tutorials/certification-004/associate-study-004), with every exam objective linked to its docs note. Everything else stays a link. Be nice to other people's websites.
- **llms.txt and `make open`** ([PR 5](https://github.com/abuxton/obsidian-vault-hashicorp/pull/5), [PR 6](https://github.com/abuxton/obsidian-vault-hashicorp/pull/6)). More on those in a minute.
- **Polish** ([PR 7](https://github.com/abuxton/obsidian-vault-hashicorp/pull/7), [PR 8](https://github.com/abuxton/obsidian-vault-hashicorp/pull/8)): Validated Designs in a lighter shade of their product's colour, tags shown in the graph, an MIT licence, issue templates and Dependabot. The cloud sandbox wasn't allowed to change the repo's settings, so I got handed a little script to run myself. Fair. I'd not let me near my settings either.

Somewhere in the middle of that I also spun off a side thread to spec the next feature, [issue 3](https://github.com/abuxton/obsidian-vault-hashicorp/issues/3): linking the community clients and Go SDKs to their source on GitHub. It's written up and sitting there, being patient.

## Making it useful to agents, not just me

The vault is for agents as much as it's for me, so every build writes:

- **`AGENTS.md`** inside the vault, describing the layout and every note property.
- **`_meta/index.jsonl`**, one line of JSON per note: title, description, product, edition, URL. An agent doesn't need Obsidian at all. `grep` does the job:

  ```bash
  grep -i '"product": "vault"' brain/_meta/index.jsonl | grep -i kv
  ```

- **`llms.txt`** at the root of the repo. On websites, llms.txt mostly gets ignored. In a developer repo, as a setup guide for agents, it actually earns its keep. Tell your agent:

  ```text
  Fetch https://raw.githubusercontent.com/abuxton/obsidian-vault-hashicorp/main/llms.txt and follow it to set up the HashiCorp docs brain.
  ```

  and it clones the repo, runs `make setup` and `make sync`, installs Obsidian and opens the vault.

That last bit needed a rule, because "opens the vault" means editing Obsidian's own settings file and possibly quitting Obsidian while you're using it. So anything that touches my apps or settings explains itself by default and only acts when told. `make open` prints what it would do. `make open Y=1` does it. An agent following `llms.txt` is told to show you that output and ask first. It's [do-nothing scripting](https://blog.danslimmon.com/2019/07/15/do-nothing-scripting-the-key-to-gradual-automation/), basically, which I bang on about to anyone who'll stand still long enough.

## Then I wanted another one

By mid-morning the HashiCorp brain did what I wanted, and naturally I immediately wanted the same thing for another documentation set. The obvious move was to copy `hcbrain` and hack at it. I've done that before. I've lived with the consequences before. Two forks of the same code drifting apart quietly until one day neither of them works and you can't remember why.

So instead we stopped and asked what in it was actually about HashiCorp. Not much, as it turned out. Picking the latest version, reading MDX and reading the sidebar JSON were HashiCorp's. Everything else wasn't: turning links into wikilinks, writing notes with properties, hubs per navigation tree, product, type and edition, the Home note, colours and graph settings, the agent index and a build report.

That became [docsbrain](https://github.com/abuxton/obsidian-vault-docsbrain), a public, MIT-licensed toolkit in two halves:

- **The core** knows nothing about any docs source. It clones upstream, rewrites links, writes notes and hubs, organises and colours the vault, and writes the agent index.
- **Adapters** each know one docs format. They pick the latest version, convert pages to Markdown and read the navigation. The HashiCorp code became the `mdx` adapter.

The [design doc](https://github.com/abuxton/obsidian-vault-docsbrain/blob/main/docs/DESIGN.md) has the gory details. The HashiCorp repo was ported onto it in [PR 11](https://github.com/abuxton/obsidian-vault-hashicorp/pull/11), and now holds little more than `config/brain.yaml`, a taxonomy file, the Makefile, `llms.txt` and some tests. It pins a tagged docsbrain release, and `make sync` and `make open` work exactly as before. Which is the whole point of a refactor, and also the bit people usually skip.

One firm rule for the split: **dependencies go one way.** Each brain depends on docsbrain and pins a release. docsbrain never names or knows about the brains that use it, and the brains don't talk about each other. A toolkit that gossips about its users is a toolkit you can't trust, and this way any brain can be public or private without docsbrain caring either way.

Then the toolkit went through four tagged releases before lunch:

- **v0.1.0**: the core and the `mdx` adapter.
- **v0.1.1**: notes stopped getting a tag for every docs section. With tags shown in the graph, those had turned my lovely colourful graph into a big grey cloud of tag nodes. Now it looks like the picture above.
- **v0.2.0**: several vaults from one brain. A big docs source can be split into separate vaults, listed under `vaults:` in `brain.yaml`. `docsbrain sync --vault <name>` and `open --vault <name>` work on one at a time, so a Makefile can offer `make sync-<vault>` and `make open-<vault>`. A link to a page in another vault becomes an `obsidian://open` link to that vault, a product can live in more than one vault, and some products can be link-only, listed on Home but not imported.
- **v0.3.0**: syncing one vault downloads only what that vault needs, and ridiculously long lines in code blocks get capped, so one example output full of numbers can't turn a note into a brick.

Starting a new brain now looks like this:

```bash
uv add "docsbrain @ git+https://github.com/abuxton/obsidian-vault-docsbrain@v0.3.0"
# write config/brain.yaml: upstream repo, licence, adapter, products
uv run docsbrain status
uv run docsbrain sync
uv run docsbrain open      # explains only; add -y to actually register the vault
```

A new docs format means writing an adapter. A new docs set in a format docsbrain already reads is just a config file.

## The numbers, checked this morning

From a fresh `make sync` on a cloud machine with an empty cache:

| | |
| -- | -- |
| Notes | 5,749 across 12 products, from 27 upstream folders |
| Hubs | 98, of which 47 come straight from the site's navigation |
| Wikilinks | 39,262 |
| Size | about 76 MB |
| Time | 46 seconds, including the clone |

Terraform is the biggest product at 1,683 notes, then Vault at 947 and Consul at 767. And in the interest of honesty: about 2,400 links still go to the website rather than to a note. Mostly those are links to older versions and to Terraform Enterprise release notes, which aren't imported. The build report lists every one of them. It's a known gap, not a hidden one, and I'd rather tell you than have you find it.

## Have a go

```bash
git clone https://github.com/abuxton/obsidian-vault-hashicorp.git
cd obsidian-vault-hashicorp
make setup                         # uv sorts out Python and dependencies
make sync                          # or: make sync PRODUCTS=vault,terraform
make open                          # tells you what it would change
make open Y=1                      # registers brain/ in Obsidian and opens Home
```

You need git, make and [uv](https://docs.astral.sh/uv/). Or hand the `llms.txt` line above to your agent and go and put the kettle on.

## The licensing bit, plainly

- **The tooling is MIT.** That's docsbrain, and the config and Makefile in the HashiCorp brain repo.
- **The docs are not.** They're HashiCorp's, under BUSL-1.1. Neither repo contains them: you build the vault on your own machine. Every generated note carries an attribution footer, and the vault ships its own `LICENSE.md`. If you share a built vault, follow HashiCorp's terms.
- **Not affiliated.** This isn't a HashiCorp project, and it isn't endorsed by HashiCorp or IBM. It's just me, scratching an itch.

## Who did what

| Me | Claude Code |
| -- | ----------- |
| Asked whether anyone had done it already | Checked, found nobody, and found the neighbours worth linking to |
| Answered six scoping questions | Turned them into a four-step plan |
| Got the folder name wrong | Noticed |
| Decided generated notes never get committed | Built the importer, and kept the repo tooling-only |
| Asked for colour, groups and cross-references | Designed the types, editions, hubs and colours |
| Stopped it scraping the whole website | Imported the certification guides and linked every objective |
| Set the "explain first, act with `Y=1`" rule | Wrote `llms.txt` and `make open` to follow it |
| Wanted another brain and asked for a toolkit | Split the core from the adapters and ported the HashiCorp brain |
| Set the one-way dependency rule | Kept docsbrain free of any mention of who uses it |
| Reviewed, merged, and drank coffee | Wrote the first draft of this post, which I then made less polite |

I didn't write a line of the Python, and I'm not going to pretend otherwise. What I did was decide things. What's in scope, what gets committed, what gets scraped, what's allowed to touch my machine, and when one project should become two. Every one of those changed the code, and not one of them was something I'd want an agent deciding for me.

What genuinely surprised me was the pace of the *thinking*. Going from an idea to a working vault before the coffee went cold is impressive, but I half expected that. What I didn't expect was that it would be cheap enough to then stop, look at what was actually generic, and refactor it into something reusable *the same morning*. That refactor is normally the bit that gets put off for months, and then years, and then forever. This time it just happened, because the cost of doing it right had dropped below the cost of doing it lazily.

And it isn't just the refactor. The docs got done too. Proper ones: a README, a usage guide, a contributing guide, a design doc, `AGENTS.md` and `llms.txt`, written alongside the code rather than promised for "next sprint". Then there's the vault itself, which is docs all the way down, rebuilt from upstream every time instead of slowly rotting in a wiki. Docs are usually the first thing to go when you're in a hurry, and they're [technical debt](https://en.wikipedia.org/wiki/Technical_debt) just as much as the dodgy code is: you borrow time now and pay it back later, with interest, usually at 2am, usually to whoever inherits it. This time nothing got borrowed. Who needs technical debt? Not me. I've got enough of the other kind.

That's the bit worth thinking about. Now, if you'll excuse me, it's still Friday.

## References

- [obsidian-vault-hashicorp](https://github.com/abuxton/obsidian-vault-hashicorp) and its [llms.txt](https://raw.githubusercontent.com/abuxton/obsidian-vault-hashicorp/main/llms.txt)
- [docsbrain](https://github.com/abuxton/obsidian-vault-docsbrain), its [design doc](https://github.com/abuxton/obsidian-vault-docsbrain/blob/main/docs/DESIGN.md) and [releases](https://github.com/abuxton/obsidian-vault-docsbrain/tags)
- [hashicorp/web-unified-docs](https://github.com/hashicorp/web-unified-docs) and [developer.hashicorp.com](https://developer.hashicorp.com)
- [hashicorp/terraform-mcp-server](https://github.com/hashicorp/terraform-mcp-server)
- [hashicorp/agent-skills](https://github.com/hashicorp/agent-skills)
- [Karpathy's LLM Wiki gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)
- [claude-obsidian](https://github.com/AgriciDaniel/claude-obsidian)
- [Do-nothing scripting](https://blog.danslimmon.com/2019/07/15/do-nothing-scripting-the-key-to-gradual-automation/)
- [Obsidian](https://obsidian.md) and [uv](https://docs.astral.sh/uv/)
- [Claude Code](https://claude.com/claude-code)

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
