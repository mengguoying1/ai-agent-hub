# AI Agent Hub — Verified LLM API Pricing, Coding Benchmarks & Cost Calculators (Dec 2026)

[![Live Site](https://img.shields.io/badge/Live%20Site-www.waiagent.win-7c5cfc?style=flat-square)](https://www.waiagent.win/)
[![Pricing Verified](https://img.shields.io/badge/Pricing%20Verified-December%202026-10b981?style=flat-square)](https://www.waiagent.win/#models)
[![Interactive Tools](https://img.shields.io/badge/Tools-5%20Free%20Calculators-22d3ee?style=flat-square)](https://www.waiagent.win/category-tools.html)

**AI Agent Hub** ([www.waiagent.win](https://www.waiagent.win/)) is an open-source, source-linked engineering reference for **LLM API token pricing, prompt caching math, coding agent benchmarks, and production cost control**. Every number links directly to official provider documentation and carries an explicit verification date.

---

## Interactive Developer Tools (Free, Client-Side)

- **[AI API Cost Calculator](https://www.waiagent.win/tool-cost-calculator.html)** — Model monthly spend across 14 verified models with cache-hit sliders, 3 production presets (Support / Engineering / Legal RAG), shareable scenario links, and Markdown table export.
- **[Coding Benchmark Matrix](https://www.waiagent.win/tool-benchmark-compare.html)** — Filter & sort SWE-bench Pro/Verified, Terminal-Bench 2.1, context window, and Value Index.
- **[Token Counter & Per-Call Cost Preview](https://www.waiagent.win/tool-token-counter.html)** — Estimate prompt tokens locally (English prose, dense code, and CJK) and preview cost across all 14 models.
- **[Model Shortlist Wizard](https://www.waiagent.win/tool-agent-selector.html)** & **[Agent Blueprint Builder](https://www.waiagent.win/tool-agent-builder-lab.html)** — Generate rule-based shortlists and reviewable JSON permission blueprints.

---

## December 2026 Verified LLM API Pricing Snapshot (USD / 1M Tokens)

| Model | Provider | Context | Input / Output | Cache Read | Deep Dive |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **Claude Fable 5.2** | Anthropic | 1M | `$8.00 / $40.00` | `$0.40` | [Analysis](https://www.waiagent.win/model-claude-fable-52.html) |
| **Claude Opus 5.5** | Anthropic | 1M | `$4.00 / $20.00` | `$0.20` | [Analysis](https://www.waiagent.win/model-claude-opus-55.html) |
| **Claude Sonnet 5.5** | Anthropic | 1M | `$2.00 / $10.00` | `$0.10` | [Analysis](https://www.waiagent.win/model-claude-sonnet-55.html) |
| **Claude Haiku 5.5** | Anthropic | 1M | `$0.10 / $0.50` *(≤100K)* | `$0.01` | [Analysis](https://www.waiagent.win/model-claude-haiku-55.html) |
| **GPT-6.2 Astra** | OpenAI | 1.05M | `$8.00 / $40.00` | `$0.40` | [Analysis](https://www.waiagent.win/model-gpt-62-astra.html) |
| **GPT-6.2 Sol** | OpenAI | 1.05M | `$2.00 / $10.00` | `$0.10` | [Analysis](https://www.waiagent.win/model-gpt-62-sol.html) |
| **GPT-6.1 Terra** | OpenAI | 1.05M | `$1.00 / $5.00` | `$0.05` | [Analysis](https://www.waiagent.win/model-gpt-61-terra.html) |
| **GPT-6 Luna** | OpenAI | 1.05M | `$0.10 / $0.50` | `$0.01` | [Analysis](https://www.waiagent.win/model-gpt-6-luna.html) |
| **Gemini 4 Carbon** | Google DeepMind | 1M | `$4.00 / $20.00` *(Dec 1 std)* | `$0.20` | [Analysis](https://www.waiagent.win/model-gemini-4-carbon.html) |
| **Gemini 4 Neon** | Google DeepMind | 1M | `$3.00 / $15.00` | `$0.15` | [Analysis](https://www.waiagent.win/model-gemini-4-neon.html) |
| **Gemini 4 Hydrogen** | Google DeepMind | 1M | `$1.50 / $7.50` | `$0.075` | [Analysis](https://www.waiagent.win/model-gemini-4-hydrogen.html) |
| **Gemini 3.8 Flash** | Google DeepMind | 1M | `$0.75 / $3.75` *(to Dec 31)* | `$0.075` | [Analysis](https://www.waiagent.win/model-gemini-38-flash.html) |
| **DeepSeek V4 Pro** | DeepSeek | 1M | `$0.66 / $1.98` *(off-peak)* | `$0.022` | [Analysis](https://www.waiagent.win/model-deepseek-v4-pro.html) |
| **DeepSeek V4.1 Flash** | DeepSeek | 1M | `$0.15 / $0.60` *(off-peak)* | `$0.003` | [Analysis](https://www.waiagent.win/model-deepseek-v41-flash.html) |

---

## Featured December 2026 Engineering Guides

- **[Gemini 4 Carbon $4/$20 Price Hike (Dec 1, 2026): Stay or Migrate?](https://www.waiagent.win/article-gemini-4-carbon-december-2026-pricing.html)** — Monthly bill comparison & zero-downtime fallback router vs Sonnet 5.5, GPT-6.2 Sol, and Hydrogen.
- **[GPT-6 Luna vs Claude Haiku 5.5 ($0.10/$0.50): Routing & the 100K Cliff](https://www.waiagent.win/article-gpt-6-luna-vs-claude-haiku-55-routing.html)** — Why identical base rates create a 5x cost divergence above 100K tokens.
- **[Claude Fable 5.2 vs GPT-6.2 Astra ($8/$40): 200-Step Coding Agent Audit](https://www.waiagent.win/article-claude-fable-52-vs-gpt-62-astra-agents.html)** — Sync vs 8h Background Mode (-40%) vs Batch API (-50%) cost breakdown.
- **[How to Build an AI Agent from Scratch](https://www.waiagent.win/article-how-to-build-ai-agent.html)** — Production ReAct loop with hard budget & step circuit breakers.

---

## Contributing & Rate Corrections

Found a stale rate or a new model release? Open an [Issue](https://github.com/mengguoying1/ai-agent-hub/issues) or submit a PR updating `js/model-data.js`, then run:

```bash
node build/generate-index.js
node build/gen-model-pages.js
```

Maintained by [Meng Guoying](https://www.waiagent.win/about-author.html) · Contact: `contact@waiagent.win`
