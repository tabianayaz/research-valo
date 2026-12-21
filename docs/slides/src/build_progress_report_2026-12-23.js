// Weekly progress report generator — plain style requested by the professor:
// white background, black text, bold term + short description, minimal decoration.
//
// Base for each Wednesday deck: copy the slides you keep, rewrite the summary / plan slides.
// Terms: name the measure itself and use 改善量 — never 適性 or 成績 (professor, 12/9).
//
// Build (pptxgenjs installed in some folder, SKILL_DIR = the pptx skill folder for apply_theme.js):
//   SKILL_DIR=<pptx skill dir> NODE_PATH=<folder>/node_modules node build_progress_report.js out.pptx
// Run it from the repo root (image paths are relative to it).
//
// 12/23 deck: answers to the professor's comments on progress_report_2026-12-16.pptx (see
// docs/professor_feedback_log.md). Numbers: scripts/score_two_terms_trial.py, scripts/score_revision_trial.py.
// Figures: docs/slides/src/render_1223_figures.py and render_score_revision_figures.py. Title slide without date/name line.
// Do not rebuild over a deck the user may have edited by hand: diff it first (unzip, compare slide text).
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
const DATE = "2026年12月23日";  // change for each report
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

// ---------------------------------------------------------------- helpers shared with v3/v4
// Figures: docs/slides/figures/*.png from docs/slides/src/render_crosshair_figures.py (app renderer).
// Numbers: component scores from app/recommendation/engine.py; e/r/h from the research DB
// (player "ayaz" = the developer's own test measurement, "test" = a test account).
const FIG = "docs/slides/figures/";
const ENEMY = "B03A2E";

function table(s, rows, colW, opts = {}) {
  const head = (t) => ({ text: t, options: { bold: true, fill: { color: HEX.lt2 } } });
  s.addTable([rows[0].map(head), ...rows.slice(1)], {
    x: opts.x || 0.6, y: opts.y || 1.45, w: colW.reduce((a, b) => a + b, 0), colW,
    fontSize: opts.fontSize || 14, color: C.text1, valign: "middle",
    border: { type: "solid", pt: 1, color: HEX.accent4 }, margin: 0.07, objectName: opts.name || "表",
  });
}
function note(s, text, y, x = 0.6, w = 12.1) {
  s.addText(text, { x, y, w, h: 0.45, fontSize: 14, color: C.text2, isTextBox: true, objectName: "補足", margin: 0 });
}
function text(s, rows, x, y, w, h, size = 16, name = "説明") {
  s.addText(runs(rows), { x, y, w, h, fontSize: size, color: C.text1, valign: "top", isTextBox: true,
    objectName: name });
}
function marker(s, n, cx, cy) {
  s.addText(String(n), { x: cx - 0.17, y: cy - 0.17, w: 0.34, h: 0.34, shape: pres.ShapeType.ellipse,
    fill: { color: "FFFFFF" }, line: { color: HEX.dk1, width: 1 }, fontSize: 13, bold: true, align: "center",
    valign: "middle", color: C.text1, margin: 0, isTextBox: true, objectName: "番号" + n });
}
function line(s, x1, y1, x2, y2, name, arrow = false) {
  s.addShape(pres.ShapeType.line, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.001,
    h: Math.abs(y2 - y1) || 0.001, flipH: x2 < x1, flipV: y2 < y1,
    line: { color: arrow === "enemy" ? ENEMY : "FFFFFF", width: 1.5, ...(arrow ? { endArrowType: "triangle" } : {}) },
    objectName: name });
}


// ---------------------------------------------------------------- 1 title
pres.addSection({ title: "表紙" });
let s = pres.addSlide({ masterName: "TITLE", sectionTitle: "表紙" });
s.addText("研究進捗報告", { placeholder: "title" });
s.addText([
  { text: "FPS初級者の照準操作支援を目的としたプレイデータ分析に基づく", options: { breakLine: true } },
  { text: "クロスヘア推薦システムに関する研究" },
], { placeholder: "body" });

