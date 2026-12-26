/* Generate programmatic long-tail pages from js/model-data.js:
 *   model-<id>.html              one verified pricing page per model
 *   compare-<a>-vs-<b>.html      head-to-head cost pages for selected pairs
 *   model-pricing.html           hub indexing all of the above
 * Also patches sitemap.xml and llms.txt. Idempotent: safe to re-run.
 *
 * Run: node build/gen-model-pages.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DATA = require(path.join(ROOT, 'js', 'model-data.js'));
const MODELS = DATA.models;
const HOST = 'https://www.waiagent.win';
const TODAY_ISO = '2026-12-26';
const TODAY_HUMAN = 'December 26, 2026';
const VERIFIED_HUMAN = 'December 2026';

/* Cache-write billing assumption per provider, stated on every page. */
const WRITE_MULT = { 'Anthropic': 1.25, 'OpenAI': 1.25, 'Google DeepMind': 1.0, 'DeepSeek': 1.0 };
const WRITE_NOTE = {
  'Anthropic': '5-minute cache writes bill at 1.25x the input rate (1-hour writes at 2x)',
  'OpenAI': 'cache writes bill at 1.25x the uncached input rate',
  'Google DeepMind': 'implicit cache writes are free through Jan 11, 2027 (1.25x billing begins Jan 12, 2027 on Gemini 4)',
  'DeepSeek': 'cache writes bill at the standard input rate'
};

/* Head-to-head pairs, chosen for search intent (same tier / same list price). */
const PAIRS = [
  ['claude-fable-52', 'gpt-63-astra'],
  ['claude-opus-56', 'gemini-4-carbon'],
  ['claude-sonnet-56', 'gpt-62-sol'],
  ['gemini-helium', 'gpt-61-terra'],
  ['gpt-6-luna', 'claude-haiku-55'],
  ['gpt-6-luna', 'deepseek-v41-flash'],
  ['gemini-38-flash', 'deepseek-v41-flash'],
  ['claude-haiku-55', 'gemini-38-flash']
];

/* Model-specific engineering notes & production nuances */
const MODEL_ENGINEERING_NOTES = {
  'claude-fable-52': 'Fable 5.2 is Anthropic\'s top-tier autonomous reasoning model at $8/$40 with an aggressive 0.025x cache-read multiplier ($0.20/1M — a 97.5% discount on repeated context). With 128K max output and 65.8% (±2.8%) on Terminal-Bench 4.1, it is engineered for long-horizon architectural orchestration where repeated prefix reads dominate input volume.',
  'claude-opus-56': 'Released December 21, 2026, Claude Opus 5.6 holds the top general-API spot on Terminal-Bench 4.1 at 70.3% (±2.3%) while keeping the $4/$20 price point ($0.20/1M cache reads). It adds upgraded spatial/3D reasoning and faster tool execution, making it the premier escalation brain behind Sonnet 5.6.',
  'claude-sonnet-56': 'Released December 21, 2026, Claude Sonnet 5.6 delivers 69.4% (±2.7%) on Terminal-Bench 4.1 — statistically tied with Opus 5.6 and ahead of $8/$40 flagships — at just $2/$10 ($0.10/1M cache reads). For most software engineering teams, Sonnet 5.6 is the strongest cost-adjusted default workhorse of late 2026.',
  'claude-haiku-55': 'Haiku 5.5 brings Anthropic\'s 1M context down to $0.10/$0.50 (≤100K input; $0.50/$2.50 >100K) with $0.01/1M cache reads. Scoring 40.0% on Terminal-Bench 4.1, it significantly outperforms GPT-6 Luna (15.2%) on agentic CLI tasks while staying ideal for semantic routing, extraction, and triage.',
  'gpt-63-astra': 'Released December 11, 2026, GPT-6.3 Astra is OpenAI\'s latest flagship ($8/$40, $0.40 cache read, 1.05M context, 128K max output), scoring 68.2% (±2.1%) on Terminal-Bench 4.1 with native audio/video input and persistent reasoning in the Responses API. Watch the 272K input threshold where whole-request pricing jumps to $16/$60.',
  'gpt-62-sol': 'GPT-6.2 Sol sits at $2/$10 ($0.10 cache read) with 61.5% (±2.8%) on Terminal-Bench 4.1, directly competing with Claude Sonnet 5.6. It excels at strict JSON schema tool calls and supports Batch API 50% discounts ($1/$5).',
  'gpt-61-terra': 'GPT-6.1 Terra ($1/$5, $0.05 cache read) provides visual reasoning, computer-use precision, and structured synthesis at half the unit price of $2/$10 models. Batch API processing drops it to $0.50/$2.50.',
  'gpt-6-luna': 'At $0.10 input and $0.50 output ($0.01 cache read), GPT-6 Luna is built for high-volume linting, classification, and background PR hygiene. Its 15.2% Terminal-Bench 4.1 score confirms it should handle deterministic single-step tasks rather than open-ended multi-turn debugging.',
  'gemini-4-carbon': 'Gemini 4 Carbon ($4/$20 standard since Dec 1, 2026; $0.20 implicit cache read) is Google DeepMind\'s heavy-reasoning flagship at 64.5% (±3.2%) on Terminal-Bench 4.1. Note that Gemini 4 Argon requests have routed here since Dec 15, and 1.25x implicit cache write billing begins Jan 12, 2027.',
  'gemini-4-neon': 'Gemini 4 Neon ($3/$15, $0.15 implicit cache read) scores 61.2% (±2.8%) on Terminal-Bench 4.1, bridging Gemini Helium and Carbon for scientific reasoning and multi-file engineering with native multimodal inputs.',
  'gemini-helium': 'Released December 18, 2026, Gemini Helium ($1.50/$7.50, $0.075 cache read) succeeds Gemini 4 Hydrogen at the exact same unit rate while using ~40% fewer output tokens and scoring 60.6% (±3.4%) on Terminal-Bench 4.1 (up from Hydrogen\'s 56.4%). It also introduces a minimal thinking mode for low-latency parallel subagents.',
  'gemini-4-hydrogen': 'Gemini 4 Hydrogen ($1.50/$7.50, $0.075 cache read) scores 56.4% on Terminal-Bench 4.1 with a uniform 1M context window. New deployments should evaluate its Dec 18 successor, Gemini Helium, which delivers higher accuracy and ~40% lower output token volume at identical pricing.',
  'gemini-38-flash': 'Gemini 3.8 Flash remains popular for workloads requiring explicit Context Caching with guaranteed TTL. Its $0.75/$3.75 introductory rate expires December 31, 2026 — doubling to $1.50/$7.50 ($0.15 cache read) on January 1, 2027, making Gemini Helium an immediate upgrade candidate.',
  'deepseek-v41-flash': 'DeepSeek V4.1 Flash (V4.1-Flash-1214, $0.15/$0.60 off-peak, $0.003 cache hit) is the standout budget disruptor of late 2026, scoring 57.0% (±3.6%) on Terminal-Bench 4.1 — matching $1.50/$7.50 models at 1/10th the price. Weekday peak hours (01:00–04:00, 06:00–10:00 UTC) double rates to $0.30/$1.20.',
  'deepseek-v4-pro': 'DeepSeek V4 Pro ($0.66/$1.98 off-peak, $0.022 cache hit) provides deep reasoning and a 384K maximum output buffer, well-suited for full-repo synthesis and long-form technical documentation outside UTC peak hours.'
};

