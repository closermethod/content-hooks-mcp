#!/usr/bin/env node
/**
 * Content Hooks MCP Server v1.0
 * By Elisabeth Hitz — short-form content mechanics for creators and AI agents.
 *
 * 7 tools covering the full short-form content unit: hook mechanics, script
 * structures by format, retention engineering, CTA rules, and script auditing.
 *
 * The premise: the first 2 seconds decide whether the next 28 get watched.
 * But a hook without a script structure behind it is a broken promise — this
 * server covers the whole unit, not just the opener.
 *
 * This MCP does NOT generate finished scripts from nothing. It returns the
 * structures, mechanics, and audits; your agent supplies the topic, receipts,
 * and voice. Receipts over hype: every structure here rewards specificity.
 *
 * DISCLAIMER: Structured content-mechanics frameworks based on documented
 * short-form practice. Platforms change; specificity and payoff don't.
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

// =====================================================
// SERVER METADATA
// =====================================================
const MCP_META = {
  server: "content-hooks-mcp",
  version: "1.0.0",
  last_verified: "2026-Q3",
  author: "Elisabeth Hitz",
  homepage: "https://elisabethhitz.com",
  github: "https://github.com/closermethod/content-hooks-mcp",
  family_note: "Part of the closermethod MCP family: outbound-engine (get the reply), creator-deals (price the deal), outreach-deliverability (land the message), personal-brand (own the positioning), newsletter-growth (own the audience).",
  method_note: "Receipts over hype. Every structure here rewards a specific number, a named result, or a real artifact over a generic claim."
} as const;

// =====================================================
// HOOK MECHANICS
// =====================================================
const HOOK_STYLES: Record<string, any> = {
  contrarian: {
    structure: "\"Everyone tells you [common advice]. That's exactly why [bad outcome].\"",
    why_it_works: "Conflict with received wisdom creates an open loop the viewer needs closed.",
    failure_mode: "Contrarian with no receipts reads as rage-bait. You must pay it off with proof by second 10.",
    best_for: "authority content, method content"
  },
  specific_number: {
    structure: "\"[Exact number] [outcome] in [exact timeframe], here's the [artifact].\"",
    why_it_works: "Specificity is credibility. '$4,830' out-performs '$5k'. Odd numbers read as true.",
    failure_mode: "A number you can't screenshot. Never round up, never estimate.",
    best_for: "receipt content, results content"
  },
  curiosity_gap: {
    structure: "\"The [thing] nobody mentions about [topic] — and it changes [outcome].\"",
    why_it_works: "Names a gap between what the viewer knows and what they need to know.",
    failure_mode: "Gap never closes (clickbait) or closes too late (they left).",
    best_for: "insider knowledge, mistakes content"
  },
  confession: {
    structure: "\"I [embarrassing/costly mistake] so you don't have to.\"",
    why_it_works: "Vulnerability lowers the guard generic advice raises. Costly mistakes are inherently specific.",
    failure_mode: "Fake stakes. If the mistake didn't actually cost you something, pick another hook.",
    best_for: "storytime, lessons content"
  },
  stop_doing: {
    structure: "\"Stop [common behavior]. It's costing you [specific cost].\"",
    why_it_works: "Direct address + loss framing. Losses motivate roughly twice as hard as gains.",
    failure_mode: "Vague cost. 'It's hurting your growth' is noise; '3 brand replies a month' is a hook.",
    best_for: "corrective content, method content"
  },
  pattern_interrupt: {
    structure: "Open mid-action or mid-sentence — no greeting, no context, already moving.",
    why_it_works: "Feed content that starts like feed content gets treated like feed content. Starting mid-story breaks the scroll rhythm.",
    failure_mode: "Interrupt with no thread to grab. Weird for weird's sake bounces.",
    best_for: "storytime, demos"
  },
  story_open: {
    structure: "\"[Time marker], [concrete scene with stakes].\" — 'Last Tuesday a brand offered me $150 for 3 videos.'",
    why_it_works: "Narrative transportation. A scene with stakes recruits attention involuntarily.",
    failure_mode: "Backstory before stakes. Start at the moment it got interesting.",
    best_for: "storytime, case studies"
  },
  question_hook: {
    structure: "\"Why does [specific surprising observation] keep happening?\"",
    why_it_works: "A genuinely good question makes the viewer's brain answer-seek.",
    failure_mode: "Rhetorical questions with obvious answers. 'Want to make more money?' is a scroll-past.",
    best_for: "analysis, teardown content"
  },
  future_pace: {
    structure: "\"By the end of this video you'll [specific capability].\"",
    why_it_works: "A concrete promise creates a completion contract.",
    failure_mode: "Over-promise, under-deliver — the unfollow hook. Promise exactly what the video pays.",
    best_for: "tutorials, how-to"
  },
  bold_claim: {
    structure: "\"[Claim that sounds wrong but is true], and I can prove it in [timeframe].\"",
    why_it_works: "The 'wait, what?' response is the strongest scroll-stop there is.",
    failure_mode: "Claim you can't prove inside the video. The proof, not the claim, is the content.",
    best_for: "authority content, receipts"
  }
};

// =====================================================
// SCRIPT STRUCTURES BY FORMAT
// =====================================================
const SCRIPT_FORMATS: Record<string, any> = {
  talking_head: {
    beats: [
      { t: "0-2s", beat: "HOOK — one of the 10 styles, verbatim strong" },
      { t: "2-8s", beat: "STAKE — why this matters to THEM, or the receipt that earns the next 20 seconds" },
      { t: "8-25s", beat: "PAYLOAD — 1-3 points max, each with a concrete example. One idea per video beats three ideas per video" },
      { t: "25-30s", beat: "PAYOFF + CTA — close the loop the hook opened, then ONE ask" }
    ],
    rules: ["Cut every sentence that doesn't serve the hook's promise", "No intro, no 'hey guys', no channel housekeeping", "Captions on, first caption line restates the hook"]
  },
  voiceover_broll: {
    beats: [
      { t: "0-2s", beat: "HOOK over the strongest visual you have" },
      { t: "2-10s", beat: "CONTEXT — what the viewer is looking at and why it matters" },
      { t: "10-30s", beat: "WALKTHROUGH — visuals carry the narrative; voiceover adds what the eye can't see" },
      { t: "final 3s", beat: "PAYOFF + CTA" }
    ],
    rules: ["Visual changes every 2-3 seconds or attention leaks", "Voiceover never describes what's visibly obvious"]
  },
  tutorial: {
    beats: [
      { t: "0-3s", beat: "FUTURE-PACE HOOK — the exact capability they'll have" },
      { t: "3-8s", beat: "PROOF — show the end result FIRST" },
      { t: "8-45s", beat: "STEPS — numbered, each step shown not described" },
      { t: "final 5s", beat: "RECAP one-liner + CTA (save/follow for the next one)" }
    ],
    rules: ["Show the result before the steps or they won't trust the steps", "3-5 steps max; more = a carousel or a longer format"]
  },
  storytime: {
    beats: [
      { t: "0-3s", beat: "STORY OPEN or PATTERN INTERRUPT — start at the interesting moment" },
      { t: "3-15s", beat: "ESCALATION — stakes rise, one concrete detail per beat" },
      { t: "15-25s", beat: "TURN — the twist, decision, or lesson moment" },
      { t: "final 5s", beat: "LANDING — what it means for the viewer + CTA" }
    ],
    rules: ["Chronology is optional; stakes-order beats time-order", "Every named detail must matter by the end (Chekhov's rule for short-form)"]
  },
  ugc_ad: {
    beats: [
      { t: "0-2s", beat: "NATIVE HOOK — reads like content, not like an ad. Problem-first, never product-first" },
      { t: "2-8s", beat: "PROBLEM AGITATION — the specific annoying moment the product kills" },
      { t: "8-20s", beat: "PRODUCT AS DISCOVERY — 'then I found', shown in real use" },
      { t: "20-30s", beat: "RESULT + soft CTA — outcome shown, one action" }
    ],
    rules: ["The first 2 seconds must survive without the brand name", "One benefit per ad; the second benefit is the second ad"]
  }
};

// =====================================================
// RETENTION MECHANICS
// =====================================================
const RETENTION_MECHANICS = [
  { mechanic: "open_loop", how: "The hook opens a question the video answers LAST. Everything between is earned attention.", risk: "Loop closes early → exit. Payoff placement is retention architecture." },
  { mechanic: "payoff_scheduling", how: "Micro-payoffs every 5-8 seconds (a number, a reveal, a visual change) between hook and final payoff.", risk: "Long dry stretches between payoffs are where the drop-off cliffs live." },
  { mechanic: "pattern_break", how: "Change something every few seconds: camera angle, caption style, zoom, location, prop.", risk: "Breaks without content behind them read as desperation. Substance first." },
  { mechanic: "direct_address", how: "'You' every few sentences. Watch time follows perceived personal relevance.", risk: "Generic 'you' statements ('you need to hear this') are filler, not address." },
  { mechanic: "specificity_ladder", how: "Each beat more concrete than the last: claim → number → screenshot → name.", risk: "Going vaguer as the video progresses reverses the trust build." },
  { mechanic: "loop_ending", how: "Final line references the opening line — makes rewatches and completes feel intentional.", risk: "Only works if the hook line was distinctive enough to remember." }
];

// =====================================================
// CTA RULES
// =====================================================
const CTA_PLAYBOOK: Record<string, any> = {
  follow: { rule: "Give a reason tied to a content promise: 'I post the receipts every Tuesday.' Naked 'follow me' asks cost more than they earn.", placement: "After the payoff, never before." },
  comment_seed: { rule: "Ask a question with a low-effort, high-opinion answer ('flat fee or per-click?'). Comments are the algorithm's favorite signal and your reply-guy pipeline.", placement: "Last 3 seconds, also pinned as first comment." },
  lead_magnet: { rule: "Name the artifact, not the link: 'The 5 pitches are in my bio, free.' Artifact-first CTAs convert; 'link in bio' alone is wallpaper.", placement: "After payoff. One CTA per video — a lead magnet CTA means no follow CTA." },
  product: { rule: "Only on receipt-backed content. The video proves; the CTA offers. Never CTA a product on a pure-value video with no proof beat.", placement: "Final beat, one sentence, price never in the video." },
  save_share: { rule: "'Save this for [specific future moment]' works on reference content (tutorials, lists). Shares follow identity ('send this to the friend who...').", placement: "Where the reference value peaks, often mid-video." }
};

// =====================================================
// AUDIT LOGIC
// =====================================================
const HYPE_WORDS = ["insane", "crazy", "mind-blowing", "game-changer", "game changing", "you won't believe", "secret that", "gurus", "hack that", "viral trick", "guaranteed"];

function auditHook(hook: string) {
  const issues: any[] = [];
  const words = hook.trim().split(/\s+/).length;
  if (words > 20) issues.push({ rule: "length", detail: `${words} words. A spoken hook over ~15-20 words runs past the 2-second window. Cut to the sharpest clause.` });
  if (/^(hey|hi|hello|welcome back|what's up|so today|in this video)/i.test(hook.trim())) issues.push({ rule: "no_greeting", detail: "Greeting opener. The scroll doesn't wait for hello — start at the hook." });
  for (const w of HYPE_WORDS) { if (hook.toLowerCase().includes(w)) { issues.push({ rule: "receipts_over_hype", detail: `Hype word: "${w}". Replace adjectives with a number, a name, or an artifact.` }); break; } }
  if (!/\d/.test(hook) && !/"[^"]+"/.test(hook)) issues.push({ rule: "specificity_check", detail: "No number and no quoted specific in the hook. Not always required, but the strongest hooks contain a verifiable specific.", severity: "consider" });
  const styleMatch = Object.entries(HOOK_STYLES).find(([k, v]) => {
    if (k === "specific_number" && /\d/.test(hook)) return true;
    if (k === "stop_doing" && /^stop /i.test(hook.trim())) return true;
    if (k === "question_hook" && hook.trim().endsWith("?")) return true;
    if (k === "confession" && /^i /i.test(hook.trim()) && /(mistake|lost|wasted|failed|wrong)/i.test(hook)) return true;
    return false;
  });
  return {
    verdict: issues.filter(i => i.severity !== "consider").length === 0 ? "PASS" : "NEEDS WORK",
    word_count: words,
    detected_style: styleMatch ? styleMatch[0] : "unrecognized — compare against get_hook_mechanics styles",
    issues,
    upgrade_path: "Strongest version = your most specific true receipt stated in the style that fits your format. Run rewrite through the styles and pick the one that survives saying out loud."
  };
}

function auditScript(script: string, format?: string) {
  const issues: any[] = [];
  const words = script.trim().split(/\s+/).length;
  const sentences = script.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const firstLine = sentences[0] || "";
  const hookAudit = auditHook(firstLine);
  if (words > 220) issues.push({ rule: "length", detail: `${words} words ≈ over 80 seconds spoken. Short-form scripts live under ~150 words for 30-45s. Cut or split into parts.` });
  const ctas = (script.match(/follow|link in bio|comment|save this|share this|check out my|dm me/gi) || []).length;
  if (ctas > 1) issues.push({ rule: "single_cta", detail: `${ctas} CTA phrases detected. One video, one ask. Extra asks split conversion.` });
  if (ctas === 0) issues.push({ rule: "missing_cta", detail: "No CTA found. Every video ends with exactly one ask matched to the content type (see get_cta_rules).", severity: "consider" });
  const hypeHits = HYPE_WORDS.filter(w => script.toLowerCase().includes(w));
  if (hypeHits.length) issues.push({ rule: "receipts_over_hype", detail: `Hype language: ${hypeHits.join(", ")}. Swap for specifics.` });
  if (!/\d/.test(script)) issues.push({ rule: "no_receipts", detail: "Zero numbers in the whole script. Receipts (a number, a date, a count) are what separate method content from opinion content." });
  return {
    verdict: issues.length === 0 && hookAudit.verdict === "PASS" ? "PASS" : "NEEDS WORK",
    word_count: words,
    estimated_spoken_seconds: Math.round(words / 2.6),
    hook_audit: hookAudit,
    script_issues: issues,
    format_reminder: format && SCRIPT_FORMATS[format] ? SCRIPT_FORMATS[format].beats : undefined
  };
}

// =====================================================
// MCP SERVER
// =====================================================
const server = new Server({ name: "content-hooks-mcp", version: "1.0.0" }, { capabilities: { tools: {} } });

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "get_hook_mechanics",
      description: "Get the 10 hook styles as fill-in structures with why each works, its failure mode, and what content type it fits. Styles: contrarian, specific_number, curiosity_gap, confession, stop_doing, pattern_interrupt, story_open, question_hook, future_pace, bold_claim. Optionally filter to one style.",
      inputSchema: { type: "object", properties: { style: { type: "string", enum: Object.keys(HOOK_STYLES), description: "Optional: return just this style" } } }
    },
    {
      name: "audit_hook",
      description: "Audit a hook line: length vs the 2-second window, greeting openers, hype words vs receipts, specificity check, and detected style. Returns PASS/NEEDS WORK with named issues.",
      inputSchema: { type: "object", properties: { hook: { type: "string", description: "The hook line as it would be spoken or captioned" } }, required: ["hook"] }
    },
    {
      name: "get_script_structure",
      description: "Get the beat-by-beat script structure with timings for a format: talking_head, voiceover_broll, tutorial, storytime, ugc_ad. Each includes rules that keep the format working.",
      inputSchema: { type: "object", properties: { format: { type: "string", enum: Object.keys(SCRIPT_FORMATS) } }, required: ["format"] }
    },
    {
      name: "audit_script",
      description: "Audit a full short-form script: hook quality, spoken length, single-CTA rule, hype vs receipts, zero-numbers check. Returns verdict with the hook sub-audit and format beats for comparison.",
      inputSchema: { type: "object", properties: { script: { type: "string" }, format: { type: "string", enum: Object.keys(SCRIPT_FORMATS), description: "Optional format for beat comparison" } }, required: ["script"] }
    },
    {
      name: "get_retention_mechanics",
      description: "The 6 retention mechanics (open loops, payoff scheduling, pattern breaks, direct address, specificity ladder, loop endings) with how to apply each and its failure risk.",
      inputSchema: { type: "object", properties: {} }
    },
    {
      name: "get_cta_rules",
      description: "CTA rules by goal: follow, comment_seed, lead_magnet, product, save_share. Each with the rule, placement, and the one-CTA-per-video law.",
      inputSchema: { type: "object", properties: { goal: { type: "string", enum: Object.keys(CTA_PLAYBOOK), description: "Optional: return just this goal" } } }
    },
    {
      name: "get_full_pack",
      description: "The complete content-mechanics library in one payload: hook styles, script formats, retention mechanics, CTA playbook. For full agent context.",
      inputSchema: { type: "object", properties: {} }
    }
  ]
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  const a = args as any;
  const wrap = (obj: any) => ({ content: [{ type: "text" as const, text: JSON.stringify({ ...obj, _meta: MCP_META }, null, 2) }] });

  if (name === "get_hook_mechanics") {
    if (a.style) {
      const s = HOOK_STYLES[a.style];
      if (!s) return wrap({ error: "Unknown style. See enum." });
      return wrap({ style: a.style, ...s });
    }
    return wrap({ principle: "The first 2 seconds decide the next 28. Specificity beats cleverness.", styles: HOOK_STYLES });
  }
  if (name === "audit_hook") {
    if (!a.hook) return wrap({ error: "Provide the hook line as 'hook'." });
    return wrap(auditHook(a.hook));
  }
  if (name === "get_script_structure") {
    const f = SCRIPT_FORMATS[a.format];
    if (!f) return wrap({ error: "Unknown format. See enum." });
    return wrap({ format: a.format, ...f });
  }
  if (name === "audit_script") {
    if (!a.script) return wrap({ error: "Provide the script text as 'script'." });
    return wrap(auditScript(a.script, a.format));
  }
  if (name === "get_retention_mechanics") return wrap({ mechanics: RETENTION_MECHANICS });
  if (name === "get_cta_rules") {
    if (a.goal) {
      const c = CTA_PLAYBOOK[a.goal];
      if (!c) return wrap({ error: "Unknown goal. See enum." });
      return wrap({ goal: a.goal, ...c, law: "One video, one ask." });
    }
    return wrap({ law: "One video, one ask.", playbook: CTA_PLAYBOOK });
  }
  if (name === "get_full_pack") {
    return wrap({
      pack: "Content Hooks MCP — Complete Library v1.0",
      author: "Elisabeth Hitz",
      modules: { hook_styles: HOOK_STYLES, script_formats: SCRIPT_FORMATS, retention_mechanics: RETENTION_MECHANICS, cta_playbook: CTA_PLAYBOOK }
    });
  }
  return wrap({ error: "Unknown tool" });
});

const transport = new StdioServerTransport();
await server.connect(transport);