// ---------------------------------------------------------------- 2 responses
pres.addSection({ title: "ご指摘への対応" });
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "ご指摘への対応" });
s.addText("前回のご指摘への対応", { placeholder: "title" });
table(s, [
  ["ご指摘", "対応", "ページ"],
  ["p.3　7 − 1 の意味、0〜1 に切る理由、P・O の考え方", "式の由来と、新しい式での置き換え", "3"],
  ["p.4・p.5　同じ形でコードの長さが違う理由。値の単位", "同じ形になる長いコードと短いコード。単位はピクセル", "4"],
  ["p.8　O の詳しい式（不透明度は入るか）", "画素と不透明度で計算。#11 の計算", "5"],
  ["p.7　約9つの要素を V・O・P にまとめる理由。中心の点があるなら P は不要では", "要素と V・O の関係。P をなくす提案", "6–7"],
  ["相談3・p.11　隠す面積と色が混ざっている。色は B・C にも効く", "「クロスヘアが見えるか」と「敵が見えるか」を場面で分ける", "8–9"],
  ["p.9　記録する値の列挙。命中率・誤差はどのゲームでも大事。主な値の理由", "記録する値と計算する値。全ゲームで同じ値を出す", "10"],
  ["相談5・p.12　撃ち返す時間は実戦の交戦時間で", "初心者帯の試合動画から測る計画", "11"],
  ["相談6　3タイトルくらいで試したい", "ご指示の VALORANT・CS2・Overwatch 2 での確認方法", "12"],
  ["相談1・2・4　O、F をなくす、線形の重み、実験計画", "了承いただいたことと、これからの作業", "13"],
], [6.2, 4.7, 1.2], { name: "対応の表", fontSize: 14 });

// ---------------------------------------------------------------- 3 old formulas
pres.addSection({ title: "推薦スコア" });
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "推薦スコア" });
s.addText("前回 p.3 の式について", { placeholder: "title" });
text(s, [
  ["p.3 と p.7 の関係", "p.3 はこれまでの式。p.7 以降が最新の案で、p.3 の式は使わなくなる"],
  ["7 − 1 の意味", "CR（コントラスト比）は 1〜21。7 は WCAG（ウェブの文字の見やすさの基準）でいちばん高い基準 7:1"],
  ["", "「CR ＝ 1 なら 0、CR ＝ 7 なら 1」と直線で結ぶ式なので、由来が分かるように 7 − 1 と書いた（値は 6 と同じ）", 1],
  ["0〜1 に切った理由", "CR は 7 より大きくなる（最大 21）ので 1 で止めていた。そのため 7 以上はすべて 1 になり、差が出なかった（前回、15個中8個が V ＝ 1.00）"],
  ["前回の P・O", "面積ではなく長さの比。P ＝ 中心から線までの距離 ÷ 12、O ＝ 中心からクロスヘアの端までの距離 ÷ 30（外側を囲む四角形の大きさに近い）"],
  ["新しい式では", "V ＝ S ÷ (S ＋ 標準クロスヘアの S) の形で、はじめから 0〜1 に入る（切る必要がない）。O は面積（画素）で計算する（p.5）"],
  ["見た目と値", "新しい式の値は、図と一緒に示す（p.5、p.9）"],
], 0.6, 1.4, 12.1, 5.4, 16, "前回の式");

