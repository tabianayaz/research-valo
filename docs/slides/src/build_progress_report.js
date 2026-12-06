// Weekly progress report generator — plain style requested by the professor:
// white background, black text, bold term + short description, minimal decoration.
//
// Base for each Wednesday deck: copy the slides you keep, rewrite the summary / plan slides.
// Terms: name the measure itself and use 改善量 — never 適性 or 成績 (professor, 12/9).
//
// Build (pptxgenjs installed in some folder, SKILL_DIR = the pptx skill folder for apply_theme.js):
//   SKILL_DIR=<pptx skill dir> NODE_PATH=<folder>/node_modules node build_progress_report.js out.pptx
const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.env.SKILL_DIR + "/scripts/apply_theme.js");

const OUT = process.argv[2];
const THEME = {
  name: "Plain Report",
  headFontFace: "Meiryo",
  bodyFontFace: "Meiryo",
  colors: {
    dk1: "1A1A1A", lt1: "FFFFFF", dk2: "444444", lt2: "F2F2F2",
    accent1: "1A1A1A", accent2: "666666", accent3: "999999", accent4: "CCCCCC",
    accent5: "444444", accent6: "888888", hlink: "1A1A1A", folHlink: "666666",
  },
};
const HEX = THEME.colors;

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const DATE = "2026年12月9日";  // change for each report
pres.title = "研究進捗報告 " + DATE;
const C = pres.SchemeColor;

const SLIDE_NUM = { x: 12.3, y: 7.0, w: 0.6, h: 0.3, fontSize: 11, color: C.text2, align: "right" };
pres.defineSlideMaster({
  title: "TITLE",
  background: { color: HEX.lt1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.0, w: 11.7, h: 1.2,
      fontSize: 40, bold: true, color: C.text1, valign: "bottom", align: "left" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 3.4, w: 11.7, h: 2.6,
      fontSize: 18, color: C.text2, valign: "top" }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: HEX.lt1 },
  slideNumber: SLIDE_NUM,
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.85,
      fontSize: 30, bold: true, color: C.text1, valign: "middle", align: "left" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 1.45, w: 12.1, h: 5.4,
      fontSize: 18, color: C.text1, valign: "top" }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "TITLE_ONLY",
  background: { color: HEX.lt1 },
  slideNumber: SLIDE_NUM,
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.85,
      fontSize: 30, bold: true, color: C.text1, valign: "middle", align: "left" }, text: "" } },
  ],
});

// rows: [term, description, level]; level 1 = indented sub-item with a bullet.
function runs(rows) {
  const out = [];
  rows.forEach(([term, desc, level = 0], i) => {
    const last = i === rows.length - 1;
    const para = level
      ? { bullet: true, indentLevel: 1, fontSize: 16, paraSpaceAfter: 8 }
      : { bullet: false, paraSpaceAfter: 12 };
    if (term) {
      out.push({ text: term, options: { ...para, bold: true } });
      out.push({ text: desc ? "：" + desc : "", options: { breakLine: !last, ...(level ? { fontSize: 16 } : {}) } });
    } else {
      out.push({ text: desc, options: { ...para, breakLine: !last } });
    }
  });
  return out;
}

function content(section, title, rows, notes) {
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
  s.addText(title, { placeholder: "title" });
  s.addText(runs(rows), { placeholder: "body" });
  if (notes) s.addNotes(notes);
  return s;
}

function box(s, x, y, w, h, head, sub, name) {
  s.addText(
    [{ text: head, options: { bold: true, fontSize: 16, breakLine: !!sub } },
     ...(sub ? [{ text: sub, options: { fontSize: 13, color: C.text2 } }] : [])],
    { x, y, w, h, shape: pres.ShapeType.rect, line: { color: HEX.dk1, width: 1 }, fill: { color: HEX.lt1 },
      align: "center", valign: "middle", color: C.text1, isTextBox: true, objectName: name, margin: 4 });
}
function arrow(s, x, y, name) {
  s.addText("→", { x, y, w: 0.45, h: 0.5, fontSize: 22, bold: true, align: "center", valign: "middle",
    color: C.text1, isTextBox: true, objectName: name, margin: 0 });
}

// ---------------------------------------------------------------- 1 title
pres.addSection({ title: "表紙" });
let s = pres.addSlide({ masterName: "TITLE", sectionTitle: "表紙" });
s.addText("研究進捗報告", { placeholder: "title" });
s.addText([
  { text: "FPS初級者の照準操作支援を目的としたプレイデータ分析に基づく", options: { breakLine: true } },
  { text: "クロスヘア推薦システムに関する研究", options: { breakLine: true } },
  { text: " ", options: { breakLine: true } },
  { text: DATE + "　Ayaz" },
], { placeholder: "body" });

