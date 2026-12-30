---
layout: post
title: "Dusting Off My Old Talks, and Then Everything Else"
date: 2026-12-30 11:34:03 +0000
categories: [ai, development]
tags: [presentations, marp, markdown, github-pages, devops, puppet, terraform, dojo, claude-code]
---

Right. Last night I asked Claude to sort out the tooling in my [presentations repo](https://github.com/abuxton/presentations), which was long overdue. This started as everything does with me: a chain reaction of updates and changes.  
I only meant to do the slides.

**[blog.abcdevelopment.co.uk/presentations](https://blog.abcdevelopment.co.uk/presentations/)**

There are seven talks up there. The oldest went into git in April 2014 and the newest in November 2022, four of them lean on Puppet, and one of those compares it to Minecraft.
They are old and dusty, very dusty. And I'll be honest: I forgot I had written them when this blog started rolling again. They just got pushed down the GitHub repo's front page and out of mind. 

## Three ways to write a slide

I'd obviously stopped mid-refactor some time ago. Two of the finished talks were on `main`. The other five were in an archive branch, where nobody was going to find them. Between them, they'd been written for three different tools: [remark](https://remarkjs.com), [Deckset](https://www.deckset.com) and [Showoff](https://github.com/puppetlabs/showoff). Whatever I was using that year, basically.

What I wanted was simple enough. Keep every talk, bring the old ones back, and make each one a markdown file I can present as slides or put on the web. Maybe then I'll write some new ones. maybe!

They're all [Marp](https://marp.app) now. Each talk is one `slides.md`, and `---` starts a new slide:

```markdown
---
marp: true
theme: abuxton
title: "Chicken or the Eggs"
header: "April 2014"
---

# Chicken or the Eggs!

![bg right:45% fit](_images/cote-orson-jimdavis.png)
```

`npm run build` turns that into a web page, and GitHub Pages serves it. The arrow keys move, `f` goes full screen and `p` opens the speaker notes. That works for you as well, by the way. My notes are public, so mind how you go.

My presentations were built at various parts of my career as a DevOps advocate and contributor, professional services consultant, sys admin, developer advocate, trainer and trainer of trainers. I think it shows that they don't teach you any solid solution; they talk to the audience about thinking about those things and the relationship between people, process and products. 

## Brave, then wrong

I didn't review the pull request. I thought, let's be brave, publish them, look at them live, and then we can fiddle.

Claude had warned me there'd be a setting to change afterwards, because Pages was probably still pointing at an old branch. I told it that was already done. It merged, and there was my site from November 2022, not a pixel different.

It was the setting. Pages was still serving a branch called `github-pages`, exactly as I'd been told. I changed it, the new site turned up, and I've deleted the old branch so I can't do that again.

## Complimentary

Then I asked for a typo pass.

There's a talk in there from March 2016 about using DevOps tools that look like rivals alongside each other. It was called "Complimentary not Competitive". With an I. As in, those are lovely shoes, Ansible.

It should be "complementary", and it had been wrong for ten years, in the title, on the first slide, at the size you use for the first slide. The README had a go at it too and came up with "Complimentary not Competative", which is two out of three words.

It's [Complementary, not Competitive](https://blog.abcdevelopment.co.uk/presentations/decks/comp/) now. "Terraform with Compliments" gets to keep its I, because that one's a pun. That's my story, anyway.

The wording's had a tidy, but the arguments are how I left them. MCollective's still in there. They're a record of what I was talking about at the time, so the dates are on them now, bottom right of every slide, and those came out of the git history.

One did get deleted. I thought "Terraform with Configuration Management" was a copy of another talk. It was the blank template. I'd given it a name and a folder in the repo, and never written a word of it.

## It looked like everything else

This is what the first version of the index looked like:

![The first index page: a cream background, a serif heading and eight white cards with red titles, one of them marked draft](/assets/img/posts/dusting-off-my-old-talks/before.jpg){: width="1300" height="909" }
_Version one. It was live for about forty minutes. "Complimentary" is top right, if you'd like to see it in the wild._

There's nothing wrong with it. It's the look my [dojo](https://blog.abcdevelopment.co.uk/dojo/) had, which came from the [`teach` skill](https://github.com/mattpocock/skills), and I think it looks generic. It didn't match the blog, and there was no link back to it either.

So I asked for options, based on this blog's own stylesheet. Claude mocked up three index pages, then three slide styles to go with them, using my real talks. All I had to do was pick.

I managed to make a mess of that. I said I liked style 1. There were two lists, in different orders, and Claude's style 1 was a bright comic strip with a colour for every talk. Mine was the plain one that matches the blog. It said which one it was building, I said no, and that was that sorted.

![The new index page: this blog's sidebar on the left, and each talk listed beside a picture of its title slide with a blue Live banner across the corner](/assets/img/posts/dusting-off-my-old-talks/after.jpg){: width="1300" height="900" }
_Now it's mine. Statler and Waldorf made the cut._

It's got the blog's sidebar, fonts and colours, it goes dark when your device does, and there's a way back to the blog. Each talk shows its own title slide. The banner across the corner says draft, live or archived. They're all live for now, but I'll be retiring some. Eventually. 

## And then everything else

Once the talks looked right, the lesson sites didn't. So the [dojo](https://blog.abcdevelopment.co.uk/dojo/), [Let it Glow](https://blog.abcdevelopment.co.uk/pihut-advent/) and the [motorcycle loom](https://blog.abcdevelopment.co.uk/mc-loom-sim/) have had the same treatment, lessons and all.

I didn't want to be doing it by hand every time I add a lesson, so I asked for it to be repeatable. The theme lives in the dojo, the other two pull a copy with one command, and each site's build puts it on every page. The dojo's check also turns away any course that brings its own fonts and colours, so the generic look can't sneak back in.

It isn't perfect. The blog's menu is copied into the presentations repo and into the dojo, so if I change it here, I've got to change it in both of those. I thought I could live with that. I did for about 25 minutes. Then we changed that too. Now the side menus have permanent links to dojo and presentations and the home link tells you it is opening the blog back up ( in an external link)

There's a bonus, too. In [this morning's post]({% post_url 2026-12-30-let-it-glow-pico-in-the-browser-simulator-first %}) I said white lights are a bit underwhelming on a light page, and maybe it needs a dark mode. It's got one.

![Day 2 of Let it Glow in dark mode: the lesson on a dark page, with the simulated Pico and its LED on a white panel to the right](/assets/img/posts/dusting-off-my-old-talks/pico-dark.jpg){: width="1300" height="900" }
_Dark mode. Mostly._

The Pico itself still sits on white, because some of the wires are black and you'd never find them. So the white lights are exactly as underwhelming as they were at breakfast.

## The to-do list I'd forgotten

The presentations repo had nine open issues, some of them from 2022, and I'd forgotten about the lot. They were nearly all ideas for talks. I had a feeling I'd since written some of them up on here, and I was partly right: four were partly covered, and none of them completely.

Three are closed. The other six are still open, and they include Terraform beyond modules, testing and monitoring Terraform, and moving to the left. Starting one is a single command now, so I've run out of excuses. I may just close some of them. My focus has changed a lot. More to come on that in the new year.

## So what was the point?

I've explained myself twice this way today. The point for me is housekeeping; it's still betwixmas, and I'm currently ending one adventure and about to start a new one. I never work this time anyway; I've been fortunate or stubborn that way for as long as some of these presentations have existed. 
The point is, I now have a series of microsites that, for me, come together in look and feel and are presented in a sensible nested manner. They present a lot of my thoughts, learning and desire to provide help for others. 

```bash
└── /abuxton.github.io # https://blog.abcdevelopment.co.uk
    ├── /presentations 
    └── /dojo
        ├── /pihut-advent
        └── /mc-loom-sim
```
They look coherent. They link coherently and without losing readers. It's almost like I planned it all along. If all along was over a decade ago! 


## Who did what

I wrote this with AI help. Claude did the converting, the theme, the build scripts and the typos, and it wrote the first draft of this from what we'd done. The talks are mine, and so were the mistakes in them. I picked the look, did the merging or told it to, and changed the settings, eventually. This will feature in a soon to be Rubber ducking post. 

Go and have a [look at the old talks](https://blog.abcdevelopment.co.uk/presentations/). Put the kettle on, and if you find a typo, it's a feature. 

## References

- [The talks](https://blog.abcdevelopment.co.uk/presentations/), and [the repo](https://github.com/abuxton/presentations) with how to build them
- [Marp](https://marp.app), the slides-from-markdown tool
- [The dojo](https://blog.abcdevelopment.co.uk/dojo/), [Let it Glow](https://blog.abcdevelopment.co.uk/pihut-advent/) and [the loom](https://blog.abcdevelopment.co.uk/mc-loom-sim/)
- [mattpocock/skills](https://github.com/mattpocock/skills), home of the `teach` skill
- [Chirpy](https://github.com/cotes2020/jekyll-theme-chirpy), the theme this blog uses, which is where the look comes from

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