// ---------------------------------------------------------------- 4 code length + unit
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "推薦スコア" });
s.addText("同じ形でもコードの長さが違う理由と、値の単位", { placeholder: "title" });
text(s, [
  ["理由", "ゲームの初期値と同じ設定は、書いても書かなくても同じ形になる。コードを作ったツールによって、初期値まで全部書くものと、変えた設定だけ書くものがある"],
], 0.6, 1.4, 12.1, 0.9, 16, "理由");
s.addText([
  { text: "長いコード（候補 #4、164文字）", options: { bold: true, breakLine: true } },
  { text: "0;P;c;8;b;1;t;1;o;0.5;z;2;a;1;0t;2;0l;3;0v;3;0o;4;0a;1;0s;1;0e;1;1t;2;1l;2;1v;2;1o;10;1a;0.35;1s;1;1e;1;u;FFFFFF;d;0;h;0;0g;0;1g;0;0f;0;1f;1;0m;0;1m;1;0b;1;1b;0;m;0",
    options: { fontSize: 12, breakLine: true } },
  { text: " ", options: { breakLine: true } },
  { text: "短いコード（32文字）", options: { bold: true, breakLine: true } },
  { text: "0;P;h;0;0l;3;0o;4;0a;1;0f;0;1b;0", options: { fontSize: 12 } },
], { x: 0.6, y: 2.35, w: 8.6, h: 2.3, fontSize: 15, color: C.text1, valign: "top", isTextBox: true, margin: 0, objectName: "2つのコード" });
[["long", "長いコード"], ["short", "短いコード"]].forEach(([id, label], i) => {
  s.addImage({ path: FIG + `code_${id}_4.png`, x: 9.6 + i * 1.6, y: 2.4, w: 1.4, h: 1.4, altText: label + "の形", objectName: label });
  s.addText(label, { x: 9.6 + i * 1.6, y: 3.85, w: 1.4, h: 0.3, fontSize: 12, align: "center", color: C.text1, isTextBox: true, margin: 0, objectName: label + "の名前" });
});
text(s, [
  ["違い", "長いコードは色を「自由な色 FFFFFF（白）」と書き、太さ 2・外側の線の長さ 2 などの初期値もすべて書いている。短いコードは初期値と違う設定だけを書いている"],
  ["確認", "アプリで読み取ると、2つはまったく同じ形になる（右の図）"],
  ["値の単位", "ピクセル。本研究では、長さ・太さ・ギャップ・アウトラインの太さ・中心の点の大きさを「設定値 1 ＝ 1 ピクセル」（1920×1080 の画面）で描く"],
], 0.6, 4.75, 12.1, 2.1, 15, "説明");

// ---------------------------------------------------------------- 5 O formula
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "推薦スコア" });
s.addText("O（隠しにくさ）の計算：画素と不透明度で数える", { placeholder: "title" });
text(s, [
  ["式", "O ＝ 1 − （標的の円の中にあるクロスヘアの画素の、不透明度の合計）÷（標的の円の画素の数）"],
  ["標的の円", "敵の当たり判定（B では頭）を、画面上で見た大きさの円。B の頭は直径 12 ピクセルで、112 画素"],
  ["画素で数える", "クロスヘアを実際に描き、円の中の画素を1つずつ数える。不透明度 1 の画素は 1、0.6 の画素は 0.6 として足す（アウトラインも含む）。ご指摘のとおり、不透明度を入れないと #11 は 0 になる"],
  ["例 #11", "線の不透明度 0.6・太さ 10 → 頭の 112 画素すべてを 0.6 で覆う → 67.2 ÷ 112 ＝ 0.60 → O ＝ 0.40"],
  ["例 標準 #13", "線とアウトライン（不透明度 0.8）が 64 画素を覆う → 51.2 ÷ 112 ＝ 0.46 → O ＝ 0.54"],
  ["前回の 0.29", "3つのゲームの標的（21・12・32 ピクセル）の平均だった。今回の案では B の頭だけで計算する（p.8）"],
], 0.6, 1.4, 8.4, 5.4, 15, "Oの説明");
[[13, "標準 #13", "O ＝ 0.54"], [11, "#11", "O ＝ 0.40"]].forEach(([id, label, value], i) => {
  const y = 1.5 + i * 2.6;
  s.addImage({ path: FIG + `wall_${id}.png`, x: 9.4, y, w: 2.1, h: 2.1, altText: label + "を頭に重ねた図", objectName: "頭" + id });
  s.addText([{ text: label, options: { bold: true, breakLine: true } }, { text: value }],
    { x: 11.6, y: y + 0.6, w: 1.3, h: 0.9, fontSize: 14, color: C.text1, isTextBox: true, margin: 0, objectName: "値" + id });
});
note(s, "図：B の頭（青、直径12ピクセル）にクロスヘアを重ねて6倍に拡大", 6.85);

