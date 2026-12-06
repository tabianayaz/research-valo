# Professor feedback log

One section per Wednesday meeting, newest first. For each comment: what he said
(original wording, usually Japanese), what it means, what we did, and where.
Status: **open** / **answered** (in a report) / **done** (change made).

---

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