// ---------------------------------------------------------------- 2 summary
pres.addSection({ title: "今週の進捗" });
content("今週の進捗", "今週のまとめ", [
  ["測る値と改善量を定義", "タスクごとに測る値を1つ決め、標準と候補の差（改善量）で比べる"],
  ["練習効果を分ける手順を整理", "事後にもう一度測る標準クロスヘアを比べる基準にする"],
  ["ランダム候補の条件を実装", "推薦スコアで選ぶ方が、適当に選ぶより良いかを確かめられるようにした"],
  ["関連研究を整理", "参考論文1本と関連論文6本を、本研究との関係ごとにまとめた"],
  ["次週", "パイロット実験（2〜3名）で動作と所要時間を確認する"],
], "先生の前回のコメントに答える形で、用語と実験手順を整理した週です。");

// ---------------------------------------------------------------- 3 answers
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "今週の進捗" });
s.addText("前回のコメントへの回答", { placeholder: "title" });
const head = (t) => ({ text: t, options: { bold: true, fill: { color: HEX.lt2 } } });
s.addTable([
  [head("コメント"), head("回答"), head("ページ")],
  ["慣れればいいのでは？",
   "慣れ（練習効果）とクロスヘアの効果を分けて測る。慣れだけで良くなるなら事後の標準でも値が良くなるはず", "5"],
  ["研究の進め方になっていない",
   "測定 → 推薦 → 3条件で比較、という手順と検証方法を整理した", "5–6"],
  ["改善量と推薦スコアを分ける理由",
   "推薦スコアは試す前の予測、改善量は試した後の測定結果。予測が当たるかを確かめるために分ける", "4, 6"],
  ["何の値を測るのか",
   "タスクごとの測る値3つ（誤差比・ターゲット上の時間・命中率）", "4"],
], {
  x: 0.6, y: 1.5, w: 12.1, colW: [3.7, 7.3, 1.1], fontSize: 16, color: C.text1, valign: "middle",
  border: { type: "solid", pt: 1, color: HEX.accent4 }, margin: 0.08, rowH: [0.5, 0.95, 0.75, 0.95, 0.75],
  objectName: "コメントと回答の表",
});

// ---------------------------------------------------------------- 4 definition
pres.addSection({ title: "定義と実験手順" });
content("定義と実験手順", "測る値と改善量", [
  ["測る値", "タスクごとに1つだけ決める"],
  ["Flick Aim", "クリック誤差比 ＝ 中心からの距離 ÷ ターゲット半径（0＝中心、1.0＝端。小さいほど良い）", 1],
  ["Tracking", "ターゲット上にいた時間の割合（大きいほど良い）", 1],
  ["Target Switching", "命中率 ＝ 命中数 ÷ 試行数（大きいほど良い）", 1],
  ["改善量", "同じ人の「事後の標準」と「候補」の値の差（良くなった方向をプラスにそろえる）"],
  ["例（仮の数値）", "クリック誤差比が標準で0.40、候補で0.32 → 改善量 ＝ 0.08（誤差が2割減った）"],
  ["補助指標", "完了時間・反応時間（速さを犠牲にして正確になっていないかを確認）"],
  ["総合点は作らない", "3タスクを足すと重みの決め方が恣意的になるため、タスクごとに報告する"],
]);

// ---------------------------------------------------------------- 5 procedure
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "定義と実験手順" });
s.addText("練習効果とクロスヘア効果を分ける手順", { placeholder: "title" });
const y = 1.6, h = 1.05;
box(s, 0.6, y, 2.5, h, "① ベースライン", "標準クロスヘア", "手順1");
arrow(s, 3.15, y + 0.28, "矢印1");
box(s, 3.65, y, 2.5, h, "推薦", "上位3つから1つ選ぶ", "手順2");
arrow(s, 6.2, y + 0.28, "矢印2");
box(s, 6.7, y, 6.0, h, "② ③ ④　3つの条件", "推薦候補・事後の標準・ランダム候補（順番は6通り）", "手順3");
s.addText(runs([
  ["練習効果", "事後の標準 − ベースライン（同じクロスヘアなので、差は慣れによるもの）"],
  ["クロスヘア効果（改善量）", "候補 − 事後の標準（両方とも慣れた後なので、慣れの影響を除ける）"],
  ["順番の入れ替え", "3条件の順番を参加者ごとに変えるので、順番の影響は平均すると相殺される"],
  ["根拠", "Rogers et al. (2024)：同じエイム課題の2回目で正確さが有意に向上 → 慣れの影響は無視できない"],
]), { x: 0.6, y: 3.0, w: 12.1, h: 3.8, fontSize: 18, color: C.text1, valign: "top", isTextBox: true,
  objectName: "手順の説明" });