// ---------------------------------------------------------------- 6 elements -> V / O
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "推薦スコア" });
s.addText("共有コードの要素と V・O の関係（なぜまとめるか）", { placeholder: "title" });
table(s, [
  ["要素", "V　クロスヘアが見えるか", "O　敵が見えるか（隠さないか）"],
  ["色", "壁との色の差が大きいほど ↑", "関係なし"],
  ["不透明度", "高いほど ↑", "高いほど ↓"],
  ["線の長さ・太さ", "長い・太いほど ↑", "長い・太いほど ↓（標的に重なる画素が増える）"],
  ["ギャップ", "ほぼ関係なし（画素の数は同じ）", "大きいほど ↑（線が標的から離れる）"],
  ["アウトライン（あり・太さ）", "あり・太いほど ↑（明るい壁で効く）", "あり・太いほど ↓"],
  ["中心の点（あり・大きさ）", "あり・大きいほど ↑", "あり・大きいほど ↓（頭の真ん中を隠す）"],
  ["外側の線", "あり・長いほど ↑", "標的に重なれば ↓"],
], [3.0, 4.2, 4.9], { y: 1.4, fontSize: 14, name: "要素の表" });
text(s, [
  ["まとめる理由", "候補15個 × 約9つの要素の効果を、12〜18人のデータから1つずつ調べることはできない。そこで要素を「狙うときに何が起きるか」でまとめる"],
  ["2つにする理由", "狙うときに必要なのは ① 自分のクロスヘアが見えること（V）と ② 敵が見えること（O）。同じ要素が V を上げて O を下げるので、どちらを重視するかで推薦が変わる"],
], 0.6, 5.05, 12.1, 1.8, 15, "まとめる理由");

// ---------------------------------------------------------------- 7 drop P
content("推薦スコア", "P（中心の分かりやすさ）をなくす提案", [
  ["ご指摘", "中心の点があるなら、P は必要ないのでは"],
  ["P の役目", "中心の点がない候補（15個中8個）で、ギャップの違いを表すものだった"],
  ["考え", "ギャップの効果は「標的から線が離れる」こととして O に表れる。中心の点の効果も、V（見える）と O（頭の真ん中を隠す）で表せる"],
  ["提案", "P をなくし、V と O の2つにする。説明も、場面との対応（p.8）も分かりやすくなる"],
  ["試算（重みを同じにしたとき）", "P あり：#18, #8, #20　→　P なし：#18, #8, #5（1位・2位は同じ）"],
  ["残る心配", "ギャップが大きいと、目で中心を補う必要がある。これが効くかどうかは、操作チェックのギャップの組（p.9）で確かめられる"],
]);

// ---------------------------------------------------------------- 8 separate the scenes
pres.addSection({ title: "ミニゲーム" });
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "ミニゲーム" });
s.addText("「クロスヘアが見えるか」と「敵が見えるか」を場面で分ける", { placeholder: "title" });
text(s, [
  ["ご指摘", "隠す面積の話と色の話が混ざっている。色の話は T字路・横に動く敵にも当てはまる → そのとおり。色はどの場面でも効く"],
  ["案", "場面の作り（壁の色・標的の大きさ）で、どちらが主に効くかを分ける"],
], 0.6, 1.4, 12.1, 1.3, 15, "案");
table(s, [
  ["場面", "作り", "主に効く", "重み"],
  ["A L字路の角", "明るい壁（白のクロスヘアが溶ける。白のコントラスト比 2.0）。標的は胸（21ピクセル）で大きめ", "V クロスヘアが見えるか", "wV ＝ 1 − h_A"],
  ["B T字路", "壁を中くらいの灰色に変える（白も黒も同じくらい見える）。標的は頭（12ピクセル）", "O 敵が見えるか", "wO ＝ 1 − h_B"],
  ["C 横に動く敵", "明るい柱と暗い柱の前を、胸（32ピクセル）が動く", "両方", "重みに使わない（推薦の効果を確かめる場面）"],
], [2.0, 5.6, 2.3, 2.2], { y: 2.8, fontSize: 13, name: "場面の表" });
text(s, [
  ["重みの値", "どのゲームも同じ値：外した割合 1 − h（h ＝ 命中した回数 ÷（撃った回数 ＋ 時間切れの回数））"],
  ["試しプレイの例", "h_A ＝ 0.20、h_B ＝ 0.38 → wV ＝ 0.80、wO ＝ 0.62 → 上位 #18, #8, #5"],
], 0.6, 5.35, 12.1, 1.5, 15, "重み");

