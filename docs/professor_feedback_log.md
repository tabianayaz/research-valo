# Professor feedback log

One section per Wednesday meeting, newest first. For each comment: what he said
(original wording, usually Japanese), what it means, what we did, and where.
Status: **open** / **answered** (in a report) / **done** (change made).

---

## 12/16 deck comments (Google Slides, 12/12–12/16; report: `docs/slides/progress_report_2026-12-23.pptx`)

Comments on `progress_report_2026-12-16.pptx`, summarised by the user (`Downloads/Crosshair_progress_report_summary.md`).
Red replies to the 6 questions on p.14. No comment on p.1, 2, 13. Numbers: `scripts/score_two_terms_trial.py`.

| # | Comment | Meaning | Response | Status |
|---|---|---|---|---|
| 1 | p.3: no figure, can't relate looks to values; why "7 − 1" not 6; why clip instead of defining V on 0–1; logic of P and O (bounding rectangle?) | Old formulas unclear | 7 = WCAG's highest level (7:1); CR runs 1–21, so 1 → 0 and ≥ 7 → 1 (written 7 − 1 to show the origin). Old P/O were length ratios (centre → inner edge ÷ 12, centre → outer edge ÷ 30), not areas. All replaced: new V is 0–1 by construction (no clipping), new O is an area. Figures are on the new-formula slides | answered in 12/23 p.3 |
| 2 | p.4: still unclear why the same shape has codes of different length | Explain defaults | Real example: #4's code (164 characters, every key written, white written as custom colour FFFFFF) and a 32-character code draw the identical crosshair (checked with the parser) | answered in 12/23 p.4 |
| 3 | p.5: nice summary; unit of thickness/size/length — pixels? | Unit | In this study 1 = 1 pixel on a 1920×1080 screen | answered in 12/23 p.4 |
| 4 | p.6: so the conclusion is to draw the centre dot? | Confirm | Yes, and the outer lines; all 15 drawn exactly from the code (Q2 approved) | done 12/21 (see #14) |
| 5 | p.7: latest version separate from p.3? V reasonable; O's "circle" unclear but idea OK; P unnecessary when there is a centre dot; are the ~9 share-code elements aggregated into V/O/P, and why these three? | Justify aggregation; question P | Table: which element changes V and O. Why aggregate: 15 candidates × ~9 elements cannot be estimated from 12–18 participants, so elements are summarised into what they do while aiming: "can I see my crosshair" (V) and "can I see the enemy" (O). **Proposal: drop P** (the dot's effect is already in V and O; ranking barely changes: equal weights with P 18, 8, 20; without 18, 8, 5) | answered in 12/23 p.6–7 (proposal) |
| 6 | p.8: exact O formula; fully pixel-based (crosshair area / blue circle)? Opacity must count, else #11 would be 0 not 0.29 | Formula detail | Yes, pixels, opacity-weighted: O = 1 − Σ(opacity of crosshair pixels inside the target circle) ÷ (pixels in the circle). #11 on B's head: 112 pixels all covered at opacity 0.6 → 67.2 ÷ 112 = 0.60 → O = 0.40 | answered in 12/23 p.5 |
| 7 | p.9: list the recorded values (click error ratio is computed; click count is recorded) | Raw vs derived | Table of recorded values (per frame, per event, per trial) and computed values (e, h, r, survival) | answered in 12/23 p.10 |
| 8 | p.9: hit rate matters in A and C too; low click error is better outside A too | Don't restrict measures per game | Agreed: every game records and reports e, h and survival (C also r; C made to require firing so it has h and e). No "main value" | answered in 12/23 p.10 (C firing: to implement) |
| 9 | p.9: reason for one "main value" per game unclear | Same | Dropped. The weights use the same measure in each game (miss rate 1 − h) | answered in 12/23 p.8 |
| 10 | p.10 / Q4: linear is fine; but the experiment design itself is still to come | Linear agreed; full design needed | Linear kept. Full experiment design draft over the winter break, for 1/6 | decided; design open |
| 11 | p.11: reasons broadly OK, but the colour argument for A applies to B and C too | Colour is not specific to A | Agreed. Redesign so the scenes separate the two: A = crosshair hard to see (light walls, white CR 2.0), B = enemy hard to see (12 px head) on a mid-grey wall where white and black are equally visible (V 0.36 vs 0.37), C = both (check scene, not used for weights). Verified by a 2 × 2 manipulation check (A, B × colour-only pair, gap-only pair) | answered in 12/23 p.8–9 (proposal) |
| 12 | p.12 / Q5: base the fire-back time on real engagement duration at the target players' level, not experts | Ground the time in real play | No published figures found for beginner engagement length. Plan: measure from low-rank (VALORANT Iron–Silver) match videos, about 50 engagements, from the enemy first appearing until the fight ends; use the median per situation; check in the pilot that survival with the standard is not near 0 % or 100 % | answered in 12/23 p.11; measurement to do |
| 13 | Q1: if P/O are about how much of the target is hidden, good idea | O approved | O kept as the area term | decided |
| 14 | Q2: drop F for now; instead reproduce the dot and outer lines | Approved | Done 12/21: `app/crosshair/display.py` (experiment window, thumbnails, session snapshot + export `crosshair_shape`); `scripts/unity_export.py` writes each crosshair's drawn `shape` (15 from share codes) + Qt-checked golden cases `db_<id>_drawn`; Unity `CrosshairShapeData`, `CrosshairOverlay` draws it, `session.json` `crosshair_shape`. Python 264 tests, Unity 24 EditMode tests pass. The score (engine.py) still uses the 7 parameters and F until score v2 is agreed | done |
| 15 | Q3: can't judge the game ↔ weight mapping; hiding area and colour seem mixed | Separate colour and area | See #5, #11: two terms, A ↔ V, B ↔ O, C check scene; wV = 1 − h_A, wO = 1 − h_B | answered in 12/23 p.8 (proposal) |
| 16 | Q6: wants it tried on about 3 titles | Real-game check on 3 titles | Titles are fixed: he had already told the user VALORANT, CS2 and Overwatch 2 (all have dot/outline settings and practice modes). Small ABAB check per title after the main experiment; issue: units differ per title, so crosshairs must be converted and the difference reported | decided (titles); method answered in 12/23 p.12 |