// ---------------------------------------------------------------- 6 validation
content("定義と実験手順", "推薦スコアが役立つかの検証", [
  ["問い", "推薦スコアで選んだ候補は、適当に選んだ候補より改善量が大きいか？"],
  ["比べる条件", "各参加者が3つすべてを試す"],
  ["推薦候補", "推薦スコア上位3つから選んだもの", 1],
  ["ランダム候補", "上位3つ以外からランダムに1つ（抽選結果を記録し、再現できる）", 1],
  ["事後の標準", "ベースラインと同じクロスヘア（比べる基準）", 1],
  ["判定", "推薦候補の改善量 ＞ ランダム候補の改善量 なら、スコアは候補の絞り込みに役立つ"],
  ["分析", "参加者ごとの差を対応のある検定（Wilcoxon符号順位検定）で比較し、効果量も報告"],
  ["追加の分析", "ランダム候補のスコアも記録するので、スコアと改善量の関係（順位相関）も見られる"],
]);

// ---------------------------------------------------------------- 7 system
pres.addSection({ title: "システムと関連研究" });
content("システムと関連研究", "システムの変更点（今週の実装）", [
  ["3条件", "推薦候補・事後の標準・ランダム候補を全員が試す"],
  ["順番", "6通りの順番を参加者番号で割り当てる。タスクの順番とも偏らないようにした"],
  ["ランダム候補の抽選", "上位3つ以外から抽選。結果と乱数のシードを保存し、同じ結果を再現できる"],
  ["比較表", "ランダムとの比較（標準 → ランダム、ランダム → 候補）を追加"],
  ["参加者への表示", "どれがランダムかは見せない（画面は「全3部のうち第1部」のみ）"],
  ["既存データ", "これまでの参加者のデータは変更なし。自動テスト258件すべて合格"],
]);

// ---------------------------------------------------------------- 8 related work
content("システムと関連研究", "関連研究と本研究との関係", [
  ["Koyama et al. (2020)", "候補を見比べて見た目の設定を選ぶ → 候補を絞って試すという考え方の参考"],
  ["Rogers et al. (2024)", "エイム課題の2回目で正確さが有意に向上 → 練習効果を分けて測る根拠"],
  ["Einhäuser et al. (2024)", "目立つ信号ほど反応が遅くなる場合がある → スコアの「目立つほど良い」を見直す"],
  ["Kim et al. (2022)", "画面の大きさで照準の速さ・正確さが変わる → 設定を統制して比べる方法の参考"],
  ["Yoon et al. (2025)", "FPSの照準・射撃行動のモデル化 → 測定する指標を選ぶ根拠"],
  ["まだ見つかっていない", "クロスヘア設定そのものを統制して比べた研究"],
]);

// ---------------------------------------------------------------- 9 next
pres.addSection({ title: "課題と予定" });
content("課題と予定", "課題と次週の予定", [
  ["課題1：スコアの偏り", "スコアの2項目が小さく細いクロスヘアを有利にする → 2項目の統合を検討"],
  ["課題2：実験の長さ", "3条件になり1人あたりの時間が増える → パイロットで所要時間を測る"],
  ["課題3：定数が仮の値", "スコアの定数・試行数はまだ仮の値 → パイロットの結果を見て決める"],
  ["次週の予定", ""],
  ["", "パイロット実験（2〜3名）で動作と所要時間を確認", 1],
  ["", "試行数を仮決めする", 1],
  ["", "スコアの偏りの修正案を作る", 1],
]);

// ---------------------------------------------------------------- 10 questions
content("課題と予定", "相談したいこと", [
  ["パイロットの人数", "2〜3名で動作確認をしてよいか"],
  ["ランダム候補の範囲", "「上位3つ以外」から選ぶか、「全候補」から選ぶか"],
  ["実験の長さ", "1回の実験は何分までにすべきか"],
]);

pres.writeFile({ fileName: OUT }).then(() => applyTheme(OUT, THEME)).then(() => console.log("saved", OUT));