// ---------------------------------------------------------------- 9 manipulation check 2x2
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "ミニゲーム" });
s.addText("分けられているかを確かめる（操作チェック 2 × 2）", { placeholder: "title" });
table(s, [
  ["", "色の組（形は同じ、白 ↔ 黒）", "ギャップの組（線は同じ、ギャップ 0 ↔ 6）"],
  ["A（明るい壁、胸 21ピクセル）", "差が大きいはず：V 0.08 ↔ 0.46", "差が小さいはず：胸を覆う割合 13% ↔ 11%"],
  ["B（灰色の壁、頭 12ピクセル）", "差が小さいはず：V 0.36 ↔ 0.37", "差が大きいはず：頭を覆う割合 39% ↔ 0%"],
], [3.4, 4.2, 4.5], { y: 1.4, fontSize: 14, name: "予想の表" });
[["white_wallA", "A：白"], ["black_wallA", "A：黒"], ["white_wallB", "B：白"], ["black_wallB", "B：黒"],
 ["gap0_wallB", "B：ギャップ 0"], ["gap6_wallB", "B：ギャップ 6"]].forEach(([id, label], i) => {
  const x = 0.75 + i * 2.0;
  s.addImage({ path: FIG + `pair_${id}.png`, x, y: 3.05, w: 1.6, h: 1.6, altText: label, objectName: "組" + id });
  s.addText(label, { x, y: 4.7, w: 1.6, h: 0.3, fontSize: 12, align: "center", color: C.text1, isTextBox: true, margin: 0, objectName: "組名" + id });
});
text(s, [
  ["判断", "「A では色の組だけ、B ではギャップの組だけ」に差が出れば、場面で2つが分けられている。違えば場面を直す"],
  ["行う時期と数", "1月の予備実験で 2〜3人、各組 20試行ずつ。ギャップの組は、なくした P（中心の分かりやすさ）が効くかの確認にもなる"],
], 0.6, 5.15, 12.1, 1.7, 15, "判断");
note(s, "図：壁の色の上に B の頭（青、12ピクセル）を置き、6倍に拡大。V は同じ壁での標準クロスヘアを 0.5 とした値", 6.85);

// ---------------------------------------------------------------- 10 recorded values
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "ミニゲーム" });
s.addText("記録する値と、計算する値", { placeholder: "title" });
table(s, [
  ["記録する値", "内容（3つのゲームで同じ）"],
  ["毎フレーム", "照準の向き、標的（敵の当たり判定）の位置、時刻"],
  ["出来事ごと", "クリック（時刻・位置）、敵が見えた時刻、命中・外れ、敵が撃った時刻"],
  ["1回の交戦ごと", "クリック回数、結果（命中・外れ・時間切れ）、撃った位置と標的の中心の距離、標的の大きさ、生存したか"],
], [2.4, 9.7], { y: 1.4, fontSize: 13, name: "記録の表" });
table(s, [
  ["計算する値", "式", "ゲーム"],
  ["e クリック誤差比", "撃った位置と標的の中心の距離 ÷ 標的の半径（平均）", "A・B・C"],
  ["h 命中率", "命中した回数 ÷（撃った回数 ＋ 時間切れの回数）", "A・B・C"],
  ["反応時間", "敵が見えてから照準が動き始めるまで", "A・B・C"],
  ["生存率", "生存した回数 ÷ 交戦の回数", "A・B・C"],
  ["r ターゲット上の時間割合", "照準が標的の上にあった時間 ÷ 交戦の時間", "C（追い続けるのは C だけ）"],
], [2.9, 6.4, 2.8], { y: 3.15, fontSize: 13, name: "計算の表" });
text(s, [
  ["ご指摘のとおり", "命中率と誤差はどのゲームでも大事なので、全ゲームで出す。「主な値」はやめる"],
  ["変更", "C は今は撃たなくてよいが、押している間に一定間隔で弾が出るようにして、C でも h と e を出す"],
], 0.6, 5.85, 12.1, 1.0, 14, "変更");

