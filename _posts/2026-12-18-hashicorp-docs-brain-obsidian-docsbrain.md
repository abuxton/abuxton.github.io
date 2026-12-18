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

I wanted a HashiCorp brain. Not a chatbot, a brain: every page of the HashiCorp docs as plain Markdown notes, linked together, that I can browse in [Obsidian](https://obsidian.md) and that an agent can read without guessing. Terraform, Vault, Consul, Nomad, Packer, Boundary, HCP, the lot, across Community, Enterprise and HCP editions, latest version only. And I was not going to maintain it by hand. If it couldn't be rebuilt from upstream with one command, it wasn't worth having.

On Thursday morning I asked [Claude Code](https://claude.com/claude-code) for a plan. By Friday lunchtime I had [obsidian-vault-hashicorp](https://github.com/abuxton/obsidian-vault-hashicorp), a vault of 5,749 notes that builds in under a minute, and the generic parts of it had already been pulled out into a separate toolkit, [docsbrain](https://github.com/abuxton/obsidian-vault-docsbrain), that can do the same for other documentation sets. Ideation, implementation, then stepping back and refactoring, in about four hours of actual development. That's the bit that still surprises me.

![The Obsidian graph of the HashiCorp docs brain, with each product's notes clustered in its own colour](/assets/img/posts/hashicorp-docs-brain/graph.png)
_The graph, coloured by product. Generated from [hashicorp/web-unified-docs](https://github.com/hashicorp/web-unified-docs), © HashiCorp, Inc., licensed under the [Business Source License 1.1](https://github.com/hashicorp/web-unified-docs/blob/main/LICENSE)._

## Has anyone done this already?

The first thing I asked for wasn't code. It was a look round GitHub for anyone who'd already built an Obsidian vault from the HashiCorp docs. Nobody had. The nearest neighbours sit alongside it rather than overlapping:

- [hashicorp/terraform-mcp-server](https://github.com/hashicorp/terraform-mcp-server) covers the registry and live HCP Terraform data, but doesn't search the product docs.
- [hashicorp/agent-skills](https://github.com/hashicorp/agent-skills) covers how agents should write Terraform and Packer.
- Karpathy's [LLM Wiki gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) and [claude-obsidian](https://github.com/AgriciDaniel/claude-obsidian) are good models for laying out a vault for agents: an index note and an `AGENTS.md`.

There was no off-the-shelf converter from HashiCorp's MDX docs to a vault, so the importer had to be custom. I answered six questions (who it's for, which products, which versions, how it stays fresh, how much curation, what I already had), got a four-step plan back, and left it overnight.

## What web-unified-docs actually looks like

[hashicorp/web-unified-docs](https://github.com/hashicorp/web-unified-docs) is the source of developer.hashicorp.com. It's big: about 84,000 `.mdx` files, because it keeps *every* version of every product under `content/<product>/<version>/`. The useful discoveries were:

- **The site already knows which version is latest.** Its own build scripts work that out, so the importer does it the same way rather than inventing a rule.
- **The sidebars are data.** Each product's navigation lives in JSON files, which makes them ready-made hub notes.
- **Links are site URLs.** `/vault/docs/secrets/kv` in a page maps straight to a note at `vault/docs/secrets/kv.md`, so turning links into wikilinks is a lookup, not guesswork.
- **It's MDX, not Markdown.** Partials pulled in with `@include`, and JSX components like `<Tabs>` and `<Note>` that Obsidian has never heard of. Those get resolved or flattened into plain Markdown and callouts.

## Friday morning: the importer

I attached an empty repo and said go. Eighteen minutes later [PR 1](https://github.com/abuxton/obsidian-vault-hashicorp/pull/1) was up: a Python package called `hcbrain` that clones web-unified-docs, picks the latest version of each product, converts every page, and writes the vault. 5,749 notes across 12 products, in about 30 seconds.

Then came the first decision that was mine to make. The generated notes are about 60 MB, and HashiCorp's docs are under the [Business Source License 1.1](https://github.com/hashicorp/web-unified-docs/blob/main/LICENSE). Commit them to a public repo, or not? Not. The repo holds the tooling, which is MIT, and everyone builds their own vault locally. That rule survived everything that came after.

The next couple of hours went in small, quick PRs:

- **uv and a thin Makefile** ([PR 2](https://github.com/abuxton/obsidian-vault-hashicorp/pull/2)). I asked what it would use to orchestrate the project. The answer was both, each doing one job: uv for Python and dependencies, `make` as the front door so people and agents only need to remember `make setup` and `make sync`. No tox, no nox, no just.
- **The organiser** ([PR 4](https://github.com/abuxton/obsidian-vault-hashicorp/pull/4)). I wanted it colourised by product and broken down into sensible groups: API, clients, enterprise, SaaS, Validated Designs, all cross-referenced. Every note now gets a `type` and an `edition`, there are cross-product hubs like *All - API reference* and *All - HCP (SaaS)*, each product has its own colour in the graph and file explorer, and Validated Designs link to their products.
- **Certification study guides.** The tutorials aren't in web-unified-docs, and I didn't want the whole of developer.hashicorp.com scraped. So only the certification study guides come in, things like the [Terraform Associate study guide](https://developer.hashicorp.com/terraform/tutorials/certification-004/associate-study-004), with each exam objective linked to the matching docs note. Every other tutorial stays an external link.
- **llms.txt and `make open`** ([PR 5](https://github.com/abuxton/obsidian-vault-hashicorp/pull/5), [PR 6](https://github.com/abuxton/obsidian-vault-hashicorp/pull/6)). More on that below.
- **Polish** ([PR 7](https://github.com/abuxton/obsidian-vault-hashicorp/pull/7), [PR 8](https://github.com/abuxton/obsidian-vault-hashicorp/pull/8)): Validated Designs in a lighter shade of their product's colour, tags shown in the graph by default, an MIT licence, issue templates and Dependabot.

While that ran I spun off a separate thread to spec the next feature in [issue 3](https://github.com/abuxton/obsidian-vault-hashicorp/issues/3): linking the community clients and Go SDKs to their source on GitHub. That's written up and waiting.

## Making it agent-ready

The vault is for agents as much as for me, so every build writes:

- **`AGENTS.md`** in the vault, describing the layout and every note property.
- **`_meta/index.jsonl`**, one JSON line per note with its title, description, product, edition and URL. An agent doesn't need Obsidian at all; `grep` will do:

  ```bash
  grep -i '"product": "vault"' brain/_meta/index.jsonl | grep -i kv
  ```

- **`llms.txt`** at the repo root. On websites llms.txt is mostly ignored. But a setup guide for agents in a developer repo is exactly where it earns its keep. Tell any agent:

  ```text
  Fetch https://raw.githubusercontent.com/abuxton/obsidian-vault-hashicorp/main/llms.txt and follow it to set up the HashiCorp docs brain.
  ```

  and it clones the repo, runs `make setup` and `make sync`, installs Obsidian and opens the vault.

That last step needed a rule. Registering a vault means editing Obsidian's own settings file, and possibly quitting Obsidian. So anything that touches my apps or settings explains what it would do by default and only acts when told: `make open` prints the plan, `make open Y=1` does it. An agent following `llms.txt` is told to show me that output and ask first.

## Then I wanted a second one

By mid-morning the HashiCorp brain was doing what I wanted, and I wanted the same thing for another documentation set. The obvious move was to copy `hcbrain` and hack it. The better move was to stop and ask what in it was actually about HashiCorp.

Not much, it turned out. Picking the latest version, reading MDX and reading the sidebar JSON were HashiCorp-specific. Everything else wasn't: rewriting links into wikilinks, writing notes with properties, hubs per navigation tree, product, type and edition, the Home note, colours and graph settings, the agent index and a build report. So that became [docsbrain](https://github.com/abuxton/obsidian-vault-docsbrain), a public, MIT-licensed toolkit with two halves:

- **The core** knows nothing about any docs source. It clones upstream, rewrites links, writes notes and hubs, organises and colours the vault, and writes the agent index.
- **Adapters** know one docs format each. They pick the latest version, convert pages to Markdown and read the navigation. The HashiCorp code became the `mdx` adapter.

The [design doc](https://github.com/abuxton/obsidian-vault-docsbrain/blob/main/docs/DESIGN.md) has the details. The HashiCorp repo was ported onto it in [PR 11](https://github.com/abuxton/obsidian-vault-hashicorp/pull/11), and now holds little more than `config/brain.yaml`, a taxonomy file, the Makefile, `llms.txt` and some tests. It pins a tagged docsbrain release, and `make sync` and `make open` work exactly as before.

I set one firm rule for the split: **dependencies go one way.** Each brain depends on docsbrain and pins a release. docsbrain never names or knows about the brains that use it, and brains don't refer to each other. That keeps the toolkit generic and each brain independent.

After that the toolkit moved quickly, through four tagged releases before lunch:

- **v0.1.0**: the core and the `mdx` adapter.
- **v0.1.1**: notes stopped getting a tag per docs section. With tags shown in the graph, those had turned it into a cloud of grey tag nodes. Now it's coloured by product, as in the picture above.
- **v0.2.0**: several vaults from one brain. A big docs source can be split into separate vaults listed under `vaults:` in `brain.yaml`. `docsbrain sync --vault <name>` and `open --vault <name>` work on one at a time, so a Makefile can offer `make sync-<vault>` and `make open-<vault>`. A link to a page in another vault becomes an `obsidian://open` link to that vault, a product can sit in more than one vault, and some products can be link-only: listed on Home as web links, not imported.
- **v0.3.0**: syncing one vault downloads only what it needs, and very long lines in code blocks are capped so a single example output can't bloat a note.

Starting a new brain now looks like this:

```bash
uv add "docsbrain @ git+https://github.com/abuxton/obsidian-vault-docsbrain@v0.3.0"
# write config/brain.yaml: upstream repo, licence, adapter, products
uv run docsbrain status
uv run docsbrain sync
uv run docsbrain open      # explains only; add -y to register the vault
```

A new docs format means a new adapter. A new docs set in a format docsbrain already reads is just a config file.

## The numbers

From a fresh `make sync` on a cloud machine today, starting with an empty cache:

| | |
| -- | -- |
| Notes | 5,749 across 12 products, from 27 upstream folders |
| Hubs | 98, including 47 built from the site's navigation |
| Wikilinks | 39,262 |
| Size | about 76 MB |
| Time | 46 seconds, including the clone |

Terraform is the biggest product at 1,683 notes, then Vault at 947 and Consul at 767. About 2,400 links to the docs site stay as web links rather than wikilinks, mostly links to older versions and to Terraform Enterprise release notes, which aren't imported. The build report lists them all, so they're a known gap rather than a silent one.

## Try it

```bash
git clone https://github.com/abuxton/obsidian-vault-hashicorp.git
cd obsidian-vault-hashicorp
make setup                         # uv installs Python and dependencies
make sync                          # or: make sync PRODUCTS=vault,terraform
make open                          # explains what it would change
make open Y=1                      # registers brain/ in Obsidian and opens Home
```

You need git, make and [uv](https://docs.astral.sh/uv/). Or hand the `llms.txt` line above to your agent and let it do all that.

## Licensing, plainly

- **The tooling is MIT.** That's docsbrain and the HashiCorp brain repo's config and Makefile.
- **The docs are not.** They're HashiCorp's, under BUSL-1.1. The repos never contain them: you build the vault on your own machine. Every generated note carries an attribution footer, and the vault has its own `LICENSE.md`. If you share a built vault, follow HashiCorp's terms.
- **Not affiliated.** This isn't a HashiCorp project, and isn't endorsed by HashiCorp or IBM.

## Who did what

| Me | Claude Code |
| -- | ----------- |
| Asked for a plan and a look at prior art first | Found nothing like it, and found the neighbours worth linking to |
| Answered six scoping questions | Turned them into a four-step plan |
| Decided generated notes never get committed | Built the importer, then kept the repo tooling-only |
| Asked for colour, groups and cross-references | Designed the types, editions, hubs and colours |
| Limited tutorials to certification guides | Imported those and linked every objective to its docs |
| Set the "explain first, act with `Y=1`" rule | Wrote `llms.txt` and `make open` to follow it |
| Wanted a second brain, and asked for a toolkit | Split core from adapters, and ported the HashiCorp brain |
| Set the one-way dependency rule | Kept docsbrain free of any mention of the brains using it |
| Reviewed and merged | Wrote the first draft of this post from the project |

I didn't write any of the Python. What I did was decide: what's in scope, what gets committed, what gets scraped, what's allowed to touch my machine, and when one project should become two. Every one of those decisions changed the code, and none of them was something the agent should have decided for me.

What surprised me was the pace of the *thinking*, not the typing. It went from an idea to a working vault before breakfast was cold, and then, rather than piling features on, it was cheap enough to stop, look at what was actually generic and refactor it into something reusable, the same morning. That refactor is normally the bit that gets put off for months.

## References

- [obsidian-vault-hashicorp](https://github.com/abuxton/obsidian-vault-hashicorp) and its [llms.txt](https://raw.githubusercontent.com/abuxton/obsidian-vault-hashicorp/main/llms.txt)
- [docsbrain](https://github.com/abuxton/obsidian-vault-docsbrain), its [design doc](https://github.com/abuxton/obsidian-vault-docsbrain/blob/main/docs/DESIGN.md) and [releases](https://github.com/abuxton/obsidian-vault-docsbrain/tags)
- [hashicorp/web-unified-docs](https://github.com/hashicorp/web-unified-docs) and [developer.hashicorp.com](https://developer.hashicorp.com)
- [hashicorp/terraform-mcp-server](https://github.com/hashicorp/terraform-mcp-server)
- [hashicorp/agent-skills](https://github.com/hashicorp/agent-skills)
- [Karpathy's LLM Wiki gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)
- [claude-obsidian](https://github.com/AgriciDaniel/claude-obsidian)
- [Obsidian](https://obsidian.md) and [uv](https://docs.astral.sh/uv/)
- [Claude Code](https://claude.com/claude-code)

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)

