# Publish or Perish (working title)

An idle/incremental browser game that mocks modern academia. You start as a lone researcher who types words by hand. You end up running an AI lab that publishes every possible paper, and nobody reads any of them.

Tone: **savage but loving**, written by insiders. Language: **English**.

## Tech
- Plain HTML + CSS + JavaScript, no build step. Same conventions as `../test/venus` (`index.html` at root, small files in `js/`, relative paths, GitHub-Pages-ready).
- Save game in `localStorage` (autosave every 10 s, plus export/import as text).
- Look: **LaTeX/PDF paper aesthetic**. Computer-Modern-style serif, arXiv-style header, footnotes, red reviewer-pen comments, the page as the click target.

## Core loop: Words → Papers → Citations
| Resource | How you get it | What it's for |
|---|---|---|
| **Words** | Click the manuscript, plus staff produce words/sec | Auto-compile into papers |
| **Papers** | Every *N* words become one paper (N grows slowly: "reviewers want more experiments") | Earn citations over time, needed for grant renewals |
| **Citations** (= reputation) | Each published paper yields citations/sec | Currency to hire staff and buy upgrades |
| h-index (display) | Derived, mostly vanity | Shown big and proud, unlocks achievements |

## Staff / producers (words/sec, cost in citations, price ×1.15 per purchase)
Rough exponential ladder, with each tier ~5× output and ~10× cost:
1. **Unpaid Intern** ("gaining experience")
2. **Laptop** (finally one from this decade)
3. **Undergrad Research Assistant**
4. **Master's Student**
5. **PhD Student** (description gets sadder as you buy more)
6. **Postdoc** (on their 4th one-year contract)
7. **Co-PI / Assistant Professor**
8. **International Consortium** (author list of 3,000)
9. **Outsourced "Writing Service"** (a paper mill)
10. **LLM Subscription** ("As a large language model, …")
11. **Agent Swarm** (10,000 agents in a trench coat)
12. **Autonomous AI Lab** (doesn't need you anymore)

**Grant cycles:** a grant timer runs (~5 min). When it ends, a *Grant Renewal* event appears. Write a proposal (spend papers or do a short click-burst of "broader impact statements"); otherwise temporary staff (interns, students, postdocs) leave. Laptops and AI never leave. 8% success-rate jokes go here.

## Upgrades (satire targets)
- **Journals & APCs:** Open-access fees of €11,690, "Special Issue" invitations, Predatory Journal Subscription (+citations, risk of shame).
- **Metrics gaming:** Self-citation, citation cartel, salami slicing (1 result → 12 papers), honorary authorship.
- **Grants & bureaucracy:** Template proposal, "broader impact" generator, travel reimbursement form (17 signatures).
- **AI slop & paper mills:** tortured phrases ("counterfeit consciousness" = artificial intelligence), AI-written reviews of AI-written papers, hallucinated references.
- **Committees:** the **Parking-Sign Color Committee** (see events).

## Random events
- **Review request** (popup): *Accept* → production frozen ~30 s while you read a terrible manuscript, +tiny "Service" karma. *Decline* → the editor holds a grudge and your next paper gets Reviewer 2. *Let an LLM do it* → instant, but sometimes a scandal costs citations.
- **Mandatory meeting: Parking-sign color.** Production pauses for a 2-hour (≈20 s) meeting. You vote on a color; the committee then tables the decision to next semester. Recurs, and it gets longer each time.
- **Special Issue spam:** inbox floods with invitations. Clicking them gives small citations but lowers "Integrity".
- **Retraction Watch:** if you lean on AI slop/paper-mill upgrades, a paper is occasionally retracted (citations lost).

## Golden pop-ups (rare clickable windfalls)
- **Deadline Extension:** ×7 production for 77 s.
- **Viral Preprint:** burst of citations.
- **Nature Accepts!:** huge lump of citations.
- **Reviewer 2** (cursed, rare): "Please cite my 14 papers." Production halved for a while.

## Prestige: Move to Industry
After a big citation milestone you can "quit academia for a 5× salary at Big Tech". Everything resets, and you gain **Industry Connections**, a permanent +% multiplier. Each new career starts with a joke title ("Adjunct Professor of Practice", "Visiting Researcher, unpaid").

## Achievements (incl. topical 2026 jokes)
- First paper, h-index 10/50/100, "Reviewer 2 survivor", "Attended 10 parking-sign meetings".
- **"Proved 67.2% of the Riemann Hypothesis"**: a nod to the real 2026 AI result that raised the share of zeros known to be on the line, without proving it.
- **"10,000 agents blew up a fluid"**: Navier–Stokes finite-time blow-up (2026 AI claim).
- **"Quasi-solved"**: the quasi-Riemann hypothesis.
- **"Your paper was cited by a paper that doesn't exist."**

## Ending (endless with a satirical finale)
At a huge milestone the Autonomous AI Lab publishes *every possible paper*. A **"The End of Science"** screen appears: all human staff are reassigned to reviewing AI papers that nobody reads. Then you can keep playing forever.

## Implementation notes (v1, 2026-11-30)
**Run:** open `index.html` with Live Server, or `python3 -m http.server` in this folder → http://localhost:8000

| File | Does |
|---|---|
| `js/format.js` | Number/time formatting, random helpers |
| `js/data.js` | Staff, upgrades, achievements, windfalls (all balance numbers live here) |
| `js/text.js` | Jokes: paper titles (hand-written + AI-era + generator), abstracts, news ticker, venues |
| `js/state.js` | Game state, formulas, tick, buying, prestige, save/load (no DOM) |
| `js/professor.js` | Faculty ID bar: hand-drawn SVG professor whose brain expands (6 academic ranks), then Industry Guru ranks after Move to Industry |
| `js/ui.js` | Rendering, toasts, floating text, modal queue, tabs |
| `js/events.js` | Review/meeting/spam/retraction events, windfalls, grant proposal, dialogs |
| `js/main.js` | Wires hooks, game loop, autosave, offline progress |

Design decisions made while implementing:
- Words per paper stays fixed at 250 (growing it would fight the exponential feel). 1 paper = 12.5 citations before upgrades, paid once on publish (no quadratic "citations forever").
- Spendable citations are separate from lifetime citations (h-index, prestige).
- Expired grant = students/postdocs at 50% output (not deleted). Interns are unpaid and don't care.
- Freezes (review 15 s, meetings 10 s growing to a 40 s cap) never stack; clicks still work at 25%. **Buff timers pause during freezes.** Events every 60–140 s.
- Windfalls every 3–6 min (Cookie Clicker: 5–15 min). Weights: Deadline ×7/77 s 45, Viral 30, Caffeine (clicks ×77) 8, Nature 7, Reviewer 2 3.
- Click % bonuses use *boosted* production → Deadline + Caffeine combo stacks.
- Staff payback time rises tier by tier (Intern ~100 s, Laptop ~120 s, Undergrad ~140 s …), so every new tier is a step up and the first hire isn't a trap.
- Prestige: Industry Connections = ∛(lifetime citations / 1e12), +5% production each, forever. Each new Connection also gives 1 **Stock Option** to spend on **Industry Perks** (Perks tab, `PP.PERKS` in data.js).
- Offline progress only with the *Remote Work Policy* perk (50%, max 1 h); *Async-First Culture* makes it 100%.
- Ending: AI Lab owned + 1e15 citations in one career.
- Target pacing: AI Lab in ~20 min. Balance sim (greedy player clicking 3×/s, windfalls clicked, 6 runs): Undergrad ~2 min, PhD ~6 min, Postdoc ~7.5 min, LLM ~11 min, first Industry Connection ~12 min, AI Lab ~17.4 min (15.5–21.3), ending ~22 min.
- Debug in the browser console: `PP.cheat(1e9)` adds citations.

## Team
- Solo (for now).
