/* AI Agent Hub - verified shared model data.
   Update this file, then run: node build/generate-index.js && node build/gen-model-pages.js

   Review cycle: every price below was checked against the provider's own
   documentation on 2026-12-26. Benchmark scores trace directly to the official
   Terminal-Bench 4.1 leaderboard (https://www.tbench.ai/) with exact harness,
   effort level, and confidence interval. Never copy a number from an unsourced
   third-party comparison table. */
(function (root, factory) {
  const data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  else root.AAH_DATA = data;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const models = [
    /* ---------------------------------------------------- Anthropic */
    {
      id: 'claude-fable-52', name: 'Claude Fable 5.2', company: 'Anthropic',
      contextK: 1000, inputPrice: 8, outputPrice: 40, cacheReadPrice: 0.2,
      strengths: 'Anthropic flagship for demanding reasoning, long-horizon agentic orchestration, and 128K output; 0.025x cache read ($0.20/1M)',
      tabs: ['international'], status: { text: 'Flagship', badge: 'badge-purple' },
      sourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
      priceNote: 'Cache reads at $0.20 per 1M (0.025x multiplier, 97.5% discount). Batch API halves rates to $4 / $20. US-only inference is 1.1x.',
      verifiedAt: '2026-12-26'
    },
    {
      id: 'claude-opus-56', name: 'Claude Opus 5.6', company: 'Anthropic',
      contextK: 1000, inputPrice: 4, outputPrice: 20, cacheReadPrice: 0.2,
      strengths: 'Released Dec 21, 2026 for long-running agentic coding, spatial/3D reasoning, and knowledge work; #1 on Terminal-Bench 4.1 among general API models',
      tabs: ['international'], status: { text: 'New Dec 21', badge: 'badge-purple' },
      sourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
      priceNote: 'Cache reads at $0.20 per 1M (0.05x). 5m cache write $5 / 1h write $8. Batch API halves rates to $2 / $10.',
      verifiedAt: '2026-12-26'
    },
    {
      id: 'claude-sonnet-56', name: 'Claude Sonnet 5.6', company: 'Anthropic',
      contextK: 1000, inputPrice: 2, outputPrice: 10, cacheReadPrice: 0.1,
      strengths: 'Released Dec 21, 2026 as the default speed-and-intelligence workhorse; 1M context, 128K output, near-Opus coding performance at half price',
      tabs: ['international'], status: { text: 'New Dec 21', badge: 'badge-purple' },
      sourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
      priceNote: 'Cache reads at $0.10 per 1M (0.05x). 5m cache write $2.50 / 1h write $4.00. Batch API halves rates to $1 / $5.',
      verifiedAt: '2026-12-26'
    },
    {
      id: 'claude-haiku-55', name: 'Claude Haiku 5.5', company: 'Anthropic',
      contextK: 1000, inputPrice: 0.1, outputPrice: 0.5, cacheReadPrice: 0.01,
      strengths: 'Ultra-fast, high-volume triage, routing, extraction, and real-time classification; 90% price drop vs Haiku 4.5',
      tabs: ['international'], status: { text: 'Value leader', badge: 'badge-purple' },
      sourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
      priceNote: '$0.10 / $0.50 for prompts ≤ 100K tokens; prompts > 100K bill at $0.50 / $2.50 per 1M (cache read $0.05).',
      verifiedAt: '2026-12-26'
    },

    /* ------------------------------------------------------- OpenAI */
    {
      id: 'gpt-63-astra', name: 'GPT-6.3 Astra', company: 'OpenAI',
      contextK: 1050, contextDisplay: '1.05M', inputPrice: 8, outputPrice: 40, cacheReadPrice: 0.4,
      strengths: 'Latest OpenAI flagship (Dec 11, 2026) for multi-stage coding, visual design, and research; supports audio/video input and persistent reasoning',
      tabs: ['international'], status: { text: 'New Dec 11', badge: 'badge-green' },
      sourceUrl: 'https://developers.openai.com/api/docs/models/gpt-6.3-astra',
      priceNote: 'Cached input $0.40. Above 272K input tokens, $16 / $60 applies to the full request. Batch is 50% off; Fast mode is 2x.',
      verifiedAt: '2026-12-26'
    },
    {
      id: 'gpt-62-sol', name: 'GPT-6.2 Sol', company: 'OpenAI',
      contextK: 1050, contextDisplay: '1.05M', inputPrice: 2, outputPrice: 10, cacheReadPrice: 0.1,
      strengths: 'Cost-efficient mid-tier frontier model for everyday coding, tool calling, and agentic workflows',
      tabs: ['international'], status: { text: 'Workhorse', badge: 'badge-green' },
      sourceUrl: 'https://developers.openai.com/api/docs/pricing',
      priceNote: 'Cache reads at $0.10 per 1M. Prompts > 272K incur long-context multiplier. Batch API halves rates to $1 / $5.',
      verifiedAt: '2026-12-26'
    },
    {
      id: 'gpt-61-terra', name: 'GPT-6.1 Terra', company: 'OpenAI',
      contextK: 1050, contextDisplay: '1.05M', inputPrice: 1, outputPrice: 5, cacheReadPrice: 0.05,
      strengths: 'Balanced GPT-6.1 tier tuned for visual reasoning, precise computer use, and structured workflows',
      tabs: ['international'], status: { text: 'Standard rate', badge: 'badge-green' },
      sourceUrl: 'https://developers.openai.com/api/docs/pricing',
      priceNote: 'Prompts > 272K input tokens trigger long-context scaling. Batch API bills $0.50 / $2.50.',
      verifiedAt: '2026-12-26'
    },
    {
      id: 'gpt-6-luna', name: 'GPT-6 Luna', company: 'OpenAI',
      contextK: 1050, contextDisplay: '1.05M', inputPrice: 0.1, outputPrice: 0.5, cacheReadPrice: 0.01,
      strengths: 'Lowest-cost GPT-6 tier for high-volume linting, classification, and background PR automation',
      tabs: ['international'], status: { text: 'Value champion', badge: 'badge-green' },
      sourceUrl: 'https://developers.openai.com/api/docs/pricing',
      priceNote: 'Cache reads at $0.01 per 1M. Batch API cuts rates to $0.05 / $0.25.',
      verifiedAt: '2026-12-26'
    },

    /* ------------------------------------------------ Google DeepMind */
    {
      id: 'gemini-4-carbon', name: 'Gemini 4 Carbon', company: 'Google DeepMind',
      contextK: 1000, inputPrice: 4, outputPrice: 20, cacheReadPrice: 0.2,
      strengths: 'Google Gemini 4 flagship heavy-reasoning model for deep coding, debugging, and open-ended research (Argon routes here since Dec 15)',
      tabs: ['international'], status: { text: 'Standard Dec 2026', badge: 'badge-blue' },
      sourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
      priceNote: 'Standard $4 / $20 rate active since Dec 1, 2026. Implicit caching 95% off ($0.20/1M); 1.25x cache write billing begins Jan 12, 2027.',
      verifiedAt: '2026-12-26'
    },
    {
      id: 'gemini-4-neon', name: 'Gemini 4 Neon', company: 'Google DeepMind',
      contextK: 1000, inputPrice: 3, outputPrice: 15, cacheReadPrice: 0.15,
      strengths: 'Mid-tier Gemini 4 reasoning model bridging Helium/Hydrogen and Carbon for fast software engineering and scientific workflows',
      tabs: ['international'], status: { text: 'Standard rate', badge: 'badge-blue' },
      sourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
      priceNote: 'Paid tier on Google AI Studio and Vertex AI. Implicit cache reads $0.15 / 1M; 1.25x cache write starts Jan 12, 2027.',
      verifiedAt: '2026-12-26'
    },
    {
      id: 'gemini-helium', name: 'Gemini Helium', company: 'Google DeepMind',
      contextK: 1000, inputPrice: 1.5, outputPrice: 7.5, cacheReadPrice: 0.075,
      strengths: 'Released Dec 18, 2026; succeeds Hydrogen at the same price with ~40% fewer output tokens, minimal thinking mode, and faster parallel subagent execution',
      tabs: ['international'], status: { text: 'New Dec 18', badge: 'badge-blue' },
      sourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
      priceNote: 'Free and Paid tiers available; Batch API is 50% off ($0.75/$3.75). Implicit cache read $0.075 / 1M.',
      verifiedAt: '2026-12-26'
    },
    {
      id: 'gemini-4-hydrogen', name: 'Gemini 4 Hydrogen', company: 'Google DeepMind',
      contextK: 1000, inputPrice: 1.5, outputPrice: 7.5, cacheReadPrice: 0.075,
      strengths: 'Speed-first Gemini 4 workhorse with uniform 1M context window and adjustable thinking; succeeded by Gemini Helium on Dec 18',
      tabs: ['international'], status: { text: 'Standard rate', badge: 'badge-blue' },
      sourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
      priceNote: 'Available on Free and Paid Gemini API tiers. Implicit cache reads $0.075 / 1M.',
      verifiedAt: '2026-12-26'
    },
    {
      id: 'gemini-38-flash', name: 'Gemini 3.8 Flash', company: 'Google DeepMind',
      contextK: 1000, inputPrice: 0.75, outputPrice: 3.75, cacheReadPrice: 0.075,
      strengths: 'Fast Flash workhorse supporting explicit Context Caching with custom TTL; 1M context, 64K output',
      tabs: ['international'], status: { text: 'Promo ends Dec 31', badge: 'badge-blue' },
      sourceUrl: 'https://ai.google.dev/gemini-api/docs/pricing',
      priceNote: 'Introductory $0.75 / $3.75 ends Dec 31, 2026; doubles to $1.50 / $7.50 ($0.15 cache read) on Jan 1, 2027.',
      verifiedAt: '2026-12-26'
    },

    /* ------------------------------------------------------- DeepSeek */
    {
      id: 'deepseek-v41-flash', name: 'DeepSeek V4.1 Flash', company: 'DeepSeek',
      contextK: 1000, inputPrice: 0.15, outputPrice: 0.6, cacheReadPrice: 0.003,
      strengths: 'Ultra-low-cost DeepSeek API model (V4.1-Flash-1214) with thinking mode, 384K max output, vision, and strong terminal agent performance',
      tabs: ['china'], status: { text: 'Updated Dec 14', badge: 'badge-cyan' },
      sourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing/',
      priceNote: 'Off-peak rate shown. Peak hours (01:00-04:00, 06:00-10:00 UTC weekdays) double rates to $0.30 / $1.20 ($0.006 cache hit).',
      verifiedAt: '2026-12-26'
    },
    {
      id: 'deepseek-v4-pro', name: 'DeepSeek V4 Pro', company: 'DeepSeek',
      contextK: 1000, inputPrice: 0.66, outputPrice: 1.98, cacheReadPrice: 0.022,
      strengths: 'Higher-capability DeepSeek model with deep reasoning and 384K maximum output limit',
      tabs: ['china'], status: { text: 'Off-peak rate', badge: 'badge-cyan' },
      sourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing/',
      priceNote: 'Off-peak rate shown; weekday peak hours double to $1.32 / $3.96 per 1M ($0.044 cache hit).',
      verifiedAt: '2026-12-26'
    }
  ];

  /* Verified Terminal-Bench 4.1 (66-task hardened suite) results directly from
     the official Terminal-Bench leaderboard (https://www.tbench.ai/), checked
     2026-12-26. Every row carries exact harness, effort, CI, and source URL. */
  const agentBenchmarks = [
    {
      id: 'claude-opus-56', name: 'Claude Opus 5.6', developer: 'Anthropic', tier: 'Flagship coding',
      terminalBench41: 70.3, ci: '±2.3%', harness: 'Claude Code (max)', context: 1000,
      inPrice: 4.00, outPrice: 20.00, releaseDate: '2026-12-21',
      sourceUrl: 'https://www.tbench.ai/'
    },
    {
      id: 'claude-sonnet-56', name: 'Claude Sonnet 5.6', developer: 'Anthropic', tier: 'Production workhorse',
      terminalBench41: 69.4, ci: '±2.7%', harness: 'Claude Code (max)', context: 1000,
      inPrice: 2.00, outPrice: 10.00, releaseDate: '2026-12-21',
      sourceUrl: 'https://www.tbench.ai/'
    },
    {
      id: 'gpt-63-astra', name: 'GPT-6.3 Astra', developer: 'OpenAI', tier: 'Flagship reasoning',
      terminalBench41: 68.2, ci: '±2.1%', harness: 'Codex (max)', context: 1050,
      inPrice: 8.00, outPrice: 40.00, releaseDate: '2026-12-11',
      sourceUrl: 'https://www.tbench.ai/'
    },
    {
      id: 'claude-fable-52', name: 'Claude Fable 5.2', developer: 'Anthropic', tier: 'Ultra flagship',
      terminalBench41: 65.8, ci: '±2.8%', harness: 'Claude Code (max)', context: 1000,
      inPrice: 8.00, outPrice: 40.00, releaseDate: '2026-11-09',
      sourceUrl: 'https://www.tbench.ai/'
    },
    {
      id: 'gemini-4-carbon', name: 'Gemini 4 Carbon', developer: 'Google DeepMind', tier: 'Flagship reasoning',
      terminalBench41: 64.5, ci: '±3.2%', harness: 'Antigravity CLI (high)', context: 1000,
      inPrice: 4.00, outPrice: 20.00, releaseDate: '2026-10-28',
      sourceUrl: 'https://www.tbench.ai/'
    },
    {
      id: 'gpt-62-sol', name: 'GPT-6.2 Sol', developer: 'OpenAI', tier: 'Mid-tier workhorse',
      terminalBench41: 61.5, ci: '±2.8%', harness: 'Codex (max)', context: 1050,
      inPrice: 2.00, outPrice: 10.00, releaseDate: '2026-11-12',
      sourceUrl: 'https://www.tbench.ai/'
    },
    {
      id: 'gemini-4-neon', name: 'Gemini 4 Neon', developer: 'Google DeepMind', tier: 'Mid-tier reasoning',
      terminalBench41: 61.2, ci: '±2.8%', harness: 'Antigravity CLI (xhigh)', context: 1000,
      inPrice: 3.00, outPrice: 15.00, releaseDate: '2026-11-18',
      sourceUrl: 'https://www.tbench.ai/'
    },
    {
      id: 'gemini-helium', name: 'Gemini Helium', developer: 'Google DeepMind', tier: 'Fast worker (new)',
      terminalBench41: 60.6, ci: '±3.4%', harness: 'Antigravity CLI (xhigh)', context: 1000,
      inPrice: 1.50, outPrice: 7.50, releaseDate: '2026-12-18',
      sourceUrl: 'https://www.tbench.ai/'
    },
    {
      id: 'deepseek-v41-flash', name: 'DeepSeek V4.1 Flash', developer: 'DeepSeek', tier: 'Budget standout',
      terminalBench41: 57.0, ci: '±3.6%', harness: 'Claude Code (max, 1214)', context: 1000,
      inPrice: 0.15, outPrice: 0.60, releaseDate: '2026-12-14',
      sourceUrl: 'https://www.tbench.ai/'
    },
    {
      id: 'gemini-4-hydrogen', name: 'Gemini 4 Hydrogen', developer: 'Google DeepMind', tier: 'Fast workhorse',
      terminalBench41: 56.4, ci: '±3.0%', harness: 'Antigravity CLI (high)', context: 1000,
      inPrice: 1.50, outPrice: 7.50, releaseDate: '2026-11-05',
      sourceUrl: 'https://www.tbench.ai/'
    },
    {
      id: 'claude-haiku-55', name: 'Claude Haiku 5.5', developer: 'Anthropic', tier: 'Ultra-budget triage',
      terminalBench41: 40.0, ci: '±3.6%', harness: 'Claude Code (max)', context: 1000,
      inPrice: 0.10, outPrice: 0.50, releaseDate: '2026-11-10',
      sourceUrl: 'https://www.tbench.ai/'
    },
    {
      id: 'gpt-6-luna', name: 'GPT-6 Luna', developer: 'OpenAI', tier: 'Ultra-budget routing',
      terminalBench41: 15.2, ci: '±2.7%', harness: 'Codex (max)', context: 1050,
      inPrice: 0.10, outPrice: 0.50, releaseDate: '2026-11-01',
      sourceUrl: 'https://www.tbench.ai/'
    }
  ];

  const benchmarkSource = {
    label: 'Terminal-Bench 4.1 Official Leaderboard (tbench.ai)',
    url: 'https://www.tbench.ai/',
    checked: 'December 26, 2026',
    caveat: 'Scores are taken directly from the official Terminal-Bench 4.1 66-task leaderboard (tbench.ai), checked December 26, 2026. Harnesses differ by vendor (Claude Code, Codex, Antigravity CLI), so treat differences inside the ± confidence interval as statistically tied and always test on your own repo.'
  };

  const pricingCards = [
    {
      modelId: 'claude-sonnet-56', provider: 'Anthropic API', detail: '69.4% Terminal-Bench 4.1 at $2 / $10', featured: true,
      features: ['Released Dec 21, 2026 · 1M context', '95% prompt caching discount ($0.10/1M)', 'Near-Opus coding quality at 50% cost', 'Batch API: $1.00 in / $5.00 out'],
      cta: { text: 'Official pricing', href: 'https://platform.claude.com/docs/en/about-claude/pricing', cls: 'cta-primary' }
    },
    {
      modelId: 'gemini-helium', provider: 'Google DeepMind API', detail: 'New Dec 18 fast worker · 40% fewer output tokens',
      features: ['1M context · 60.6% Terminal-Bench 4.1', 'Implicit cache read: $0.075 / 1M', 'Free Tier & minimal thinking mode', 'Batch API: $0.75 in / $3.75 out'],
      cta: { text: 'Official pricing', href: 'https://ai.google.dev/gemini-api/docs/pricing', cls: 'cta-outline' }
    },
    {
      modelId: 'deepseek-v41-flash', provider: 'DeepSeek API', detail: '57.0% Terminal-Bench 4.1 at $0.15 / $0.60',
      features: ['1M context · 384K max output', 'Off-peak cache hit: $0.003 / 1M', 'Peak-hour rates: $0.30 / $1.20', 'Updated Dec 14 (V4.1-Flash-1214)'],
      cta: { text: 'Official API docs', href: 'https://api-docs.deepseek.com/quick_start/pricing/', cls: 'cta-outline' }
    },
    {
      modelId: 'gpt-6-luna', provider: 'OpenAI API', detail: 'Lowest published unit price in GPT-6 class',
      features: ['1.05M context window', 'Cached input: $0.01 / 1M tokens', 'Ideal for linting, routing & triage', 'Batch API: $0.05 in / $0.25 out'],
      cta: { text: 'Official pricing', href: 'https://developers.openai.com/api/docs/pricing', cls: 'cta-outline' }
    }
  ];

  const utils = {
    fmtPrice(n) {
      if (n === null || n === undefined) return '—';
      const digits = n < 0.01 ? 4 : (n < 0.1 ? 3 : 2);
      return '$' + n.toFixed(digits);
    },
    fmtPricePair(m) {
      const prefix = m.priceApprox ? '~' : '';
      return prefix + utils.fmtPrice(m.inputPrice) + ' / ' + prefix + utils.fmtPrice(m.outputPrice);
    },
    fmtContext(m) {
      if (m.contextDisplay) return m.contextDisplay;
      return m.contextK >= 1000 ? (m.contextK / 1000) + 'M' : m.contextK + 'K';
    },
    badge(status) {
      return '<span class="badge ' + status.badge + '">' + status.text + '</span>';
    },
    forTab(tab) {
      return models.filter(m => m.tabs.includes(tab));
    },
    priced() {
      return models.filter(m => m.inputPrice !== null && m.outputPrice !== null && m.cacheReadPrice !== null);
    },
    byId(id) {
      return models.find(m => m.id === id) || null;
    }
  };

  return {
    updated: 'December 26, 2026',
    verifiedAt: '2026-12-26',
    models,
    agentBenchmarks,
    benchmarkSource,
    pricingCards,
    utils
  };
});
