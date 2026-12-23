# Concept Check

**Find the weak spot in an idea before you pitch it.**

**[Try the live demo](https://concept-check-public.vercel.app)** (made-up data, no keys, no spend)

## The problem

You have three ideas and one slot. The team argues, the loudest person wins, and you find out if it was the right call after the money is spent. When the client asks why you picked that one, the honest answer is "we liked it."

## A better way

You walk into the pitch knowing what could go wrong with each idea and how to fix it. You can point to companies that tried something similar. And you can show which idea your audience picked, and what they said about it.

## How Concept Check gets you there

1. **Claude reviews each concept against your brief.** What a stranger would understand, the biggest risk, one fix, and similar real examples with links. It gives no scores and picks no winner, because nobody has been asked yet.
2. **You get a concept test, written for you.** People see each idea as a picture, rate it, compare them, and say why.
3. **Ask your audience.** AI personas take the test first, as a dry run. Then you get a quote to ask real people. You approve it before anything is spent on them.

## Example output

**Claude's review, from a real run.** On December 22, 2026 we ran the first step on three pop-up ideas for Crunchwell, a made-up snack brand. Part of what came back for "Crunch Arcade", three retro mini games where every play wins a prize code:

| | |
| --- | --- |
| **Biggest risk** | "People could play for the game and never taste or buy Crunchwell, because no tasting is mentioned." |
| **Fix before testing** | "Say exactly what every play wins, such as a sample bag or money off a full-size bag. Also explain how three games run on 2 cabinets." |
| **Similar example** | Shoppers Drug Mart's retro arcade pop-up in 2024, which gave out [more than 24,000 full-size products as prizes](https://www.citizenrelations.com/en/case-study/top-picks-arcade/). It's the agency's own case study and gives no sales figure, which Claude pointed out. |
| **Ask people** | "On a typical trip to a big-box store, how much time, if any, would you spend on an activity run by a snack brand?" |

**The scorecard, with made-up answers.** This is the demo. No real shoppers were asked.

![Demo scorecard for three made-up concepts, showing the winner and how people feel about each](docs/screenshot.png)

## Next steps

### What works now, and what needs a key

| | What you get | What you need |
| --- | --- | --- |
| **Now** | A demo with a made-up snack brand, start to finish | Nothing |
| **Paste one key** | Claude's review of each concept, and a survey ready to run. No scores and no winner, because nobody has been asked yet | A [Claude API key](https://platform.claude.com) |
| **Ask people** | How people feel about each concept, which one wins, and why | A [Flashpoint](https://docs.flashpoint.ai) wallet with a little USDC, and `FLASHPOINT_MODE=live`. Real shoppers cost extra, at a price you approve first |

Copy `.env.example` to `.env.local`, paste your key after `ANTHROPIC_API_KEY=`, run `npm run dev` and click **Check my concepts**. A pasted key works on your own computer. On a public URL like Vercel you turn it on yourself, because anyone with the link could use it.

### Run it on your computer

You need Node.js 20 or newer.

```bash
git clone https://github.com/flashpoint-ai/concept-check.git
cd concept-check
npm install
npm run dev
```

Open http://localhost:3000 and click **Run the whole demo**.

To check the whole flow from the command line (demo mode, no spend):

```bash
npm test
```

No `.env.local` is needed for demo mode. Copy `.env.example` to `.env.local` when you want to add a key.

### Ask real people

Each Flashpoint call is paid in USDC, at the [public prices](https://flashpoint.ai/llms.txt). Real people cost extra, at a price you approve first.

<!-- tagline:start (edit docs/tagline.md in flashpoint-ai/mcp-examples) -->
**[Flashpoint MCP](https://docs.flashpoint.ai):** Survey real people from any AI agent, and pay per call in USDC.

```bash
claude mcp add --transport http flashpoint https://api.flashpoint.ai/mcp
```
<!-- tagline:end -->

### Deploy in one click

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fflashpoint-ai%2Fconcept-check&project-name=concept-check&repository-name=concept-check)

1. Click **Deploy with Vercel**.
2. Pick a name and click **Deploy**. You don't need to set any variables.
3. Open your new URL and click **Run the whole demo**.

That's it. The app runs in demo mode until you choose to go live.

---

## What it does

| Question | What you get |
| --- | --- |
| What does each market want? | Who lives there, the music and vibe they'd stop for, what draws them in, and how they feel about in-store brand events, city by city. |
| How do people feel about each concept? | Positive, neutral and negative sentiment from people's own words, plus the feeling words they pick. This leads the scorecard. |
| Which concept wins? | Each concept is shown as a picture, rated (appeal, would stop by, would buy, new and different), then compared head to head. |
| Who does it work for? | The winner by segment, for example shoppers with kids vs. quick-trip shoppers. |
| Why? | Open-ended answers grouped into positive and negative themes, each with a quote. |
| How do we make it stronger? | Concrete fixes for the winner, often borrowed from the runner-up. |
| What do we say in the pitch? | One pitch line, a 4-slide deck and the scorecard as JSON. |

Synthetic results are a fast early read for choosing and fixing concepts. Confirm with real people before you quote numbers to a client. The app labels every result with its source.

## How each step works

The first step uses Claude. Each later one is a call (or a few) to a Flashpoint MCP tool. The prompts live in `lib/review.ts` and `lib/study.ts`, so you can read exactly what is asked.

| # | Step | Tool | What happens | Sends or charges anything? |
| --- | --- | --- | --- | --- |
| 1 | Review the concepts | Claude with web search | What's clear, the biggest risk, a fix, similar real examples and a question to ask, for each concept | No survey. Billed to your Claude account |
| 2 | Read the local taste | `demographics` + `panel` | Demographics per market, then a short synthetic pulse on music, vibe, draws and sentiment | No real people |
| 3 | Design the concept test | `tool_survey` | Drafts a test with picture questions (image carousel, image comparison) and a "why" question | Draft only |
| 4 | Early read | `panel` | 20 to 200 synthetic shoppers matched to your audience take the test in minutes | No real people |
| 5 | Score the concepts | `tool_survey` | Sentiment, winner, scores, segments, themes with quotes, fixes, pitch line, JSON | Read only |
| 6 | Confirm with real shoppers | `tool_survey` | A quote for real people in your markets | Quote only |
| 7 | Ad test (optional) | `chat` | A plan for a small Meta ad test of the top 2 concepts | Plan only |
| 8 | Pitch slides (optional) | `presentation` | A 4-slide editable PowerPoint from the scorecard | No |

In live mode each call is paid per use in USDC. Check current prices in the [Flashpoint docs](https://docs.flashpoint.ai) or [llms.txt](https://flashpoint.ai/llms.txt). The defaults in `lib/flashpoint.ts` are only used to enforce your spend caps.

## Environment variables

All of them are optional. With none set, the app runs in demo mode.

| Variable | Default | What it does |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | empty | Your Claude key. Pasting it is enough on your own computer. |
| `CLAUDE_MODE` | empty | Leave it empty on your computer. `live` turns Claude on for a Vercel deployment. `mock` keeps the demo even with a key. |
| `MAX_WEB_SEARCHES` | `8` | Cap on web searches, and on page reads, for each run. |
| `CLAUDE_MODEL`, `CLAUDE_EFFORT` | `claude-opus-5-6`, `medium` | The model, and how hard it works. |
| `FLASHPOINT_MODE` | `mock` | `mock` = made-up data, no network, no spend. `live` = real calls to the Flashpoint MCP. |
| `WALLET_PRIVATE_KEY` | empty | Live mode only. A wallet holding a small test balance of USDC on Base. Set it as a secret in Vercel or in `.env.local`. Never commit it. |
| `MAX_USDC_PER_CALL` | `1` | Live mode spend cap per tool call. |
| `MAX_USDC_PER_SESSION` | `5` | Live mode spend cap per server session. |
| `CONCEPT_IMAGE_BASE_URL` | empty | Public URL where your concept pictures are hosted, usually your Vercel URL. Picture questions need a reachable image for every option. |
| `FEED_TOKEN` | empty | Live mode only. Bearer token that protects `GET /api/feed`. |
| `FEED_SURVEY_ID` | empty | Live mode only. The survey the feed reads. |
| `FEED_CONVERSATION_ID` | empty | Live mode only. The conversation the feed reads. |
| `FLASHPOINT_MCP_URL` | `https://api.flashpoint.ai/mcp` | Override the MCP endpoint. |
| `FLASHPOINT_API_BASE` | `https://api.flashpoint.ai` | Override the API base used for wallet sign-in. |
| `NEXT_PUBLIC_THEME` | empty | Optional custom look. See [Make it yours](#make-it-yours). |
| `NEXT_PUBLIC_THEME_LOGO` | empty | Set to `1` to show `logo.svg` from your theme folder. |

## Go live safely

1. Create a fresh wallet just for this app and put a small amount of USDC on Base in it.
2. In Vercel, open **Settings > Environment Variables** and add:
   - `FLASHPOINT_MODE` = `live`
   - `WALLET_PRIVATE_KEY` = your test wallet's key (mark it sensitive)
   - `MAX_USDC_PER_CALL` and `MAX_USDC_PER_SESSION` = limits you're comfortable with
   - `CONCEPT_IMAGE_BASE_URL` = your deployment URL
3. Redeploy.

The app signs in with the wallet and pays per call with [x402](https://docs.flashpoint.ai/authentication). It stops when a cap is reached. It never confirms a quote, launches ads or recruits real people for you: those need your go-ahead inside Flashpoint.

**Protect a live deployment.** Anyone who can open the URL can spend from the wallet up to your caps. Turn on Vercel's Deployment Protection, or keep live mode on your own computer.

## Make it yours

- **Your concepts:** edit `data/concepts.ts` and replace the pictures in `public/concepts/`. PNG or JPG is the safest format for survey picture questions.
- **Your brief and markets:** change them in the app, or set new defaults in `data/concepts.ts` and `lib/study.ts` (`DEFAULT_CITIES`).
- **A whole new use case:** add a scenario (brief, concepts, wording, live-mode questions and demo answers; shape in `lib/scenario.ts`) and list it in `lib/scenarios.ts`. Open it with `?scenario=<id>`.
- **Your look:** set `NEXT_PUBLIC_THEME=<name>` and add `public/themes/<name>/theme.css` (and optionally `logo.svg` with `NEXT_PUBLIC_THEME_LOGO=1`). The `public/themes/` folder is git-ignored, so a client's brand never lands in your repo. CSS variables to override are at the top of `app/globals.css`.

## The JSON feed

| Endpoint | Returns |
| --- | --- |
| `GET /api/feed` | The latest concept scorecard as chart-ready JSON. Shape: `lib/scorecard.ts`. |
| `GET /api/feed?kind=local` | The local taste read per market (demo mode). Shape: `lib/local.ts`. |
| `POST /api/study/<step>` | Runs one step (`review`, `local`, `design`, `synthetic`, `results`, `real`, `ads`, `deck`). |

In live mode, call the feed with `Authorization: Bearer <FEED_TOKEN>`. Each call is a paid `tool_survey` read.

## Project layout

```
app/
  page.tsx            the one-page UI
  api/study/[step]/   runs one step of the flow
  api/feed/           scorecard and local taste as JSON
lib/
  flashpoint.ts       MCP client: mock mode, or live with wallet sign-in + x402 and spend caps
  study.ts            the prompt for each step
  claude.ts           Claude with web search: demo mode, or live with your key
  review.ts           the concept review: prompt, JSON shape and parser
  mock.ts             demo answers for the default example (made-up data)
  scenario.ts         what a scenario holds
  scenarios.ts        the list of scenarios the app can switch between
  scorecard.ts        scorecard JSON shape and parser
  local.ts            local taste JSON shape and parser
data/concepts.ts      sample brief and concepts
public/concepts/      sample concept pictures
scripts/self-test.ts  runs the full flow in demo mode for every scenario (npm test)
```

## Known gaps

- The exact argument names for `demographics` (`location`) and `panel` (`action: "synth_create_and_run"`, `name`, `num_respondents`, `research_objective`, `survey_id`; the action was called `create_and_run` before Dec 2026) come from the docs, not a live run yet. Check the MCP's `tools/list` before your first live run.
- It's not yet confirmed whether `tool_survey` accepts outside image URLs as `media_url`, or only images uploaded in the Flashpoint builder. If not, attach the pictures in the builder before fielding.

Issues and pull requests are welcome.

## License

[MIT](LICENSE)

## More examples

This app is one of the [Flashpoint MCP examples](https://github.com/flashpoint-ai/mcp-examples). See that repo for the full list and the guide to using the Flashpoint MCP.
