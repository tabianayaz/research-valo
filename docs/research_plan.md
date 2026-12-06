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
| 1. Score + game design | 12/9 – 12/16 | Score definition agreed; three mini-games specified | Professor agrees on scenes, weights, V and dropping F |
| 2. Build the mini-games | 12/16 – 1/6 | Three Unity scenes with logging and the crosshair renderer | Each game logs e / r / h + survival in the same format as the prototype |
| 3. Manipulation check + pilot | 1/6 – 1/13 | Bad vs good crosshair gives a clear difference; 2–3 pilot participants | Scenes adjusted until the difference is clear; session length known |
| 4. Main experiment | 1/13 – 2/10 | Collect data | 12 participants minimum (18 if possible; multiples of 6 keep the orders balanced) |
| 5. Analysis | 2/10 – 3/3 | Answer the research questions | Results tables and figures for Q1–Q3 below |
| 6. Thesis | 3/10 – 4/end | Write and submit | Full draft by mid-April, revisions from professor, submit |

**Progress 2026-12-06:** first versions of all three games are built and tested (`unity ver/Assets/Research/`): exact crosshair, logging in the prototype's format (checked against the prototype's own measure functions). Remaining for phase 2: professor's feedback on the scenes, tuning (colours, sizes, timings), handing session settings from the prototype to Unity, and importing Unity sessions into the prototype for analysis.

Winter break (around 12/24 – 1/5): no meeting assumed; use it for recruitment and buffer.

## Research questions (what the analysis must answer)

- **Q1 Practice effect:** does performance change between Baseline and the post-test Standard? (same crosshair → change = practice)
- **Q2 Score usefulness:** is the 改善量 (standard − candidate, per task measure) of the Recommended candidate larger than of the Random candidate? (Wilcoxon signed-rank per task, with effect size)
- **Q3 Score validity:** does the recommendation score relate to the measured 改善量? (Spearman correlation, using both candidates' scores)

## Week by week

| Wednesday | Report | Work before it |
|---|---|---|
| 12/9 | Figures for crosshair parts and V/P/O, F explained, continuous weights + trial calculation, BL = (e, r, h), 3 mini-game proposal (deck v3) | — |
| 12/16 | Agreed score definition; mini-game specs; first Unity scene | Implement continuous weights + new V in the prototype; spec each game (layout, colours, enemy timing, logging) |
| 12/23 | Two scenes playable | Build B and C; crosshair renderer in Unity matches the prototype |
| 1/6 | All three scenes + logging; manipulation check plan | Finish A; export logs in the prototype's format |
| 1/13 | Manipulation check + pilot results | Run bad-vs-good crosshair check and 2–3 pilot participants; adjust scenes |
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
