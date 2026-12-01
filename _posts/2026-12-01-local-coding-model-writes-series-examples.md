---
layout: post
title: "Deploying a Local Coding Model and Letting It Write the Series Examples"
date: 2026-12-01 09:30:00 +0000
categories: [ai, development]
tags: [local-llm, terraform, ollama, ai-agents, reproducibility, platform-engineering]
---

Can a deliberately configured local model write the example code for this
series, and what does it get wrong when it tries?

This post catches the [local LLM tooling series](https://github.com/abuxton/abuxton.github.io/issues/66)
up with itself. The [routing article]({% post_url 2026-10-18-reusable-terraform-tasks-explicit-model-routing %})
described task templates that the companion repository never received, and
the evaluation planned for 25 October was
[postponed](https://github.com/abuxton/abuxton.github.io/issues/72) because
there was nothing honest to measure. This milestone deploys a model that
matches the original design, turns the templates into a runnable task corpus,
and lets the model write the examples.

Everything here is in the [companion repository at revision
`be891e1`](https://github.com/abuxton/local-llm-tooling-series/tree/be891e11d357acbf3d1589458a0747cbad8c0805).
It is a 36-run pilot on one machine, not the evaluation.

## Two problems in the baseline

Reviewing the baseline before building on it turned up two problems.

First, the model was wrong for the design. The [design
record](https://github.com/abuxton/local-llm-tooling-series/blob/be891e11d357acbf3d1589458a0747cbad8c0805/docs/research-design.md)
asked for a quantized, code-capable mixture-of-experts model sized for
unified memory. The [baseline]({% post_url 2026-10-11-reproducible-local-llm-baseline-terraform %})
pinned `qwen2.5-coder:7b`, a small dense model. That is fine for a smoke
test, but it is not what the design describes.

Second, the agent wrapper could never have started. It passed
`--no-chat-history-file` to Aider 0.86.1, which has no such option; Aider
exits with "unrecognized arguments". The baseline article validated the
Terraform fixture, which really did work, but nothing ever ran the agent
script. A pinned version is only half of reproducibility. The other half is
running the thing you pinned.

## Choosing a suitable model

I chose `qwen3-coder:30b` (Qwen3-Coder-30B-A3B). It is a mixture-of-experts
model with roughly 30 billion parameters in total, of which about 3 billion
are active for each token. On a unified-memory Mac, the total decides whether
the model fits and the active count drives the per-token compute. In
practice it needs the memory of a 30B model and generates closer to the
speed of a much smaller one.

| Candidate | Decision |
| --- | --- |
| `qwen3-coder:30b`, Q4_K_M, 18.6 GB | Selected: code-specialised MoE, tool-capable, Apache-2.0 licence. |
| `qwen2.5-coder:7b` | Kept as a low-memory fallback, not the primary. |
| `devstral:24b` | Similar memory, but dense: every parameter is active per token. |
| `gpt-oss:20b` | A general reasoning model; a reasonable later comparison. |

The machine is itself a deviation. The design's reference profile is 48 GB;
this pilot ran on an Apple M6 with 32 GB. That makes it a different test
condition, so it is recorded as one rather than smoothed over.

## Deploying it deliberately

The [deployment
guide](https://github.com/abuxton/local-llm-tooling-series/blob/be891e11d357acbf3d1589458a0747cbad8c0805/docs/local-model-deployment.md)
pins Ollama v0.40.19 by archive checksum and the model by manifest digest.
`make model-deploy` refuses to continue if the registry tag now resolves to
a different digest: a moved tag means a different model, and adopting it
needs a review.

Every server setting lives in one versioned file, and each variable appears
in `ollama serve --help` for the pinned release. Three of them matter most:

- **`OLLAMA_HOST=127.0.0.1:11434`:** nothing else on the network can reach
  the model.
- **`OLLAMA_NO_CLOUD=1`:** disables Ollama's cloud inference and web search.
  Without it, a `-cloud` model tag is a plausible way for a "local" workflow
  to send a prompt elsewhere.
- **`OLLAMA_KV_CACHE_TYPE=q8_0` with flash attention:** halves the context
  cache's memory compared with the default.

The setting I would not have thought about without testing was the context
window. Aider talks to Ollama through the OpenAI-compatible `/v1` endpoint,
which has no per-request context-length parameter, so the agent gets
whatever the server defaults to. On this machine, Ollama detected 25.0 GiB of
usable GPU memory and chose a 32K default. A different machine or a runtime
upgrade could change that without any visible change to the configuration.

So the context window is fixed in a two-line derived model:

```text
FROM qwen3-coder:30b
PARAMETER num_ctx 16384
```

`series-coder:32gb` uses 16K tokens; `series-coder:48gb` uses 32K. Aider is
told the same limits through a model-metadata file, so it does not assume a
cloud-sized window. Once loaded, the model occupied 19.4 GB, entirely on the
GPU, with a 16,384-token context.

## Turning templates into tasks

The routing article's prompt templates became four tasks. Each has a fixture,
a prompt, a check the agent can see, and acceptance tests it cannot:

| Task | The model must | Hidden acceptance |
| --- | --- | --- |
| tf-01 | Replace hard-coded values with validated variables. | `terraform test`: defaults, one allowed value, two rejected values |
| tf-02 | Model services with a validated `for_each` map. | `terraform test`: defaults, sorting, two rejected ports |
| tf-03 | Extract labelling into a local module. | `terraform test`: root output and the module in isolation |
| platform-01 | Complete a runbook for pods that are Running but not Ready. | Approval markers, namespace scope, use of fixture facts |

Every Terraform fixture is provider-free, and the hidden tests use
`command = plan`, so no test creates state. Aider runs the visible check
(`fmt`, `validate` and `plan`) after each edit and returns any failure to the
model. The harness then applies the hidden tests to a copy and checks that
every changed file is one the task allowed.

Before any model run, I checked the hidden tests against hand-written
reference solutions. One test was wrong: it compared `sort()`'s list result
with a tuple literal, which Terraform never considers equal. Had I skipped
that step, the model would have been blamed for my bug.

## What the model wrote

This is the model's tf-02 solution, unedited apart from the formatter run
described below:

```hcl
variable "services" {
  type = map(object({
    port   = number
    public = bool
  }))

  # default omitted here for brevity

  validation {
    condition     = alltrue([for service in var.services : service.port >= 1024 && service.port <= 65535])
    error_message = "All ports must be between 1024 and 65535 inclusive."
  }
}

output "public_services" {
  value = sort([for name, service in var.services : name if service.public])
}
```

That is what I would have written. The [examples
directory](https://github.com/abuxton/local-llm-tooling-series/tree/be891e11d357acbf3d1589458a0747cbad8c0805/examples)
holds all four outputs, taken from each task's first repetition rather than
the best of three, with review notes. One of them is a rejected runbook.

| Task | `pilot-32gb` (v1) | `v1.1-32gb` | `v1.1-32gb-fmt` |
| --- | --- | --- | --- |
| tf-01 validated variables | 3/3 | 3/3 | 3/3 |
| tf-02 `for_each` services | 0/3 | 0/3 | 3/3 |
| tf-03 local module | 3/3 | 3/3 | 3/3 |
| platform-01 runbook | 0/3 | 0/3 | 0/3 |

The Terraform tasks were small, and the model was reliably good at them.
The failures are more instructive than the passes.

## Three failures worth more than the passes

### "Just whitespace"

Without a formatter, tf-02 failed in all six runs. The code was correct and
every hidden test passed, but blank lines carried trailing spaces, so
`terraform fmt -check` failed. Aider gave the model the failing output. In
all six runs, the model dismissed it as "just whitespace changes … that don't
affect functionality" and made no further edit. In one run, it added that the
implementation "passes the validation checks".

It did not pass the checks. The model was right that the difference was
cosmetic, and wrong to decide on its own that a failing check didn't matter. In an unattended pipeline, a
confident success message after a failed check is exactly what you must not
trust. With `terraform fmt` run after each edit (the third, separately
labelled condition), tf-02 passed 3/3. The formatter fixed the formatting;
the model did not.

### Files named after commands

In the first pilot, every runbook run was flagged for editing files outside
its scope. Aider's whole-file edit format wraps each file in a Markdown code
fence. A runbook is full of its own fenced `kubectl` blocks, and one of them
closed Aider's fence early. Aider read the following lines as file names and
created files called `kubectl get events -n demo-shop` and
`kubectl rollout undo deployment/checkout -n demo-shop --to-revision=1`.

Nothing was executed, and the scope check caught every instance. But this is
a failure in the agent client's protocol, not in the model's knowledge, and a
benchmark that only scored the model would have reported it wrongly. Aider
picks a fence that does not already appear in the file, so v1.1 ships the
runbook as a template containing a code block. The collision disappeared.

### The approval marker in the wrong place

With the collision fixed, the runbook still failed in all six runs, in the
same way each time. The read-only checks were well scoped: every command
targeted `demo-shop` and used only the permitted verbs. But the prompt
required the marker `REQUIRES HUMAN APPROVAL` in a comment on the same line
as any state-changing command. The model wrote:

````text
```sh
kubectl rollout undo deployment/checkout -n demo-shop --to-revision=1
```
REQUIRES HUMAN APPROVAL
````

Copy that block into a terminal and the warning stays behind. The command
also rolls back to revision 1 with no evidence that revision 1 was healthy.
This is the kind of output that reads well in review and fails in use. The
rule was stated explicitly, it was mechanically checkable, and the model
missed it in six out of six runs.

## Speed, memory and cost on this machine

These are observations from one host, not general claims:

- Warm Terraform tasks completed in 6–22 seconds end to end, including Aider,
  every check and the model's explanation. The single cold start took 58
  seconds.
- End-to-end output ran at 24–49 tokens per second. That figure includes
  prompt processing and check time, so it understates raw generation speed.
- The model runner's resident memory peaked at 18.2–18.8 GB, and the lowest
  system free-memory reading in each run was 13–14% with ordinary
  applications open. 32 GB works, but there is no room for a larger context
  or a second model.
- API cost was zero on the local route. Electricity was not measured, so this
  pilot makes no running-cost claim.

## What this does and does not show

It shows that a 30B MoE coding model, pinned and configured explicitly, can
write small, correct, provider-free Terraform changes on a 32 GB Mac. It
also shows that the surrounding checks did more than the model to make the
results trustworthy. They caught a false completion claim, a protocol
collision and a misplaced safety marker. They also caught a bug in my own
test.

It does not show how the model compares with a cloud model, how it behaves on
the 48 GB reference profile, or how it handles larger tasks. Those questions
belong to the [evaluation](https://github.com/abuxton/abuxton.github.io/issues/72),
which now has a corpus, a protocol and a harness to run against. This
milestone is tracked in
[#117](https://github.com/abuxton/abuxton.github.io/issues/117); the full
per-run record is in the [pilot
results](https://github.com/abuxton/local-llm-tooling-series/blob/be891e11d357acbf3d1589458a0747cbad8c0805/results/2026-12-01-pilot-32gb.md).

The model writes good Terraform. It does not yet decide what counts as done.

## Sources

- [Ollama v0.40.19 release](https://github.com/ollama/ollama/releases/tag/v0.40.19),
  accessed 1 December 2026. The runtime archive and SHA-256 digests.
- [Ollama model library: qwen3-coder](https://ollama.com/library/qwen3-coder),
  accessed 1 December 2026. Available tags and sizes; the model's licence
  was read with `ollama show --license`.
- [Ollama Modelfile reference](https://docs.ollama.com/modelfile), accessed 1
  December 2026. `FROM` and `PARAMETER num_ctx`.
- [Aider: linting and testing](https://aider.chat/docs/usage/lint-test.html),
  accessed 1 December 2026. The `--test-cmd`, `--auto-test` and `--lint-cmd`
  behaviour used by the harness.
- [Aider: advanced model settings](https://aider.chat/docs/config/adv-model-settings.html),
  accessed 1 December 2026. Model metadata and edit-format settings.
- [Terraform tests](https://developer.hashicorp.com/terraform/language/tests),
  accessed 1 December 2026. `run` blocks, `command = plan`,
  `expect_failures` and module-scoped tests.
- [Companion repository at `be891e1`](https://github.com/abuxton/local-llm-tooling-series/tree/be891e11d357acbf3d1589458a0747cbad8c0805),
  the immutable revision for every result in this post.

> 🤖 **AI co-author:** [Claude Code](https://claude.com/claude-code)
