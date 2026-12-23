// Runs the whole flow in mock mode and checks the scorecard. No network, no spend.
//   npm test
process.env.FLASHPOINT_MODE = "mock";
process.env.CLAUDE_MODE = "mock";
process.env.MOCK_DELAY_MS = "0";

import { runStep, STUDY_STEPS, buildBrief, type StudyInput } from "../lib/study";
import { getClaudeMode } from "../lib/claude";
import { readReviews } from "../lib/review";
import { SAMPLE_BRIEF, SAMPLE_CONCEPTS } from "../data/concepts";
import { SCENARIOS, DEFAULT_SCENARIO } from "../lib/scenarios";
import { checkPanelArgs } from "../lib/mock";

let failures = 0;
const check = (ok: boolean, msg: string) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${msg}`);
  if (!ok) failures++;
};

const input: StudyInput = { ...SAMPLE_BRIEF, concepts: SAMPLE_CONCEPTS, syntheticSize: 150 };

for (const step of STUDY_STEPS) {
  const r = await runStep(step, input);
  check(r.mode === "mock" && r.costUsdc === 0, `${step}: mock, no spend (${r.tool})`);
  input.conversationId = r.conversationId;
  input.surveyId = r.surveyId;
  if (r.scorecard) input.scorecard = r.scorecard;
  if (r.review) input.review = r.review;
  if (r.localTaste) input.localTaste = r.localTaste;
}

const l = input.localTaste;
check(l?.cities.length === 4, "local taste covers all 4 markets");
check(!!l && l.cities.every((c) => c.music.length > 0 && c.sentiment.positive + c.sentiment.neutral + c.sentiment.negative === 100), "each market has music and sentiment that adds to 100");
check(/Houston: music/.test(buildBrief("design", input)), "concept test brief uses the local taste");

const s = input.scorecard;
check(!!s && s.results[0].concepts.every((c) => !!c.sentiment), "every concept has sentiment");
check(!!s, "results step returned a scorecard");
check(s?.results[0].concepts.length === 3, "scorecard has 3 concepts");
check(!!s && s.results[0].concepts.some((c) => c.id === s.winner.id), "winner is one of the concepts");
check((s?.themes.length ?? 0) > 0 && (s?.segments.length ?? 0) > 0, "themes and segments present");
check(/QUOTE ONLY/.test(buildBrief("real", input)) && /Do NOT confirm/.test(buildBrief("real", input)), "real-shopper step is quote only");
check(/Do NOT launch/.test(buildBrief("ads", input)), "ad step never launches");
check(/DRAFT/.test(buildBrief("design", input)), "design step stays a draft");
check(/Concept A \(Build-Your-Own Crunch Bar\) and Concept B/.test(buildBrief("ads", input)), "ad test uses the top 2 concepts");

let threw = false;
try {
  await runStep("design", { ...input, concepts: SAMPLE_CONCEPTS.slice(0, 1) });
} catch {
  threw = true;
}
check(threw, "needs at least 2 concepts");

// Every scenario runs the whole flow in demo mode too.
for (const sc of SCENARIOS.filter((x) => x.id !== DEFAULT_SCENARIO.id)) {
  const si: StudyInput = { scenario: sc.id, ...sc.brief, cities: sc.cities, concepts: sc.concepts };
  for (const step of STUDY_STEPS) {
    const r = await runStep(step, si);
    if (r.costUsdc !== 0) check(false, `${sc.id} ${step}: no spend`);
    si.conversationId = r.conversationId;
    si.surveyId = r.surveyId;
    if (r.scorecard) si.scorecard = r.scorecard;
    if (r.localTaste) si.localTaste = r.localTaste;
  }
  const lt = si.localTaste;
  const cities = sc.cities.split(",").map((c) => c.trim());
  check(!!lt && lt.cities.map((c) => c.city).join() === cities.join(), `${sc.id}: local read covers its ${cities.length} cities`);
  check(!!lt && lt.cities.every((c) => c.sentiment.positive + c.sentiment.neutral + c.sentiment.negative === 100), `${sc.id}: city sentiment adds to 100`);
  const card = si.scorecard;
  check(!!card && card.results[0].concepts.every((c) => !c.sentiment || c.sentiment.positive + c.sentiment.neutral + c.sentiment.negative === 100), `${sc.id}: concept sentiment adds to 100`);
  check(!!card && card.results[0].concepts.map((c) => c.id).join() === sc.concepts.map((c) => c.id).join(), `${sc.id}: scorecard matches its concepts`);
  check(!!card && card.themes.every((t) => sc.concepts.some((c) => c.id === t.conceptId)), `${sc.id}: themes point at real concepts`);
  check(buildBrief("design", si).includes(sc.words.concepts) && !/pop-up/i.test(buildBrief("local", si)), `${sc.id}: briefs use its own words`);
  check(/Do NOT launch/.test(buildBrief("ads", si)) && /Do NOT confirm/.test(buildBrief("real", si)), `${sc.id}: still plan and quote only`);
}


// Panel actions were renamed (create_and_run -> synth_create_and_run, Dec 2026).
let oldNameRejected = false;
try { checkPanelArgs({ action: "create_and_run", name: "x", num_respondents: 10, research_objective: "x" }); } catch { oldNameRejected = true; }
check(oldNameRejected, "panel rejects the old create_and_run action name");
let newNameOk = true;
try { checkPanelArgs({ action: "synth_create_and_run", name: "x", num_respondents: 10, research_objective: "x", survey_id: "s" }); } catch { newNameOk = false; }
check(newNameOk, "panel accepts synth_create_and_run");

// A pasted key turns Claude on locally, but not on a public Vercel URL.
const saved = { ...process.env };
const mode = (e: Record<string, string>) => {
  for (const k of ["CLAUDE_MODE", "ANTHROPIC_API_KEY", "VERCEL"]) delete process.env[k];
  Object.assign(process.env, e);
  return getClaudeMode();
};
check(mode({}) === "mock", "no key: demo");
check(mode({ ANTHROPIC_API_KEY: "k" }) === "live", "a pasted key is enough on your computer");
check(mode({ ANTHROPIC_API_KEY: "k", VERCEL: "1" }) === "mock", "on Vercel a key alone stays in demo");
check(mode({ ANTHROPIC_API_KEY: "k", VERCEL: "1", CLAUDE_MODE: "live" }) === "live", "on Vercel CLAUDE_MODE=live opts in");
check(mode({ ANTHROPIC_API_KEY: "k", CLAUDE_MODE: "mock" }) === "mock", "CLAUDE_MODE=mock keeps the demo");

// With Claude on and no Flashpoint wallet, every survey step hands back the prompt, never demo shoppers.
mode({ ANTHROPIC_API_KEY: "k" });
for (const step of STUDY_STEPS.filter((x) => x !== "review")) {
  const h = await runStep(step, { ...input });
  check(!!h.handoff && !h.scorecard && h.handoff.includes(SAMPLE_CONCEPTS[0].name), `${step}: survey prompt instead of made-up shoppers`);
}
const feed = await runStep("results", { ...input, demo: true });
check(!!feed.scorecard, "the demo feed still works with a Claude key");
Object.assign(process.env, saved);
for (const k of ["CLAUDE_MODE", "ANTHROPIC_API_KEY", "VERCEL"]) if (!(k in saved)) delete process.env[k];

// Reading Claude's review.
const row = (id: string, similar: unknown[] = []) => ({ id, readsAs: "r", strength: "s", risk: "k", fix: "f", belief: "b", question: "q", similar });
const reply = (concepts: unknown[]) => "```json\n" + JSON.stringify({ concepts, overlap: "o" }) + "\n```";
const all = SAMPLE_CONCEPTS.map((c) => row(c.id));
const rv = readReviews(
  reply([row("A", [{ what: "x", lesson: "y", url: "https://a.test/one" }, { what: "x", lesson: "y", url: "https://a.test/never-opened" }, { what: "z", lesson: "", url: "javascript:alert(1)" }]), ...all.slice(1)]),
  SAMPLE_CONCEPTS,
  ["https://www.a.test/one/"],
  "web",
);
check(rv?.concepts.length === SAMPLE_CONCEPTS.length && rv.concepts[0].similar.length === 2, "reads every concept and drops links that aren't web pages");
check(rv?.concepts[0].similar.map((x) => x.linkSeen).join() === "true,false", "flags a link the web tools never returned");
check(readReviews(reply(all.slice(1)), SAMPLE_CONCEPTS, [], "web") === undefined && readReviews("sorry", SAMPLE_CONCEPTS, [], "web") === undefined, "a missing concept or no JSON is an error, not a partial review");
check(buildBrief("design", { ...input, review: rv }).includes("Suggested question: q"), "the review's questions go into the survey");

console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
process.exit(failures ? 1 : 0);