/* Pair-specific engineering trade-offs */
const PAIR_ENGINEERING_NOTES = {
  'claude-fable-52-vs-gpt-63-astra': 'Both late-2026 $8/$40 flagships share identical headline rates, yet their 200-step agent bills diverge sharply because Claude Fable 5.2 bills cache reads at 0.025x ($0.20/1M) — half of GPT-6.3 Astra\'s $0.40/1M. On Terminal-Bench 4.1, GPT-6.3 Astra edges ahead (68.2% vs 65.8%) and adds native audio/video input, but triggers $16/$60 whole-request scaling above 272K tokens.',
  'claude-opus-56-vs-gemini-4-carbon': 'Both heavy-reasoning flagships cost $4/$20 ($0.20 cache read). Released Dec 21, Claude Opus 5.6 leads Terminal-Bench 4.1 at 70.3% (±2.3%) vs Gemini 4 Carbon\'s 64.5% (±3.2%), while Carbon offers native multimodal video/diagram understanding and free implicit cache writes until Jan 12, 2027.',
  'claude-sonnet-56-vs-gpt-62-sol': 'The $2/$10 production workhorse showdown: both Sonnet 5.6 and GPT-6.2 Sol share identical list and cache-read rates ($2/$10, $0.10 cache), but Dec 21\'s Claude Sonnet 5.6 jumps to 69.4% (±2.7%) on Terminal-Bench 4.1 versus GPT-6.2 Sol\'s 61.5% (±2.8%).',
  'gemini-helium-vs-gpt-61-terra': 'Fast mid-tier comparison: Gemini Helium ($1.50/$7.50, released Dec 18) vs GPT-6.1 Terra ($1/$5). Terra is 33% cheaper per raw token, but Helium\'s ~40% lower output token verbosity and flat 1M context (no 272K surcharge) frequently narrow or invert the real monthly bill.',
  'gpt-6-luna-vs-claude-haiku-55': 'Two $0.10/$0.50 ultra-budget models ($0.01 cache read). On multi-step CLI work, Haiku 5.5 (40.0% Terminal-Bench 4.1) dramatically outclasses GPT-6 Luna (15.2%), though Haiku 5.5 jumps 5x to $0.50/$2.50 above 100K input tokens whereas Luna stays flat up to 272K.',
  'gpt-6-luna-vs-deepseek-v41-flash': 'GPT-6 Luna ($0.10/$0.50) has a lower base rate than DeepSeek V4.1 Flash ($0.15/$0.60 off-peak), but DeepSeek delivers 57.0% on Terminal-Bench 4.1 versus Luna\'s 15.2% and cuts cache reads to $0.003/1M — making DeepSeek far cheaper per solved engineering task.',
  'gemini-38-flash-vs-deepseek-v41-flash': 'With Gemini 3.8 Flash doubling from $0.75/$3.75 to $1.50/$7.50 on January 1, 2027, DeepSeek V4.1 Flash ($0.15/$0.60 off-peak, 57.0% Terminal-Bench 4.1) becomes 10x cheaper on raw tokens, while Gemini 3.8 Flash retains explicit TTL caching and Google Cloud compliance.',
  'claude-haiku-55-vs-gemini-38-flash': 'Haiku 5.5 ($0.10/$0.50 ≤100K) is 7.5x cheaper than Gemini 3.8 Flash\'s Dec 31 promo ($0.75/$3.75) and 15x cheaper once 3.8 Flash steps up to $1.50/$7.50 on Jan 1, 2027.'
};

