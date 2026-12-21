# Research plan to April 2027

Weekly cycle: report every **Wednesday** → professor comments → comments go into
[professor_feedback_log.md](professor_feedback_log.md) → act on them → next report.
Assumed deadline: **end of April 2027** (exact date still to confirm).

**Terms** (fixed after the 12/9 comment): name the measure itself — クリック誤差比 (Flick),
ターゲット上の時間割合 (Tracking), 命中率 (Switching). **改善量** = standard − candidate for that
measure, signed so a positive number means better. Do not use 適性 or 成績.

## Overall shape (one main experiment)

The earlier plan had two experiments (validate the score, then improve it, then a
second evaluation). With recruitment twice inside Jan–Mar that is too tight. This plan
runs **one main experiment** and treats "improving the score" as an analysis of the
same data (which score parts predict the 改善量?) plus future work.

**Changed 2026-12-06 (professor's email):** the three measurement tasks must be FPS-like
mini-games in which crosshair settings plausibly change results (L-shaped corner with
floor and walls of nearly the same colour, T-junction with small far targets, strafing enemy
among pillars), with survival in an engagement as a measure. They are built in Unity
(`unity ver/`). The Python prototype stays the reference for the score, the data format and
the analysis. This adds about three weeks of building before the pilot.

| Phase | Weeks (Wed) | Goal | Done when |
|---|---|---|---|
| 1. Score + game design | 12/9 – 1/6 | Score definition agreed; three mini-games specified; experiment design drafted | Agreed 12/16: drop F + draw exactly, linear weights, pixel O. Open (12/23 proposals): drop P, A ↔ V / B ↔ O / C check scene, 2 × 2 check, fire-back time from beginner match videos. Real-game check titles fixed by the professor: VALORANT, CS2, Overwatch 2. Full experiment design on 1/6 |
| 2. Build the mini-games | 12/16 – 1/6 | Three Unity scenes with logging and the crosshair renderer | Each game logs e / r / h + survival in the same format as the prototype |
| 3. Manipulation check + pilot | 1/6 – 1/20 | Bad vs good crosshair gives a clear difference; 2–3 pilot participants | Scenes adjusted until the difference is clear; session length known |
| 4. Main experiment | 1/20 – 2/10 (3 weeks; was 4) | Collect data | 12 participants minimum (18 if possible; multiples of 6 keep the orders balanced) |
| 5. Analysis | 2/10 – 3/3 | Answer the research questions | Results tables and figures for Q1–Q3 below |
| 6. Thesis | 3/10 – 4/end | Write and submit | Full draft by mid-April, revisions from professor, submit |

**Progress 2026-12-06:** first versions of all three games are built and tested (`unity ver/Assets/Research/`): exact crosshair, logging in the prototype's format (checked against the prototype's own measure functions). Remaining for phase 2: professor's feedback on the scenes, tuning (colours, sizes, timings), handing session settings from the prototype to Unity, and importing Unity sessions into the prototype for analysis.

**12/9 comments → proposals in the 12/16 report** (waiting for the professor's agreement before implementing):
new V/P/O computed from the crosshair's pixels on the games' wall colour (V = size × contrast,
O = share of the target covered, P = centre distance incl. a centre dot); exclude candidates that cover
> 50 % of game B's head; F dropped and every candidate drawn exactly from its share code (both renderers
already draw dots and outer lines); weights from the game that stresses each part (wV = min(e_A, 1),
wO = 1 − h_B, wP = 1 − r_C), linear in the main analysis, x² and 1 − (1 − x)² as an extra analysis;
fire-back times fixed, chosen in the pilot so that survival with the standard crosshair ≈ 50 %;
validation mainly in the mini-games. Trial numbers: `scripts/score_revision_trial.py`.

Winter break (around 12/24 – 1/5): no meeting assumed; use it for recruitment and buffer.

## Research questions (what the analysis must answer)

- **Q1 Practice effect:** does performance change between Baseline and the post-test Standard? (same crosshair → change = practice)
- **Q2 Score usefulness:** is the 改善量 (standard − candidate, per task measure) of the Recommended candidate larger than of the Random candidate? (Wilcoxon signed-rank per task, with effect size)
- **Q3 Score validity:** does the recommendation score relate to the measured 改善量? (Spearman correlation, using both candidates' scores)

## Week by week

| Wednesday | Report | Work before it |
|---|---|---|
| 12/9 | Figures for crosshair parts and V/P/O, F explained, continuous weights + trial calculation, BL = (e, r, h), 3 mini-game proposal (deck v3) | — |
| 12/16 | Answers to the 12/9 comments: V/P/O formulas, share code, new V/P/O + trial, game ↔ measure ↔ weight table, why these scenes, fire-back time, validation plan (deck `progress_report_2026-12-16.pptx`) | Done: trial calculation, figures, play-test numbers |
| 12/23 | Answers to the 12/16 comments: old formulas, code length, O formula, V/O instead of V/P/O, scenes split by "see the crosshair" / "see the enemy", 2 × 2 check, recorded values, fire-back plan, 3 titles (deck `progress_report_2026-12-23.pptx`) | Done: `scripts/score_two_terms_trial.py`, figures |
| 1/6 | Experiment design draft; exact shapes done | Winter break: ~~draw candidates exactly from the share code~~ (done 12/21); game C fires and logs h/e, pre-movement rule fixed; B's wall mid-grey (if agreed); measure ~50 beginner engagements from match videos; write the experiment design (participants, conditions, order, trials, measures, analysis) |
| 1/13 | Manipulation check (2 × 2) + pilot results | Run the 2 × 2 check and 2–3 pilot participants; adjust scenes; settings hand-over Python → Unity; import Unity sessions into the prototype |
| 1/20 – 2/3 | Progress: N done, data checks | Main experiment; check each session's data the same day |
| 2/10 | Data collection finished + Q1 results | Freeze the dataset (commit + backup); practice-effect analysis |
| 2/17 | Q2 results | Recommended vs Random |
| 2/24 | Q3 results + score analysis | Score vs 改善量; which score parts mattered |
| 3/3 | Full results, figures | Figures for the thesis; limitations list |
| 3/10 | Thesis outline | Chapter structure agreed with professor |
| 3/17 – 4/7 | Chapters (2 per week) | Write: intro + related work, method + system, results, discussion |
| 4/14 | Full draft | Professor review |
| 4/21 – 4/28 | Revisions, submit | — |

## Rules for keeping it on schedule

- **No changes to the experiment after 1/13** except bug fixes. A change mid-experiment splits the data.
- **Do not peek at Q2 results while collecting** to decide whether to keep going.
- **Unity version:** now required (professor's email, 12/6) for the three mini-games. Build only what the
  measurement needs: scenes, crosshair renderer, logging. No menus or polish until the experiment is done.
- If the games are late, cut the number of participants, not the manipulation check.
- If recruitment is slow by 2/3, stop at 12 and say so in the limitations.

## Open items

- Exact submission date and format (Japanese? Word or LaTeX? page count?)
- Ethics / consent requirements at the university for collecting play data
- Where participants come from (classmates, club, online?)