Found while answering: on game A's light wall most of the 15 candidates (no outline) have V 0.03–0.10, so the
recommendation range is narrow; consider adding outlined / differently coloured candidates.

---

## v3 deck comments (12/9) + email (report: `docs/slides/progress_report_2026-12-16.pptx`)

Comments on `progress_report_2026-12-09_v3.pptx` (12 slides), summarised from Japanese by the user.
No comments on p.1, 2, 9, 11. Evidence for the answers: `scripts/score_revision_trial.py`
(old vs new V/P/O, rankings, weight shapes), the 12/6 Unity play test (developer, standard crosshair,
`%USERPROFILE%\AppData\LocalLow\DefaultCompany\vision flappy bird\exports\session_1_*`), figures from
`docs/slides/src/render_score_revision_figures.py`.

| # | Comment | Meaning | Response | Status |
|---|---|---|---|---|
| 1 | p.3: easy to understand as a report | Keep this style | — | — |
| 2 | p.4: show the formulas for V, P, O and how e.g. V = 0.14 was calculated | Worked calculation, not just results | Formulas + every example worked out (#6: L 0.135 vs background 0.052 → CR 1.82 → (1.82−1)/6 = 0.14) | answered in 12/16 p.3 |
| 3 | p.5: each "x;y" a unit? meaning and value range of every key (0;P, f;0 …); is 80 % opacity 0a;0.8? outline 0/1? | Explain the share-code format | Key table (meaning, range, default) from the parser (`app/scraper/parsers.py`, community docs: Riot publishes no spec). 0a;0.8 = 80 %; on/off keys 0/1; lengths integers | answered in 12/16 p.4 |
| 4 | p.5: if VALORANT-only, reproducing the code must be absolute; if all FPS, omitting the dot is OK only with a fact ("80 % of FPS have no dot"?); #20/#8 example unclear | Either reproduce exactly or justify the omission with evidence | The "80 %" claim is not true: CS2 (`cl_crosshairdot`) and Overwatch 2 (dot size/opacity) also have a centre dot. Both renderers (Python `shape.py`, Unity `CrosshairShape.cs`) already draw dots and outer lines, so draw every candidate exactly from its code → all 15 exact, F unnecessary. Figures: #20 identical (dot hidden under the lines), #19 very different. #8's code ends with `1b;` (value missing): check the source | answered in 12/16 p.5; implementation after approval |
| 5 | p.6: continuous weights — easy to understand | Accepted idea | Kept; inputs re-mapped to the games (#8) | — |
| 6 | p.7: V shouldn't be an independent variable; P and O look like parts of visibility; so the top picks are just the easy-to-see ones? | V/P/O overlap; the score may only rank "visibility" | Agreed: in the old formula all three favour small/thin/white, and V is only colour contrast (on the dark 2D background, 8 of 15 = 1.00). New definitions from the crosshair's pixels on the game wall: V = Σ(contrast − 1) over pixels, normalised so standard = 0.5 (size × contrast); O = 1 − share of the target disk covered (mean over the 3 games' target sizes); P = distance from centre to the nearest line/dot. V vs O and P vs O now pull in opposite directions; top 3 changes with the weights (V-heavy #18, #19, #7; O-heavy #8, #18, #20; P-heavy #18, #8, #12). New problem: #10 hides the whole target but ranks 2nd when V is heavy → exclude candidates covering > 50 % of game B's head (#9, #10, #11) | answered in 12/16 p.6–7 (proposal) |
| 7 | p.8: 「ミニゲームでも」 unclear; doesn't the L corner measure e, r and h? Do players with high e have the advantage at the L corner? | Mapping game ↔ measure ↔ weight unclear | Table: each game has one main measure (A e, B h, C r) and records others; weights from the weakness in the game that stresses that part: wV = min(e_A, 1), wO = 1 − h_B, wP = 1 − r_C (changed from wP = e, wV = 1 − r, wO = 1 − h). High e = more error, not an advantage | answered in 12/16 p.9 |
| 8 | p.10 / Q1: why these terrains? They must be typical situations where crosshair settings make a LARGE difference in e, r, h (not aim training). Approval depends on it | Justify each scene by mechanism and check it | Per scene: mechanism + number (A: white on the wall CR 2.0 vs black outline 10.6; B: the standard covers 46 % of a 12 px head; C: centre judgement while tracking). Manipulation check before the pilot: one bad/good pair per game that differs only in that part (A outline on/off, B thick-long vs thin-short, C gap large vs 0); adjust the scene until the difference is large | answered in 12/16 p.10; check planned for phase 3 |
| 9 | Q2: why fixed, why 0.6 s? | Justify the fire-back time | 0.6 / 1.5 / 3 s are placeholders. Play test: A shot at 0.39 s (median) but 20 % survival (misses), B 20 %, C 100 % (3 s too long). Fixed = same difficulty for every condition and person, so survival differences come from the crosshair; value set in the pilot so that survival with the standard crosshair is about 50 % (no floor/ceiling). Per-person calibration as fallback | answered in 12/16 p.11 |
| 10 | Q3: weakness as weight OK, but why linear? e.g. 1 − r² | Justify the weight shape | Compared linear x, x², 1 − (1 − x)² (= 1 − r²) on the play-test profile: same top 3 (#18, #8, #2). The shape matters much less than the definitions of V/P/O. Main analysis linear (fewest assumptions, fixed in advance); the other two as an extra analysis (which correlates best with 改善量) | answered in 12/16 p.8 |
| 11 | Q4: is "score" S on p.6? Then F is unnecessary. Score elements should not depend on the game title. Tell the user what differs (e.g. "it has a centre dot")? | Drop F; title-independent features; explain recommendations | Yes, S. F dropped (all candidates drawn exactly). New V/P/O come from pixels, so any game's crosshair can be scored. Explanation of differences from the standard: yes in the system, but not during the experiment (participants must not know which is the recommended one: expectation effect; that is why the Random condition exists) | answered in 12/16 p.5, 12 |
| 12 | Q5: V, P, O not independent; rename "visibility" or define V(length, thickness, …, background, floor colour) | Same as #6 | V redefined as his suggestion (length, thickness, outline, colour vs the game's wall) | answered in 12/16 p.6 |
| 13 | **Email:** how will the recommended crosshair be validated? Real play in VALORANT etc., alternating recommended and standard? Which metrics? | Validation plan | Main: within the mini-games (same scenes, enemies, trial counts for everyone): Recommended vs Random vs Standard, 改善量 of e (A), h (B), r (C) and survival (Q2, Q3). Real matches are not the main test: opponents/maps/team vary and no aim data is available. Optional supplement: VALORANT's practice range, same drill alternating ABAB, kills and headshot rate | answered in 12/16 p.12 |

Found while answering (not comments): game C invalidated 9 of 15 experimental trials in the play test
("moved before the enemy moved"); the rule needs to change for tracking.

## v2 deck comments (12/1–12/2) + email (report: `docs/slides/progress_report_2026-12-09_v2.pptx`)

| # | Comment | Meaning | Response | Status |
|---|---|---|---|---|
| 1 | p.3: 「概要としては分かりやすいです。ただ、クロスヘアの設定の説明は、図がないと分かりにくい。どこがギャップなのか、アウトラインなのか」 | Overview OK; needs a labelled crosshair figure | Labelled crosshair figure (rendered by the app's own renderer) | answered in v3 |
| 2 | p.4: 「図がないとわかりにくい…4つの変数の線形結合を0~1で正規化する形？なのは分かりました」 | Gets S; needs figures; formula may still change | High/low example figure for V, P, O | answered in v3 |
| 3 | p.4: 「出典の確かさについては、ちょっとまだわからないです。共有コードって…何を再現するんですか？」 | F is unclear | Explain share code + what "approximate" means; propose dropping F from the score | answered in v3 |
| 4 | p.6: 「重みの変更条件が固定値の閾値…本当にこれで良いですか？…重みの変更も連続値になるのでは？ wP=クリック誤差率の平均？？」 | Threshold rules make weights 2-level; measures are continuous, so weights should be too | Proposal: each weight = the player's measured weakness for that aspect (continuous), with a worked example | answered in v3 |
| 5 | p.8 (note on slide): 「ベースライン BL={クリック誤差比, ターゲット上の時間割, 命中率} でよい？…ターゲット上の時間割合と命中率の定義は？」 | Confirm baseline is a 3-value set; define the other two measures | Yes: BL = (e, r, h); definitions of r and h from metrics.py | answered in v3 |
| 6 | p.9: 「手法提案型の研究だったら、方法じゃなくて提案手法を簡単に教えてほしい…本研究との関係をメモしているのは、良いと思います」 | For proposal papers, show the proposed method | Related-work column becomes 提案手法 / 方法; Koyama and Yoon rewritten | answered in v3 |
| 7 | p.12: 「スコアの考え方は、もっとプレイヤの測定結果を使う方が良いのでは？…見やすさは、具体例（図）がないと…出典の確かさについては…一旦保留」 | Q1: use player data more; Q2/Q3 need figures; Q4 on hold | Continuous player-based weights (#4); figures (#1–2); F explained (#3) | answered in v3 |
| 8 | **Email:** 「ミニゲームのようなものを3種類実装する必要…クロスヘアの設定によってユーザの射撃成績が大きく変わる状況を再現する必要がある…黒い背景に白い丸のターゲットのようなものではなく、T字路とかL字路とか？地面と壁の色がほぼ一緒だとか…FPS全般に適用できる、典型的な「クロスヘア設定が射撃成績なり交戦時の生存率なりに影響を与える状況」を再現したミニゲーム」 | **Major change.** The 3 tasks must be 3D FPS-like situations where crosshair settings plausibly change results (not abstract 2D targets). Measures can include survival in an engagement | Proposal for 3 mini-games, each tied to the score term it stresses (V, P, O), built in Unity (`unity ver/`). Plan updated: Unity is now in scope | answered in v3 (design), build in progress |

---

## 2026-12-09 (report: `docs/slides/progress_report_2026-12-09.pptx`; comments written on Google Slides)

**Overall:** the deck jumps to experiment design and implementation before the basics are
defined (how the recommendation score is defined, what the terms mean). Definitions first.
He also appears to believe the system is not built yet (「まだシステムの設計段階ではないはず」).
The prototype does run — this needs one plain sentence, not a system slide.

| # | Comment | Meaning | Response | Status |
|---|---|---|---|---|
| 1 | 「クロスヘア適性の意味がわかりません。クリック誤差比や命中率のこと？成績とは？」 | 適性 still reads as a new abstract measure, and 成績 is undefined. He can't tell whether 適性 *is* the three measures or something computed from them | Proposed: stop using 適性 and 成績. Say the concrete measure per task, and call the comparison 改善量 (standard − candidate, so a positive number means better), with a numeric example | decided: 適性 and 成績 dropped, replaced by the named measure + 改善量. Answer goes in the next report |
| 2 | Procedure slide: 「意味が分かりません。何をしたいの？？練習効果（慣れのこと？）とクロスヘア効果を分ける意味は？練習効果よりクロスヘア効果の方が効果が高い示す話は重要かもしれませんが……。」 | Purpose of separating practice and crosshair effects is unclear; he concedes "crosshair effect > practice effect" may matter | One line in the future-plan slide: it is how we answer his own 「慣れればいいのでは？」. Details later, after the score is defined | answered in v2 |
| 3 | Validation slide: wording ambiguous; 事後の標準 and 適性 unclear; what data is tested? Is Wilcoxon OK? It's 0.3 s / 12 px data, not a 7-point questionnaire | He follows the gist (recommended > random/baseline) but not the terms or the test | Terms slide with a number example each (事後の標準 → 2回目の標準). Test note: the data are continuous paired values (e.g. 誤差比); Wilcoxon signed-rank works for paired continuous data; paired t-test if the differences are normal | answered in v2 |
| 4 | System-changes slide: 「これ、何しているのかがわからない。まだシステムの設計段階ではないはず。」 | Not the stage for system details | Removed; one sentence that the prototype already measures and ranks | answered in v2 |
| 5 | Related work: 「各研究について、目的や手法、結果など、教えて欲しい。」 | One-line takeaways are not enough | Purpose / method / results table per paper, from the summaries in papers/ | answered in v2 |
| 6 | Issues/plan slide: 「何の話？スコアの定義の話はどこへ？実験計画が不明。システムできていないのに、何を実験するんですか？」 | Score definition disappeared; experiment plan unclear | Score definition moved to the front (formula, each term, a worked example, rules, open problems) | answered in v2 |
| 7 | Questions slide: 「これ、システムできてからの話ですか？現状、相談されても何も判断できない内容です。」 | Ask about what he can decide now | Questions about the score definition instead | answered in v2 |

---

## Before 2026-12-09 (from earlier reports)

| # | Comment | Meaning | Response | Status |
|---|---|---|---|---|
| 1 | Can't understand the research, the terms, or why the system is built this way | Explanations too abstract | Plain slides with bold term → short description; terms fixed (クロスヘア適性 / 推薦スコア; 適性 later renamed 改善量) | answered 12/9 |
| 2 | 「慣れればいいのでは？」 (why not just get used to the crosshair?) | Is changing the crosshair needed at all? | Measure practice effect separately (post-test Standard) — slide 5 | answered 12/9 |
| 3 | Slide 3: 「研究の進め方じゃないですね…」 | The slide showed the system flow, not a research method | Procedure + validation method — slides 5–6 | answered 12/9 |
| 4 | Slide 4: why separate クロスヘア適性 and 推薦スコア? | The difference wasn't clear | Score = prediction before testing; 適性 (now 改善量) = measured after — slides 3, 4, 6 | answered 12/9 |
| 5 | Slide 6: what values do you measure? | Measures not defined | One main measure per task — slide 4 | answered 12/9 |
| 6 | Add how the score works, in a simple style | Explain the formula plainly | Score slides 12–15 in crosshair_research_simple.pptx (made in claude.ai, not in this repo) | answered |