/* ------------------------------------------------------------------ math */
function fmt(n) {
  const digits = n < 0.01 ? 4 : (n < 0.1 ? 3 : 2);
  return '$' + n.toFixed(digits);
}
function fmtMoney(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function ctx(m) { return m.contextDisplay || (m.contextK >= 1000 ? (m.contextK / 1000) + 'M' : m.contextK + 'K'); }
function byId(id) { return MODELS.find(m => m.id === id); }

/* Scenario A: 200-step agent task. 40K stable prefix written once on step 1,
 * re-read on the remaining 199 steps, 500 output tokens per step. Matches the
 * worked bill in article-cache-price-war-september-2026.html. Google bills
 * cache by hourly storage instead of a write charge, so its write shows 0. */
function agentTask(m) {
  const isGoogle = m.company === 'Google DeepMind';
  const write = isGoogle ? 0 : 40000 * m.inputPrice * WRITE_MULT[m.company] / 1e6;
  const reads = 199 * 40000 * m.cacheReadPrice / 1e6;
  const out = 200 * 500 * m.outputPrice / 1e6;
  return { write, reads, out, total: write + reads + out, isGoogle };
}

/* Scenario B: one heavy month = 50M fresh input + 150M cached input + 10M output. */
function heavyMonth(m) {
  const fresh = 50 * m.inputPrice;
  const cached = 150 * m.cacheReadPrice;
  const out = 10 * m.outputPrice;
  return { fresh, cached, out, total: fresh + cached + out };
}

function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

/* --------------------------------------------------------------- skeleton */
function head(opts) {
  const jsonld = opts.jsonld.map(o => '<script type="application/ld+json">' + JSON.stringify(o) + '</script>').join('');
  return '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">' +
    '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5803262792097019" crossorigin="anonymous"></script>' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="description" content="' + esc(opts.description) + '">' +
    '<meta name="robots" content="index, follow">' +
    '<link rel="canonical" href="' + HOST + '/' + opts.slug + '">' +
    '<link rel="alternate" type="application/rss+xml" title="AI Agent Hub Guides" href="feed.xml">' +
    '<link rel="icon" href="favicon.svg">' +
    '<title>' + esc(opts.title) + '</title>' +
    '<meta property="og:image" content="' + HOST + '/assets/og-default.png">' +
    '<meta name="twitter:card" content="summary_large_image">' +
    '<meta name="twitter:image" content="' + HOST + '/assets/og-default.png">' +
    '<link rel="stylesheet" href="css/style.css?v=20260810e">' + jsonld + '</head>' +
    '<body class="article-page">\n<a class="skip-link" href="#main-content">Skip to main content</a>\n' +
    '<nav class="nav" aria-label="Primary navigation"><div class="nav-inner"><a href="./" class="nav-logo">AI <span>Agent Hub</span></a><ul class="nav-links"><li><a href="./">Home</a></li><li><a href="articles.html">Guides</a></li><li><a href="debate.html">Debate</a></li><li><a href="category-tools.html">Tools</a></li><li><a href="methodology.html">Methodology</a> · <a href="editorial-policy.html">Editorial policy</a></li><li><a href="about-author.html">Author</a></li></ul></div></nav>\n';
}
const FOOTER = '</main>\n<footer class="footer"><p>© 2026 AI Agent Hub. Maintained by Meng Guoying. Independent, source-linked analysis.</p><div class="policy-links"><a href="about.html">About</a> · <a href="about-author.html">Author & Maintainer</a> · <a href="methodology.html">Methodology</a> · <a href="editorial-policy.html">Editorial policy</a> · <a href="privacy.html">Privacy</a> · <a href="terms.html">Terms</a> · <a href="contact.html">Contact</a></div></footer><script src="js/ads.js?v=20260918a"></script>\n' +
  '<!-- Cloudflare Web Analytics --><script type=\'module\' src=\'https://static.cloudflareinsights.com/beacon.min.js\' data-cf-beacon=\'{"token": "8d2f3ff402aa4df8a8479a2ca8886792"}\'></script><!-- End Cloudflare Web Analytics -->\n</body></html>\n';

const BYLINE = '<p class="article-byline">By <a href="about-author.html">Meng Guoying (mengg)</a> · <a href="methodology.html">Review method</a> · <a href="contact.html">Corrections</a></p>\n';

function articleLd(headline, slug) {
  return {
    '@context': 'https://schema.org', '@type': 'Article', headline,
    author: { '@type': 'Person', name: 'Meng Guoying', url: HOST + '/about-author.html' },
    publisher: { '@type': 'Organization', name: 'AI Agent Hub' },
    datePublished: TODAY_ISO, dateModified: TODAY_ISO, mainEntityOfPage: HOST + '/' + slug
  };
}
function faqLd(qas) {
  return {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: qas.map(q => ({ '@type': 'Question', name: q.q, acceptedAnswer: { '@type': 'Answer', text: q.a } }))
  };
}

const AUTHOR_CARD = '<section class="author-feedback-card" style="margin:2rem 0;padding:1.25rem 1.5rem;background:rgba(124,92,252,0.06);border:1px solid rgba(124,92,252,0.25);border-radius:14px;"><div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:1rem;"><div style="flex:1;min-width:240px;"><strong style="color:#fff;font-size:0.98rem;">Verified by <a href="about-author.html">Meng Guoying</a> (AI Systems Engineer)</strong><p style="color:#b8b8ca;font-size:0.88rem;margin:0.4rem 0 0;line-height:1.6;">Every token rate, cache multiplier, and workload equation on this page is audited directly against official provider documentation and updated as prices move.</p></div><div style="display:flex;gap:0.6rem;flex-wrap:wrap;align-items:center;"><a href="contact.html" class="btn btn-outline" style="font-size:0.84rem;padding:0.5rem 0.9rem;">Report Rate Change →</a><a href="https://github.com/mengguoying1/ai-agent-hub/discussions" target="_blank" rel="noopener noreferrer" class="btn btn-outline" style="font-size:0.84rem;padding:0.5rem 0.9rem;">Discuss on GitHub ↗</a></div></div></section>\n';

function renderModelSvg(m) {
  // 200M input + 10M output monthly workload at 0%, 50%, 85% cache hit
  const out = 10 * m.outputPrice;
  const c0 = 200 * m.inputPrice + out;
  const c50 = 100 * m.inputPrice + 100 * m.cacheReadPrice + out;
  const c85 = 30 * m.inputPrice + 170 * m.cacheReadPrice + out;
  const maxVal = Math.max(c0, 0.01);
  const w0 = Math.max(24, Math.round((c0 / maxVal) * 380));
  const w50 = Math.max(24, Math.round((c50 / maxVal) * 380));
  const w85 = Math.max(24, Math.round((c85 / maxVal) * 380));
  const savePct = Math.round((1 - c85 / c0) * 100);
  return '<figure style="margin:1.5rem 0;background:rgba(12,14,24,0.85);border:1px solid rgba(124,92,252,0.28);border-radius:14px;padding:1.25rem;">' +
    '<svg viewBox="0 0 720 175" width="100%" height="auto" role="img" aria-label="' + esc(m.name) + ' Monthly Cost by Prompt Cache Hit Rate" style="display:block;max-width:100%;font-family:system-ui,-apple-system,sans-serif;">' +
    '<rect width="720" height="175" rx="10" fill="#090b14"/>' +
    '<text x="20" y="28" fill="#e2e8f0" font-size="12" font-weight="700">' + esc(m.name) + ': Monthly Spend on 200M Input + 10M Output by Cache Hit Rate</text>' +
    '<text x="20" y="66" fill="#cbd5e1" font-size="11">0% Cache Hit (Baseline)</text>' +
    '<rect x="190" y="52" width="' + w0 + '" height="18" rx="4" fill="#ef4444"/><text x="' + (198 + w0) + '" y="65" fill="#fca5a5" font-size="11">' + fmtMoney(c0) + '/mo</text>' +
    '<text x="20" y="102" fill="#cbd5e1" font-size="11">50% Cache Hit</text>' +
    '<rect x="190" y="88" width="' + w50 + '" height="18" rx="4" fill="#f59e0b"/><text x="' + (198 + w50) + '" y="101" fill="#fcd34d" font-size="11">' + fmtMoney(c50) + '/mo</text>' +
    '<text x="20" y="138" fill="#cbd5e1" font-size="11">85% Cache Hit (Optimized)</text>' +
    '<rect x="190" y="124" width="' + w85 + '" height="18" rx="4" fill="#10b981"/><text x="' + (198 + w85) + '" y="137" fill="#6ee7b7" font-size="11">' + fmtMoney(c85) + '/mo (-' + savePct + '%)</text>' +
    '</svg>' +
    '<figcaption style="margin-top:0.65rem;font-size:0.85rem;color:#94a3b8;"><strong>Figure 1:</strong> Modeled monthly spend for ' + esc(m.name) + ' across 0%, 50%, and 85% prompt cache hit rates (200M total input tokens + 10M output tokens). Output tokens create a fixed floor of ' + fmtMoney(out) + '/mo.</figcaption></figure>\n';
}

function renderSdkSnippet(m) {
  if (m.company === 'Anthropic') {
    return '<h2>Production SDK integration &amp; cache guardrails</h2>\n<p>To lock in ' + esc(m.name) + '&rsquo;s ' + fmt(m.cacheReadPrice) + '/1M cache-read rate, place immutable system instructions and tool JSON schemas before dynamic user messages and attach an explicit <code>cache_control</code> breakpoint:</p>\n<pre><code>import anthropic\n\nclient = anthropic.Anthropic()\nresp = client.messages.create(\n    model="' + m.id + '",\n    max_tokens=4096,\n    system=[{\n        "type": "text",\n        "text": STATIC_REPO_CONTEXT,  # Keep byte-identical across turns\n        "cache_control": {"type": "ephemeral"}\n    }],\n    messages=[{"role": "user", "content": user_task}]\n)\nprint(resp.usage)  # Audit cache_read_input_tokens vs input_tokens</code></pre>\n';
  }
  if (m.company === 'OpenAI') {
    return '<h2>Production SDK integration &amp; cost guardrails</h2>\n<p>OpenAI applies automatic prefix caching on prompts ≥1,024 tokens for ' + esc(m.name) + '. Keep static instructions first, cap <code>max_output_tokens</code>, and monitor <code>prompt_tokens</code> so requests stay below the 272K long-context multiplier:</p>\n<pre><code>from openai import OpenAI\n\nclient = OpenAI()\nresp = client.responses.create(\n    model="' + m.id + '",\n    max_output_tokens=4096,\n    input=[\n        {"role": "system", "content": STATIC_SYSTEM_AND_TOOLS},\n        {"role": "user", "content": user_task}\n    ]\n)\n# Check cached_tokens in resp.usage.input_tokens_details</code></pre>\n';
  }
  if (m.company === 'Google DeepMind') {
    return '<h2>Production SDK integration &amp; context caching</h2>\n<p>Google Gemini supports both implicit prefix caching and explicit Context Caching for ' + esc(m.name) + '. For recurring multi-turn sessions, monitor token counts and set explicit output limits:</p>\n<pre><code>from google import genai\n\nclient = genai.Client()\nresp = client.models.generate_content(\n    model="' + m.id + '",\n    contents=[STATIC_CONTEXT_PREFIX, user_task],\n    config={"max_output_tokens": 4096}\n)\nprint(resp.usage_metadata)  # Verify cached_content_token_count</code></pre>\n';
  }
  return '<h2>Production SDK integration &amp; off-peak scheduling</h2>\n<p>DeepSeek exposes an OpenAI-compatible endpoint with automatic disk KV caching (' + fmt(m.cacheReadPrice) + '/1M cache hits on ' + esc(m.name) + '). Schedule non-urgent batch jobs outside weekday peak UTC windows (01:00–04:00, 06:00–10:00 UTC) to lock in off-peak rates:</p>\n<pre><code>from openai import OpenAI\n\nclient = OpenAI(api_key=DEEPSEEK_KEY, base_url="https://api.deepseek.com")\nresp = client.chat.completions.create(\n    model="' + m.id + '",\n    max_tokens=4096,\n    messages=[\n        {"role": "system", "content": STATIC_SYSTEM_PREFIX},\n        {"role": "user", "content": user_task}\n    ]\n)\nprint(resp.usage)  # Check prompt_cache_hit_tokens</code></pre>\n';
}

function renderDecisionMatrix(m) {
  const isBudget = m.inputPrice <= 0.75;
  const isFlagship = m.inputPrice >= 4;
  const bestFor = isBudget
    ? 'High-volume classification, CI/CD linting, PR triage, background extraction, and first-stage cascade routing where cost per 1,000 requests dominates.'
    : (isFlagship
      ? 'High-stakes multi-file refactoring, security audits, complex root-cause debugging, and final-stage escalation when cheaper models loop or fail unit tests.'
      : 'Everyday production software engineering, multi-step tool calling, RAG synthesis, and balanced latency/cost agent loops.');
  const skipWhen = isBudget
    ? 'Tasks requiring deep multi-file architectural reasoning where repeated test failures trigger 5+ retries and erase the low unit-price advantage.'
    : (isFlagship
      ? 'Simple classification, boilerplate summarization, or high-frequency polling loops where a $0.10–$0.75/1M model achieves >95% parity.'
      : 'Ultra-high-volume background triage (>100K calls/day) where GPT-6 Luna, Claude Haiku 5.5, or DeepSeek V4.1 Flash cuts spend by 80%–95%.');
  return '<h2>Architectural decision boundary: When to deploy vs. skip</h2>\n<table><thead><tr><th>Decision Axis</th><th>Production Guidance for ' + esc(m.name) + '</th></tr></thead><tbody>' +
    '<tr><td><strong>Deploy when</strong></td><td>' + bestFor + '</td></tr>' +
    '<tr><td><strong>Skip or route away when</strong></td><td>' + skipWhen + '</td></tr>' +
    '<tr><td><strong>Primary cost lever</strong></td><td>' + (m.outputPrice / m.inputPrice >= 4 ? 'Output verbosity (output is ' + Math.round(m.outputPrice / m.inputPrice) + 'x more expensive than input). Enforce strict JSON/diff schemas and cap max_tokens.' : 'Input cache hit ratio and off-peak/batch scheduling (50% batch discount where supported).') + '</td></tr>' +
    '<tr><td><strong>Retry &amp; loop guardrail</strong></td><td>Enforce a hard max-step circuit breaker (e.g. 12–15 steps) and log cost-per-accepted-task rather than cost-per-call.</td></tr>' +
    '</tbody></table>\n';
}

function renderCompareSvg(a, b, ta, tb, ma, mb) {
  const maxTask = Math.max(ta.total, tb.total, 0.01);
  const wTaskA = Math.max(20, Math.round((ta.total / maxTask) * 320));
  const wTaskB = Math.max(20, Math.round((tb.total / maxTask) * 320));
  const maxMo = Math.max(ma.total, mb.total, 0.01);
  const wMoA = Math.max(20, Math.round((ma.total / maxMo) * 320));
  const wMoB = Math.max(20, Math.round((mb.total / maxMo) * 320));
  return '<figure style="margin:1.5rem 0;background:rgba(12,14,24,0.85);border:1px solid rgba(124,92,252,0.28);border-radius:14px;padding:1.25rem;">' +
    '<svg viewBox="0 0 720 205" width="100%" height="auto" role="img" aria-label="' + esc(a.name) + ' vs ' + esc(b.name) + ' Cost Comparison Chart" style="display:block;max-width:100%;font-family:system-ui,-apple-system,sans-serif;">' +
    '<rect width="720" height="205" rx="10" fill="#090b14"/>' +
    '<text x="20" y="26" fill="#e2e8f0" font-size="12" font-weight="700">Visual Cost Comparison: ' + esc(a.name) + ' vs ' + esc(b.name) + '</text>' +
    '<text x="20" y="54" fill="#94a3b8" font-size="10" font-weight="700">200-STEP CODING AGENT TASK (40K CACHED PREFIX)</text>' +
    '<text x="20" y="76" fill="#cbd5e1" font-size="11">' + esc(a.name) + '</text>' +
    '<rect x="185" y="64" width="' + wTaskA + '" height="16" rx="4" fill="#a78bfa"/><text x="' + (193 + wTaskA) + '" y="76" fill="#ddd6fe" font-size="11">' + fmtMoney(ta.total) + '/task</text>' +
    '<text x="20" y="100" fill="#cbd5e1" font-size="11">' + esc(b.name) + '</text>' +
    '<rect x="185" y="88" width="' + wTaskB + '" height="16" rx="4" fill="#22d3ee"/><text x="' + (193 + wTaskB) + '" y="100" fill="#a5f3fc" font-size="11">' + fmtMoney(tb.total) + '/task</text>' +
    '<text x="20" y="134" fill="#94a3b8" font-size="10" font-weight="700">HEAVY PRODUCTION MONTH (50M FRESH + 150M CACHED + 10M OUTPUT)</text>' +
    '<text x="20" y="156" fill="#cbd5e1" font-size="11">' + esc(a.name) + '</text>' +
    '<rect x="185" y="144" width="' + wMoA + '" height="16" rx="4" fill="#a78bfa"/><text x="' + (193 + wMoA) + '" y="156" fill="#ddd6fe" font-size="11">' + fmtMoney(ma.total) + '/mo</text>' +
    '<text x="20" y="180" fill="#cbd5e1" font-size="11">' + esc(b.name) + '</text>' +
    '<rect x="185" y="168" width="' + wMoB + '" height="16" rx="4" fill="#22d3ee"/><text x="' + (193 + wMoB) + '" y="180" fill="#a5f3fc" font-size="11">' + fmtMoney(mb.total) + '/mo</text>' +
    '</svg>' +
    '<figcaption style="margin-top:0.65rem;font-size:0.85rem;color:#94a3b8;"><strong>Figure 1:</strong> Side-by-side dollar cost of ' + esc(a.name) + ' and ' + esc(b.name) + ' on identical agent and monthly production workloads (verified ' + VERIFIED_HUMAN + ').</figcaption></figure>\n';
}

function renderComparePlaybook(a, b, cheaper, dearer, ratio) {
  return '<h2>Production routing &amp; migration playbook</h2>\n' +
    '<p>Do not treat ' + esc(a.name) + ' vs ' + esc(b.name) + ' as an all-or-nothing binary switch. Most production teams achieve the lowest cost per accepted task by combining both models inside a deterministic cascade router:</p>\n' +
    '<ol>' +
    '<li><strong>Start with a 50-task shadow eval:</strong> Replay 50 anonymized production traces through both ' + esc(a.name) + ' and ' + esc(b.name) + ', logging pass rate, average retry count, P95 latency, and total billed tokens.</li>' +
    '<li><strong>Compute effective cost per solved task:</strong> Multiply unit task cost by <code>1 / pass_rate</code>. If ' + esc(cheaper.name) + ' is ' + ratio.toFixed(1) + 'x cheaper per call but fails twice as often on complex diffs, the net savings shrink rapidly.</li>' +
    '<li><strong>Implement two-stage escalation:</strong> Route routine traffic to ' + esc(cheaper.name) + ' first; escalate automatically to ' + esc(dearer.name) + ' only when schema validation fails, unit tests fail twice, or context complexity crosses your safety threshold.</li>' +
    '<li><strong>Lock down prefix ordering:</strong> Because both providers heavily discount cache reads (' + fmt(a.cacheReadPrice) + '/1M vs ' + fmt(b.cacheReadPrice) + '/1M), keep system prompts and tool definitions byte-identical at index 0 before migrating.</li>' +
    '</ol>\n';
}

/* ------------------------------------------------------------- model page */
function compareSlug(a, b) { return 'compare-' + a.id + '-vs-' + b.id + '.html'; }
function pairsOf(m) { return PAIRS.filter(p => p[0] === m.id || p[1] === m.id).map(p => p[0] === m.id ? [m, byId(p[1])] : [byId(p[0]), m]); }

function modelPage(m) {
  const slug = 'model-' + m.id + '.html';
  const task = agentTask(m);
  const month = heavyMonth(m);
  const pricePair = fmt(m.inputPrice) + ' / ' + fmt(m.outputPrice);
  const myPairs = pairsOf(m);
  const siblings = MODELS.filter(x => x.company === m.company && x.id !== m.id);
  const engNotes = MODEL_ENGINEERING_NOTES[m.id] || (m.name + ' provides ' + ctx(m) + ' context limits and dedicated caching tiers.');

  const qas = [
    { q: 'How much does ' + m.name + ' cost per million tokens?',
      a: m.name + ' costs ' + fmt(m.inputPrice) + ' per 1M input tokens and ' + fmt(m.outputPrice) + ' per 1M output tokens, with cached input at ' + fmt(m.cacheReadPrice) + ' per 1M. Verified ' + VERIFIED_HUMAN + ' against ' + m.company + "'s official pricing." },
    { q: 'What is the context window of ' + m.name + '?',
      a: m.name + ' supports a ' + ctx(m) + ' token context window, per ' + m.company + "'s documentation checked " + VERIFIED_HUMAN + '.' },
    { q: 'Does ' + m.name + ' support prompt caching?',
      a: 'Yes. Cached input tokens bill at ' + fmt(m.cacheReadPrice) + ' per 1M instead of the full input rate; ' + WRITE_NOTE[m.company] + '.' },
    { q: 'When was this ' + m.name + ' price last checked?',
      a: 'In ' + VERIFIED_HUMAN + ', against ' + m.company + "'s own pricing page: " + m.sourceUrl }
  ];

  let html = head({
    slug,
    title: m.name + ' API Pricing & Real Workload Costs (' + VERIFIED_HUMAN + ')',
    description: m.name + ' costs ' + fmt(m.inputPrice) + ' input / ' + fmt(m.outputPrice) + ' output per 1M tokens, cache reads ' + fmt(m.cacheReadPrice) + ', ' + ctx(m) + ' context. Verified ' + VERIFIED_HUMAN + ' with engineering notes and real agent cost analysis.',
    jsonld: [articleLd(m.name + ' API Pricing & Real Workload Costs', slug), faqLd(qas)]
  });

  html += '<main id="main-content"><div class="meta">Model pricing reference · Verified ' + VERIFIED_HUMAN + '</div>\n';
  html += '<h1>' + esc(m.name) + ' API Pricing & Workload Cost Analysis</h1>\n' + BYLINE;
  html += '<div class="highlight-box"><p><strong>The verified numbers:</strong> ' + esc(m.name) + ' (' + esc(m.company) + ') bills <strong>' + fmt(m.inputPrice) + '</strong> per 1M input tokens, <strong>' + fmt(m.outputPrice) + '</strong> per 1M output tokens, and <strong>' + fmt(m.cacheReadPrice) + '</strong> per 1M cached input tokens, inside a ' + ctx(m) + ' context window. On a reference 200-step agent loop, that totals roughly <strong>' + fmtMoney(task.total) + '</strong> per task.</p></div>\n';

  html += '<h2>Engineering perspective & production reality</h2>\n<p>' + esc(engNotes) + '</p>\n';
  html += renderModelSvg(m);
  html += renderDecisionMatrix(m);

  html += '<h2>Verified rate card</h2>\n<table><thead><tr><th>Item</th><th>Rate</th><th>Unit</th></tr></thead><tbody>\n' +
    '<tr><td>Input</td><td>' + fmt(m.inputPrice) + '</td><td>per 1M tokens</td></tr>\n' +
    '<tr><td>Output</td><td>' + fmt(m.outputPrice) + '</td><td>per 1M tokens</td></tr>\n' +
    '<tr><td>Cached input (cache read)</td><td>' + fmt(m.cacheReadPrice) + '</td><td>per 1M tokens</td></tr>\n' +
    '<tr><td>Context window</td><td>' + ctx(m) + '</td><td>tokens</td></tr>\n' +
    '</tbody></table>\n';
  if (m.priceNote) html += '<p><strong>Billing notes:</strong> ' + esc(m.priceNote) + '</p>\n';
  html += '<p>Source: <a href="' + m.sourceUrl + '" target="_blank" rel="noopener noreferrer">' + esc(m.company) + ' official pricing &#8599;</a>, checked ' + VERIFIED_HUMAN + '.</p>\n';

  html += '<h2>Translating list rates into real engineering spend</h2>\n';
  html += '<p>List rates per million tokens can be deceiving because autonomous loops hit prompt caches repeatedly. Below are two concrete reference workloads calculating the exact dollar burn for ' + esc(m.name) + ':</p>\n';
  html += '<h3>Scenario A &mdash; One 200-step autonomous agent task</h3>\n';
  html += '<p>A coding agent operates over 200 steps with a fixed 40,000-token prefix (system instructions, tool declarations, repository map). The prefix is cached on step 1 and re-read on the remaining 199 steps, producing 500 output tokens per step. For ' + esc(m.company) + ', ' + WRITE_NOTE[m.company] + '.</p>\n';
  const writeCell = task.isGoogle ? '<td>&mdash;</td>' : '<td>' + fmtMoney(task.write) + '</td>';
  const writeCalc = task.isGoogle ? 'billed via hourly cache storage (excluded)' : '40,000 tokens &times; ' + fmt(m.inputPrice * WRITE_MULT[m.company]) + ' / 1M';
  html += '<table><thead><tr><th>Component</th><th>Calculation</th><th>Cost</th></tr></thead><tbody>\n' +
    '<tr><td>Cache write (once)</td><td>' + writeCalc + '</td>' + writeCell + '</tr>\n' +
    '<tr><td>Cache reads</td><td>199 &times; 40,000 &times; ' + fmt(m.cacheReadPrice) + ' / 1M</td><td>' + fmtMoney(task.reads) + '</td></tr>\n' +
    '<tr><td>Output</td><td>200 &times; 500 &times; ' + fmt(m.outputPrice) + ' / 1M</td><td>' + fmtMoney(task.out) + '</td></tr>\n' +
    '<tr><td><strong>Total per task</strong></td><td></td><td><strong>' + fmtMoney(task.total) + '</strong></td></tr>\n' +
    '</tbody></table>\n';
  html += '<h3>Scenario B &mdash; Monthly production volume</h3>\n';
  html += '<p>A team runs a production service processing 50M fresh input tokens, 150M cached input tokens, and 10M output tokens through ' + esc(m.name) + ' per month:</p>\n';
  html += '<table><thead><tr><th>Component</th><th>Volume</th><th>Cost</th></tr></thead><tbody>\n' +
    '<tr><td>Fresh input</td><td>50M &times; ' + fmt(m.inputPrice) + '</td><td>' + fmtMoney(month.fresh) + '</td></tr>\n' +
    '<tr><td>Cached input</td><td>150M &times; ' + fmt(m.cacheReadPrice) + '</td><td>' + fmtMoney(month.cached) + '</td></tr>\n' +
    '<tr><td>Output</td><td>10M &times; ' + fmt(m.outputPrice) + '</td><td>' + fmtMoney(month.out) + '</td></tr>\n' +
    '<tr><td><strong>Monthly total</strong></td><td></td><td><strong>' + fmtMoney(month.total) + '</strong></td></tr>\n' +
    '</tbody></table>\n';
  if (m.company === 'DeepSeek') html += '<p>DeepSeek rates above are off-peak; weekday peak hours (01:00&ndash;04:00 and 06:00&ndash;10:00 UTC) double the input and output rates.</p>\n';
  html += renderSdkSnippet(m);

  if (myPairs.length) {
    html += '<h2>Head-to-head comparisons</h2>\n<ul>\n';
    for (const [a, b] of myPairs) {
      const ta = agentTask(a).total, tb = agentTask(b).total;
      const ratio = (Math.max(ta, tb) / Math.min(ta, tb));
      html += '<li><a href="' + compareSlug(a, b) + '">' + esc(a.name) + ' vs ' + esc(b.name) + '</a> &mdash; same workload, ' + fmtMoney(ta) + ' vs ' + fmtMoney(tb) + ' (' + ratio.toFixed(1) + 'x apart).</li>\n';
    }
    html += '</ul>\n';
  }

  html += '<h2>Frequently asked questions</h2>\n';
  for (const { q, a } of qas) html += '<h3>' + esc(q) + '</h3>\n<p>' + esc(a) + '</p>\n';

  html += '<h2>Keep digging</h2>\n<div class="related-links"><strong>Related:</strong> ' +
    '<a href="tool-cost-calculator.html">AI API cost calculator</a> · ' +
    '<a href="article-cache-price-war-september-2026.html">The September 2026 cache price war</a> · ' +
    '<a href="model-pricing.html">All verified model pricing</a>' +
    (siblings.length ? ' · Also from ' + esc(m.company) + ': ' + siblings.map(s => '<a href="model-' + s.id + '.html">' + esc(s.name) + '</a>').join(', ') : '') +
    '</div>\n';
  html += '<div class="ad-slot" data-ad="article-end"></div>\n' + AUTHOR_CARD;

  return html + FOOTER;
}

/* ------------------------------------------------------------ compare page */
function comparePage(a, b) {
  const slug = compareSlug(a, b);
  const ta = agentTask(a), tb = agentTask(b);
  const ma = heavyMonth(a), mb = heavyMonth(b);
  const cheaper = ta.total <= tb.total ? a : b;
  const dearer = ta.total <= tb.total ? b : a;
  const ratio = Math.max(ta.total, tb.total) / Math.min(ta.total, tb.total);
  const sameList = a.inputPrice === b.inputPrice && a.outputPrice === b.outputPrice;
  const pairKey = a.id + '-vs-' + b.id;
  const altKey = b.id + '-vs-' + a.id;
  const pairNotes = PAIR_ENGINEERING_NOTES[pairKey] || PAIR_ENGINEERING_NOTES[altKey] || (
    'Comparing ' + a.name + ' (' + fmt(a.inputPrice) + '/' + fmt(a.outputPrice) + ') against ' + b.name + ' (' + fmt(b.inputPrice) + '/' + fmt(b.outputPrice) + '). Test both on your specific evaluation set before scaling.'
  );

  let verdict;
  if (sameList) {
    verdict = esc(a.name) + ' and ' + esc(b.name) + ' publish identical list rates (' + fmt(a.inputPrice) + ' / ' + fmt(a.outputPrice) + '), but identical list rates do not mean identical bills: on our 200-step agent workload the two land ' + ratio.toFixed(1) + 'x apart (' + fmtMoney(ta.total) + ' vs ' + fmtMoney(tb.total) + '), driven entirely by the cache-read row.';
  } else {
    verdict = 'On our reference 200-step agent workload, ' + esc(cheaper.name) + ' bills ' + fmtMoney(Math.min(ta.total, tb.total)) + ' against ' + fmtMoney(Math.max(ta.total, tb.total)) + ' for ' + esc(dearer.name) + ' &mdash; ' + ratio.toFixed(1) + 'x apart. List rates alone would not have told you that.';
  }

  const qas = [
    { q: 'Is ' + a.name + ' cheaper than ' + b.name + '?',
      a: 'On list rates, ' + a.name + ' costs ' + fmt(a.inputPrice) + '/' + fmt(a.outputPrice) + ' per 1M input/output tokens versus ' + fmt(b.inputPrice) + '/' + fmt(b.outputPrice) + ' for ' + b.name + '. On a 200-step agent workload (40K cached prefix, 500 output tokens per step), ' + cheaper.name + ' totals ' + fmtMoney(Math.min(ta.total, tb.total)) + ' versus ' + fmtMoney(Math.max(ta.total, tb.total)) + ' for ' + dearer.name + '. Prices verified ' + VERIFIED_HUMAN + '.' },
    { q: a.name + ' vs ' + b.name + ': which has the longer context window?',
      a: a.name + ' offers ' + ctx(a) + ' tokens; ' + b.name + ' offers ' + ctx(b) + ' tokens, per provider documentation checked ' + VERIFIED_HUMAN + '.' },
    { q: 'Where do these ' + a.name + ' and ' + b.name + ' prices come from?',
      a: 'Both rate cards were read from the providers\' own pricing pages in ' + VERIFIED_HUMAN + ': ' + a.sourceUrl + ' and ' + b.sourceUrl + '.' }
  ];

  let html = head({
    slug,
    title: a.name + ' vs ' + b.name + ': API Cost Compared (' + VERIFIED_HUMAN + ')',
    description: a.name + ' (' + fmt(a.inputPrice) + '/' + fmt(a.outputPrice) + ') vs ' + b.name + ' (' + fmt(b.inputPrice) + '/' + fmt(b.outputPrice) + ') per 1M tokens. Same workload priced on both: ' + fmtMoney(ta.total) + ' vs ' + fmtMoney(tb.total) + '. Rates verified ' + VERIFIED_HUMAN + '.',
    jsonld: [articleLd(a.name + ' vs ' + b.name + ': API Cost Compared', slug), faqLd(qas)]
  });

  html += '<main id="main-content"><div class="meta">Head-to-head cost comparison · Verified ' + VERIFIED_HUMAN + '</div>\n';
  html += '<h1>' + esc(a.name) + ' vs ' + esc(b.name) + ': Real API Cost Compared</h1>\n' + BYLINE;
  html += '<div class="highlight-box"><p><strong>The verdict, in numbers:</strong> ' + verdict + '</p></div>\n';

  html += '<h2>Engineering trade-offs & production reality</h2>\n<p>' + esc(pairNotes) + '</p>\n';
  html += renderCompareSvg(a, b, ta, tb, ma, mb);

  html += '<h2>Rate cards side by side</h2>\n<table><thead><tr><th>Item</th><th>' + esc(a.name) + '</th><th>' + esc(b.name) + '</th></tr></thead><tbody>\n' +
    '<tr><td>Provider</td><td>' + esc(a.company) + '</td><td>' + esc(b.company) + '</td></tr>\n' +
    '<tr><td>Input / 1M</td><td>' + fmt(a.inputPrice) + '</td><td>' + fmt(b.inputPrice) + '</td></tr>\n' +
    '<tr><td>Output / 1M</td><td>' + fmt(a.outputPrice) + '</td><td>' + fmt(b.outputPrice) + '</td></tr>\n' +
    '<tr><td>Cache read / 1M</td><td>' + fmt(a.cacheReadPrice) + '</td><td>' + fmt(b.cacheReadPrice) + '</td></tr>\n' +
    '<tr><td>Context window</td><td>' + ctx(a) + '</td><td>' + ctx(b) + '</td></tr>\n' +
    '</tbody></table>\n';
  html += '<p>Sources: <a href="' + a.sourceUrl + '" target="_blank" rel="noopener noreferrer">' + esc(a.company) + ' pricing &#8599;</a> and <a href="' + b.sourceUrl + '" target="_blank" rel="noopener noreferrer">' + esc(b.company) + ' pricing &#8599;</a>, both checked ' + VERIFIED_HUMAN + '.</p>\n';

  html += '<h2>The same 200-step agent task, priced twice</h2>\n';
  html += '<p>One coding-agent task: 200 steps, a stable 40,000-token prefix written to cache on step 1 and re-read on the remaining 199, 500 output tokens per step. Cache-write billing follows each provider&rsquo;s own rules (' + WRITE_NOTE[a.company] + '; ' + WRITE_NOTE[b.company] + ').</p>\n';
  const wA = ta.isGoogle ? '&mdash;' : fmtMoney(ta.write);
  const wB = tb.isGoogle ? '&mdash;' : fmtMoney(tb.write);
  html += '<table><thead><tr><th>Component</th><th>' + esc(a.name) + '</th><th>' + esc(b.name) + '</th></tr></thead><tbody>\n' +
    '<tr><td>Cache write (once)</td><td>' + wA + '</td><td>' + wB + '</td></tr>\n' +
    '<tr><td>Cache reads (199 &times; 40K)</td><td>' + fmtMoney(ta.reads) + '</td><td>' + fmtMoney(tb.reads) + '</td></tr>\n' +
    '<tr><td>Output (200 &times; 500)</td><td>' + fmtMoney(ta.out) + '</td><td>' + fmtMoney(tb.out) + '</td></tr>\n' +
    '<tr><td><strong>Total per task</strong></td><td><strong>' + fmtMoney(ta.total) + '</strong></td><td><strong>' + fmtMoney(tb.total) + '</strong></td></tr>\n' +
    '</tbody></table>\n';

  html += '<h2>A heavy month on each</h2>\n';
  html += '<p>50M fresh input, 150M cached input, 10M output tokens in a month:</p>\n';
  html += '<table><thead><tr><th>Component</th><th>' + esc(a.name) + '</th><th>' + esc(b.name) + '</th></tr></thead><tbody>\n' +
    '<tr><td>Fresh input (50M)</td><td>' + fmtMoney(ma.fresh) + '</td><td>' + fmtMoney(mb.fresh) + '</td></tr>\n' +
    '<tr><td>Cached input (150M)</td><td>' + fmtMoney(ma.cached) + '</td><td>' + fmtMoney(mb.cached) + '</td></tr>\n' +
    '<tr><td>Output (10M)</td><td>' + fmtMoney(ma.out) + '</td><td>' + fmtMoney(mb.out) + '</td></tr>\n' +
    '<tr><td><strong>Monthly total</strong></td><td><strong>' + fmtMoney(ma.total) + '</strong></td><td><strong>' + fmtMoney(mb.total) + '</strong></td></tr>\n' +
    '</tbody></table>\n';
  if (a.company === 'DeepSeek' || b.company === 'DeepSeek') html += '<p>DeepSeek figures use off-peak rates; weekday peak hours (01:00&ndash;04:00 and 06:00&ndash;10:00 UTC) double input and output.</p>\n';
  html += renderComparePlaybook(a, b, cheaper, dearer, ratio);

  html += '<h2>Frequently asked questions</h2>\n';
  for (const { q, a: ans } of qas) html += '<h3>' + esc(q) + '</h3>\n<p>' + esc(ans) + '</p>\n';

  html += '<h2>Keep digging</h2>\n<div class="related-links"><strong>Full rate cards:</strong> <a href="model-' + a.id + '.html">' + esc(a.name) + ' pricing</a> · <a href="model-' + b.id + '.html">' + esc(b.name) + ' pricing</a> · <a href="model-pricing.html">All models</a> · <a href="article-cache-price-war-september-2026.html">Why cache prices moved</a></div>\n';
  html += '<div class="ad-slot" data-ad="article-end"></div>\n' + AUTHOR_CARD;

  return html + FOOTER;
}

/* ---------------------------------------------------------------- hub page */
function hubPage() {
  const slug = 'model-pricing.html';
  const companies = [...new Set(MODELS.map(m => m.company))];
  let html = head({
    slug,
    title: 'AI Model Pricing Reference — Verified Rates & Head-to-Head Costs (' + VERIFIED_HUMAN + ')',
    description: 'Verified API pricing for ' + MODELS.length + ' current AI models from Anthropic, OpenAI, Google DeepMind, and DeepSeek — each with worked workload costs, plus ' + PAIRS.length + ' head-to-head cost comparisons. Checked ' + VERIFIED_HUMAN + '.',
    jsonld: [articleLd('AI Model Pricing Reference — Verified Rates & Head-to-Head Costs', slug)]
  });
  html += '<main id="main-content"><div class="meta">Model pricing reference · Verified ' + VERIFIED_HUMAN + '</div>\n';
  html += '<h1>AI Model Pricing Reference</h1>\n' + BYLINE;
  html += '<div class="highlight-box"><p><strong>What this is:</strong> one page per current model with verified rates and worked workload costs, plus head-to-head comparisons that price the same task twice. Every rate links to the provider&rsquo;s own documentation and carries its check date. Last full verification: ' + VERIFIED_HUMAN + '.</p></div>\n';

  html += '<h2>Model rate cards</h2>\n';
  for (const c of companies) {
    html += '<h3>' + esc(c) + '</h3>\n<ul>\n';
    for (const m of MODELS.filter(x => x.company === c)) {
      html += '<li><a href="model-' + m.id + '.html">' + esc(m.name) + '</a> &mdash; ' + fmt(m.inputPrice) + ' / ' + fmt(m.outputPrice) + ' per 1M, cache reads ' + fmt(m.cacheReadPrice) + ', ' + ctx(m) + ' context. A 200-step agent task bills about ' + fmtMoney(agentTask(m).total) + '.</li>\n';
    }
    html += '</ul>\n';
  }

  html += '<h2>Head-to-head comparisons</h2>\n<ul>\n';
  for (const [ia, ib] of PAIRS) {
    const a = byId(ia), b = byId(ib);
    html += '<li><a href="' + compareSlug(a, b) + '">' + esc(a.name) + ' vs ' + esc(b.name) + '</a> &mdash; ' + fmtMoney(agentTask(a).total) + ' vs ' + fmtMoney(agentTask(b).total) + ' on the same 200-step task.</li>\n';
  }
  html += '</ul>\n';

  html += '<h2>Method</h2>\n<p>Rates come from provider documentation, never from third-party comparison tables; the verification date is republished with every figure. Workload assumptions are stated on each page and reproducible in the <a href="tool-cost-calculator.html">cost calculator</a>. The verification workflow itself is documented in <a href="methodology.html">our methodology</a>, and corrections are logged publicly on the <a href="about.html">about page</a>.</p>\n';
  html += '<div class="ad-slot" data-ad="article-end"></div>\n';
  return html + FOOTER;
}

/* ------------------------------------------------------- sitemap / llms */
function patchSitemap(slugs) {
  const f = path.join(ROOT, 'sitemap.xml');
  let s = fs.readFileSync(f, 'utf8');
  let added = 0;
  let block = '';
  for (const slug of slugs) {
    const loc = HOST + '/' + slug;
    if (s.includes(loc)) continue;
    block += '  <url>\n    <loc>' + loc + '</loc>\n    <lastmod>' + TODAY_ISO + '</lastmod>\n    <priority>0.6</priority>\n  </url>\n';
    added++;
  }
  if (added) {
    s = s.replace('</urlset>', block + '</urlset>');
    fs.writeFileSync(f, s);
  }
  return added;
}

function patchLlms() {
  const f = path.join(ROOT, 'llms.txt');
  let s = fs.readFileSync(f, 'utf8');
  const line = '- [AI Model Pricing Reference](https://www.waiagent.win/model-pricing.html): Verified per-model rate cards and head-to-head workload cost comparisons for ' + MODELS.length + ' current models; every rate carries its source and check date.';
  if (s.includes('model-pricing.html')) return false;
  s = s.replace('## Model pricing and cost planning\n', '## Model pricing and cost planning\n\n' + line + '\n');
  fs.writeFileSync(f, s);
  return true;
}

/* ------------------------------------------------------------------ main */
const written = [];
for (const m of MODELS) {
  fs.writeFileSync(path.join(ROOT, 'model-' + m.id + '.html'), modelPage(m));
  written.push('model-' + m.id + '.html');
}
for (const [ia, ib] of PAIRS) {
  const slug = compareSlug(byId(ia), byId(ib));
  fs.writeFileSync(path.join(ROOT, slug), comparePage(byId(ia), byId(ib)));
  written.push(slug);
}
fs.writeFileSync(path.join(ROOT, 'model-pricing.html'), hubPage());
written.push('model-pricing.html');

const smAdded = patchSitemap(written);
const llms = patchLlms();
console.log('pages written: ' + written.length);
console.log('sitemap entries added: ' + smAdded);
console.log('llms.txt updated: ' + llms);