// ---------------------------------------------------------------- 11 fire-back time
content("ミニゲーム", "撃ち返す時間：実戦の交戦時間から決める（相談5）", [
  ["ご指摘", "研究対象（初心者）レベルの実戦で、敵を見つけてから（見つかってから）撃ち合いが終わるまでの時間を基準に"],
  ["調べたこと", "初心者の交戦時間を測った研究は見つからなかった → 自分で測る"],
  ["測り方", "公開されている初心者帯（VALORANT のアイアン〜シルバー）の試合動画で、敵が画面に映ってから撃ち合いが終わる（どちらかが倒れる）までをコマ送りで約50回測る"],
  ["", "場面ごとに分ける：角から出てくる敵（A）、遠くの敵（B）、動きながらの撃ち合い（C）", 1],
  ["", "自分が倒された交戦の時間を「撃ち返されるまでの時間」とし、その中央値を使う", 1],
  ["使い方", "中央値を各ゲームの撃ち返す時間にし、本実験では固定。予備実験で、標準クロスヘアの生存率が 0% や 100% に近くないかを確かめる（近ければご相談）"],
  ["参考（12/6 の試しプレイ）", "A は撃つまで 0.39秒だが生存 20%（外れが多い）。B は生存 20%。C は生存 100%（今の3秒は長すぎ）"],
]);

// ---------------------------------------------------------------- 12 three titles
pres.addSection({ title: "検証" });
content("検証", "実際のゲームでの確認：3タイトル（相談6）", [
  ["タイトル", "ご指示のとおり VALORANT・CS2・Overwatch 2 の3つ。どれもクロスヘアの色・長さ・太さ・ギャップ・アウトライン・中心の点を変えられ、練習モードがある"],
  ["方法（案）", "本実験の後に数名で、各タイトルの練習モードの同じ練習を、推薦と標準で交互に（ABAB）行う。倒した数とヘッドショット率を比べる"],
  ["問題", "タイトルごとに設定の単位や描き方が違うので、本研究のクロスヘアをそのまま再現できるとは限らない → 各タイトルで設定した形を図で示し、違いを記録する"],
  ["位置づけ", "主な検証はミニゲーム（全員を同じ条件で比べられる）。3タイトルは「実際のゲームでも同じ傾向か」を見る参考"],
]);

// ---------------------------------------------------------------- 13 agreed items and work
content("検証", "了承いただいたことと、これからの作業", [
  ["F をなくし、中心の点と外側の線も描く（相談2）", "直した。Python のアプリと Unity の両方で、15個すべてを共有コードどおりに描く（画素まで一致することをテストで確認）"],
  ["O を画素で計算する（相談1）", "この O を使う（p.5）"],
  ["重みは線形（相談4）", "線形で進める"],
  ["実験計画（相談4）", "冬休み中に、参加者・条件・順番・回数・測る値・分析をまとめた案を作り、1/6 に出す"],
  ["候補 #8", "コードの最後「1b;」の値が欠けている件は、出典を確認する"],
  ["気づいたこと", "明るい壁では、候補15個の多く（アウトラインなし）は見えにくい（V 0.03〜0.10）。推薦の幅が狭くなる"],
]);

// ---------------------------------------------------------------- 14 questions
pres.addSection({ title: "相談" });
content("相談", "相談したいこと", [
  ["1. V と O の2つ", "P をなくし、V（クロスヘアが見えるか）と O（敵が見えるか）にする案でよいか"],
  ["2. 場面の分け方", "A は V、B は O（B の壁を灰色に）、C は確認用。重み ＝ そのゲームで外した割合、でよいか"],
  ["3. 確かめ方", "分けられているかを 2 × 2 の操作チェック（色の組・ギャップの組）で確かめる案でよいか"],
  ["4. 撃ち返す時間", "初心者帯の試合動画で交戦時間を測って決める案でよいか"],
  ["5. 候補の追加", "明るい壁でも見える候補（アウトラインあり・色違いなど）を足してよいか"],
]);

pres.writeFile({ fileName: OUT }).then(() => applyTheme(OUT, THEME)).then(() => console.log("saved", OUT));
