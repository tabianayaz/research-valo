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
// 12/16 deck: answers to the professor's comments on progress_report_2026-12-09_v3.pptx (see
// docs/professor_feedback_log.md). Numbers: scripts/score_revision_trial.py and the 12/6 Unity play test.
// Figures: docs/slides/src/render_score_revision_figures.py. Title slide without date/name line (user's v3 edit).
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
const DATE = "2026年12月16日";  // change for each report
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
  ["p.4　V・P・Oの式と、値の出し方を示してほしい", "計算式と、前回の例の計算", "3"],
  ["p.5　共有コードの各部分の意味と値の範囲", "コードの区切り方と、キーの一覧", "4–5"],
  ["p.5・相談4　中心の点を省いてよいか。Fは不要では", "共有コードどおりに描き、Fをなくす", "6"],
  ["p.7・相談5　V・P・Oは独立していない", "画素から計算する新しい定義と、その試算", "7–8"],
  ["p.8　ミニゲームで何を測るのか", "ゲーム・測る値・重みの対応表", "9"],
  ["相談3　なぜ線形の重みか（1 − r² なども）", "3通りの形で試算して比較", "10"],
  ["p.10・相談1　クロスヘアで差が大きく出る場面か", "場面ごとの理由と、確かめ方", "11"],
  ["相談2　撃ち返す時間を固定する理由、0.6秒の根拠", "試しプレイの結果と、時間の決め方", "12"],
  ["メール　推薦したクロスヘアの検証方法", "ミニゲームでの比較が中心。実際のゲームは補助", "13"],
  ["相談4　推薦するとき違いを伝えるか", "システムでは伝える。実験中は伝えない", "13"],
], [5.9, 5.0, 1.2], { name: "対応の表", fontSize: 14 });

// ---------------------------------------------------------------- 3 current formulas
pres.addSection({ title: "推薦スコア" });
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "推薦スコア" });
s.addText("今のV・P・Oの計算式（前回の値の出し方）", { placeholder: "title" });
text(s, [
  ["V 見やすさ", "V ＝ (CR − 1) ÷ (7 − 1)。0より小さければ0、1より大きければ1にする"],
  ["", "CR（コントラスト比）＝ (明るい方の L ＋ 0.05) ÷ (暗い方の L ＋ 0.05)", 1],
  ["", "L（相対輝度）＝ 0.2126 × R ＋ 0.7152 × G ＋ 0.0722 × B。R・G・B は色の値を0〜1にし、画面の明るさに合わせて補正した値（WCAGの式）", 1],
  ["", "線の色は不透明度に合わせて背景と混ぜてから計算。アウトラインありなら、黒い縁の CR と比べて大きい方を使う", 1],
  ["", "例 #6（赤 #D0021B）：L ＝ 0.135、背景 L ＝ 0.052 → CR ＝ (0.135 ＋ 0.05) ÷ (0.052 ＋ 0.05) ＝ 1.82 → V ＝ 0.82 ÷ 6 ＝ 0.14", 1],
  ["", "例 #2（白）：L ＝ 1.00 → CR ＝ 10.3 → 9.3 ÷ 6 ＝ 1.55 → 上限の 1.00", 1],
  ["P 中心の分かりやすさ", "P ＝ 1 − (ギャップ ＋ 太さ ÷ 2) ÷ 12"],
  ["", "例 #8：1 − (0 ＋ 1 ÷ 2) ÷ 12 ＝ 0.96　　#5：1 − (4 ＋ 2 ÷ 2) ÷ 12 ＝ 0.58", 1],
  ["O 隠しにくさ", "O ＝ 1 − (ギャップ ＋ 線の長さ ＋ アウトラインの太さ) ÷ 30"],
  ["", "例 #18：1 − (0 ＋ 1 ＋ 1) ÷ 30 ＝ 0.93　　#11：1 − (0 ＋ 10 ＋ 3) ÷ 30 ＝ 0.57", 1],
], 0.6, 1.4, 12.1, 5.4, 16, "今の式");
note(s, "単位はピクセル（設定値1 ＝ 1ピクセル）。背景は2Dの実験の背景色（#3C4146、L ＝ 0.052）。7・12・30 は仮の値", 6.85);

// ---------------------------------------------------------------- 4 share code: how to read it
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "推薦スコア" });
s.addText("共有コードの読み方（1）区切り方と例", { placeholder: "title" });
text(s, [
  ["区切り方", "「;」で区切った「キー;値」の組が1つの設定（ご理解のとおり）。例：0l;4 ＝ 内側の線の長さが4"],
  ["先頭", "最初の 0 ＝ コードの形式の番号、P ＝ 通常時のクロスヘアの始まり。P の後に A（ADS時）や S（スナイパー用）が続くことがあるが、本研究は P だけ使う"],
  ["書いていないキー", "ゲームの初期値になる。そのため同じ形でもコードの長さが違う"],
], 0.6, 1.4, 12.1, 2.0, 16, "区切り方");
table(s, [
  ["0", "P", "h;0", "f;0", "0l;4", "0o;0", "0a;1", "0f;0", "1b;0"],
  ["形式の番号", "通常時の設定の始まり", "アウトラインなし", "撃っても薄くならない", "内側の線：長さ 4", "内側の線：ギャップ 0",
   "内側の線：不透明度 100%", "撃っても内側の線が広がらない", "外側の線なし"],
], [0.95, 1.3, 1.3, 1.35, 1.35, 1.4, 1.55, 1.6, 1.3], { y: 3.55, fontSize: 13, name: "例の表" });
s.addText("例：候補 #2 のコード　0;P;h;0;f;0;0l;4;0o;0;0a;1;0f;0;1b;0", { x: 0.6, y: 3.15, w: 12.1, h: 0.35, fontSize: 15,
  bold: true, color: C.text1, isTextBox: true, margin: 0, objectName: "例のコード" });
text(s, [
  ["書いていないもの", "色（c）は 0 ＝ 白、太さ（0t）は 2、中心の点（d）は 0 ＝ なし → 白・太さ2・長さ4・ギャップ0の十字"],
  ["値", "0・1 だけではない。0・1 は「なし・あり」。長さ・太さ・ギャップは 0〜20 などの整数（集めた15個はすべて整数）。不透明度は 0〜1 の小数で、80% は 0a;0.8（例：0a;0.755 もある）"],
], 0.6, 5.0, 9.6, 1.8, 15, "例の説明");
s.addImage({ path: FIG + "candidate_2.png", x: 10.7, y: 5.0, w: 1.6, h: 1.6, altText: "候補#2を6倍に拡大", objectName: "候補2" });
note(s, "出典：Riotは共有コードの公式な説明を出していないため、コミュニティの資料（Liquipedia など）による", 6.85);

// ---------------------------------------------------------------- 5 share code: key list
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "推薦スコア" });
s.addText("共有コードの読み方（2）キーの一覧", { placeholder: "title" });
table(s, [
  ["キー", "意味", "値の範囲", "初期値"],
  ["c", "色（番号）", "0〜8\n0 白、1 緑、2 黄緑、3 緑黄、4 黄、\n5 シアン、6 ピンク、7 赤、8 自由な色", "0（白）"],
  ["u", "自由な色（c;8 のとき）", "色コード（例：FF6782）", "—"],
  ["h／t／o", "アウトライン：あり・なし／太さ／不透明度", "0・1／1〜6／0〜1", "1／1／0.5"],
  ["d／z／a", "中心の点：あり・なし／大きさ／不透明度", "0・1／1〜6／0〜1", "0／2／1"],
  ["0b／0t／0l／0o／0a", "内側の線：あり・なし／太さ／長さ／ギャップ／不透明度", "0・1／0〜10／0〜20／0〜20／0〜1", "1／2／6／3／0.8"],
  ["1b／1t／1l／1o／1a", "外側の線：同じ順", "0・1／0〜10／0〜20／0〜40／0〜1", "1／2／2／10／0.35"],
  ["0g・0v（1g・1v）", "縦の線の長さを横と別にする（g;1 のとき v が縦の長さ）", "0・1／0〜20", "0／横と同じ"],
  ["f、0f・0m、1f・1m など", "撃つ・動くと線が広がる・薄くなる設定", "0・1（倍率 0s・0e などは 0〜3）", "使わない（止まった形だけ描く）"],
  ["m・b など", "意味がはっきりしない（形には関係しない）", "—", "読み飛ばす"],
], [2.4, 4.4, 3.5, 1.8], { y: 1.4, fontSize: 13, name: "キーの表" });
note(s, "0 で始まるキー ＝ 内側の線、1 で始まるキー ＝ 外側の線。範囲と初期値はコミュニティの資料による", 6.85);

// ---------------------------------------------------------------- 6 F removed: draw exactly
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "推薦スコア" });
s.addText("出典の確かさ(F)をなくし、共有コードどおりに描く", { placeholder: "title" });
text(s, [
  ["ご指摘", "VALORANTのコードを使うなら、再現は「絶対」。他のFPSも対象なら、省くには事実の根拠が必要"],
  ["調べたこと", "中心の点は他のFPSにもある：CS2 の cl_crosshairdot、Overwatch 2 のドットの大きさ・不透明度→「多くのFPSに中心の点がない」とは言えない"],
  ["分かったこと", "描画の部分（Python・Unity とも）は中心の点と外側の線をすでに描ける。省いていたのは、候補を7つの設定値にまとめていたため"],
  ["対応（案）", "候補は共有コードどおりに描く → 15個すべて元の形になる → F は不要なのでスコアから外す"],
  ["注意", "#8 のコードは最後が「1b;」で値が欠けている（外側の線の有無が不明）→ 出典を確かめる"],
], 0.6, 1.4, 6.6, 5.4, 15, "Fの説明");
s.addText("これまで", { x: 8.75, y: 1.3, w: 1.5, h: 0.3, fontSize: 13, bold: true, align: "center", isTextBox: true, color: C.text1, margin: 0, objectName: "見出し1" });
s.addText("コードどおり", { x: 10.45, y: 1.3, w: 1.5, h: 0.3, fontSize: 13, bold: true, align: "center", isTextBox: true, color: C.text1, margin: 0, objectName: "見出し2" });
[[20, "#20", "中心の点は線の下に隠れ、見た目は同じ"],
 [8, "#8", "うすい外側の線が消えていた"],
 [19, "#19", "中心の点と外側の線を省いたので、形が大きく違う"]].forEach(([id, label, desc], i) => {
  const y = 1.7 + i * 1.72;
  s.addText([{ text: label, options: { bold: true, breakLine: true } }, { text: desc }],
    { x: 7.4, y, w: 1.3, h: 1.5, fontSize: 12, color: C.text1, valign: "middle", isTextBox: true, margin: 0, objectName: "説明" + id });
  s.addImage({ path: FIG + `shape_ours_${id}.png`, x: 8.75, y, w: 1.5, h: 1.5, altText: `${label}これまでの形`, objectName: `これまで${id}` });
  s.addImage({ path: FIG + `shape_original_${id}.png`, x: 10.45, y, w: 1.5, h: 1.5, altText: `${label}コードどおりの形`, objectName: `コードどおり${id}` });
});
note(s, "図は6倍に拡大。背景は2Dの実験の背景色", 6.85);

// ---------------------------------------------------------------- 7 new V/P/O
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "推薦スコア" });
s.addText("V・P・Oの定義を見直す（案）", { placeholder: "title" });
text(s, [
  ["ご指摘のとおり", "今の式は3つとも「小さく・細い」ものを高くする。V は色の差だけで、ほぼ「コントラスト」（暗い背景では15個中8個が V ＝ 1.00）"],
  ["新しい考え方", "3つとも、画面に描かれたクロスヘアの画素から計算する（どのゲームのクロスヘアでも同じ式で計算できる）"],
  ["V 見えやすさ", "クロスヘアが壁の上でどれだけ見えるか ＝ 色の差 × 面積（ご提案の V(長さ, 太さ, …, 背景の色) の形）"],
  ["", "S ＝ すべての画素の (CR − 1) の合計（背景 ＝ ミニゲームの壁の色）。V ＝ S ÷ (S ＋ 標準クロスヘアの S)。標準 ＝ 0.5", 1],
  ["O 隠しにくさ", "1 − 敵の標的の円のうち、クロスヘアが覆う割合。標的の大きさは3つのゲーム（A 21、B 12、C 32ピクセル）の平均"],
  ["", "線が長い・太い・アウトラインありほど V は上がり、O は下がる（逆向き）", 1],
  ["P 中心の分かりやすさ", "1 − (中心にいちばん近い線までの距離 ＋ 太さ ÷ 2) ÷ 12。中心の点があれば、距離 0・点の大きさの半分で計算"],
  ["", "ギャップが小さいほど P は上がるが、小さい標的を覆いやすく O は下がる（逆向き）", 1],
  ["ねらい", "項目どうしが逆向きになるので、重み（苦手さ）によって推薦が変わる"],
], 0.6, 1.4, 12.1, 5.45, 15, "新しい定義");

// ---------------------------------------------------------------- 8 trial with the new formulas
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "推薦スコア" });
s.addText("新しい式での試算", { placeholder: "title" });
const WALLS = [[13, "標準 #13"], [2, "#2"], [8, "#8"], [18, "#18"], [11, "#11"], [10, "#10"]];
WALLS.forEach(([id, label], i) => {
  s.addImage({ path: FIG + `wall_${id}.png`, x: 2.75 + i * 1.65 + 0.15, y: 1.3, w: 1.3, h: 1.3, altText: label + "を壁の色の上に表示",
    objectName: "壁" + id });
});
table(s, [
  ["", ...WALLS.map(([, label]) => label)],
  ["今の V（暗い背景）", "1.00", "1.00", "1.00", "0.52", "0.65", "0.17"],
  ["新しい V（壁の色）", "0.50", "0.05", "0.03", "0.17", "0.89", "0.99"],
  ["新しい O", "0.71", "0.88", "0.96", "0.94", "0.29", "0.00"],
  ["新しい P", "0.67", "0.92", "0.96", "0.96", "0.58", "0.75"],
], [2.15, 1.65, 1.65, 1.65, 1.65, 1.65, 1.65], { y: 2.7, fontSize: 13, name: "試算の表" });
text(s, [
  ["白・アウトラインなし", "明るい壁ではほとんど見えない（V 0.03〜0.05）。前回は暗い背景で計算したので V ＝ 1.00 だった"],
  ["重みで上位が変わる", "V 重視 → #18, #19, #7　O 重視 → #8, #18, #20　P 重視 → #18, #8, #12（前回はどの重みでも #8 が1位）"],
  ["新しい問題と対策", "足し算なので、敵を全部隠す #10（O ＝ 0）も V が高いと上位に入る → Bの頭の半分以上を隠すもの（#9・#10・#11）は候補から外す"],
], 0.6, 4.75, 12.1, 2.1, 14, "試算の説明");
note(s, "図：壁の色の上にBの頭（直径12ピクセル、青）を置き、6倍に拡大。重視 ＝ その項目の重み1、ほかは0.1", 6.85);

// ---------------------------------------------------------------- 9 game - measure - weight
pres.addSection({ title: "ミニゲーム" });
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "ミニゲーム" });
s.addText("ミニゲームで測る値と、重みとの対応", { placeholder: "title" });
table(s, [
  ["ゲーム", "主に効く設定", "主な値", "ほかに記録する値", "重み（苦手さ）"],
  ["A L字路の角", "V 見えやすさ", "e クリック誤差比", "命中、反応時間、生存", "wV ＝ e_A（上限1）"],
  ["B T字路", "O 隠しにくさ", "h 命中率", "各ショットの誤差、切り替え時間、生存", "wO ＝ 1 − h_B"],
  ["C 横に動く敵", "P 中心の分かりやすさ", "r ターゲット上の時間割合", "平均のずれ、倒すまでの時間、生存", "wP ＝ 1 − r_C"],
], [1.9, 2.3, 2.7, 2.9, 2.3], { y: 1.4, fontSize: 14, name: "対応の表" });
text(s, [
  ["前回の「ミニゲームでも」", "2Dの3つの課題の代わりに、3つのミニゲームで e・h・r を測る、という意味"],
  ["A で r を測らない理由", "A は1発撃つだけで、敵を追い続ける動きがないため。e は撃った位置のずれ（1 ＝ 標的の円の端）"],
  ["e が大きい人", "ずれが大きい（苦手）という意味で、有利ではない。その人には、A で効く V（見えやすさ）を重視して推薦する"],
  ["ベースライン", "BL ＝ (e_A, h_B, r_C)：標準クロスヘアで3つのゲームを行って測る"],
  ["前回からの変更", "重みの元にする値を、そのゲームで効く設定に合わせた（前回：wP ＝ e、wV ＝ 1 − r、wO ＝ 1 − h）。前回 B は「P と O」、C は「V と O」としていたが、主に効くもの1つに絞った"],
], 0.6, 3.85, 12.1, 3.0, 14, "対応の説明");

// ---------------------------------------------------------------- 10 weight shape
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "ミニゲーム" });
s.addText("重みの形：線形か、非線形か", { placeholder: "title" });
text(s, [
  ["3つの形", "苦手さ x（0〜1）を重みにする形：線形 x、x²（苦手さが大きいときだけ強く効く）、1 − (1 − x)²（少しの苦手さでも効く。ご提案の 1 − r² は x ＝ 1 − r のときのこの形）"],
  ["試算のデータ", "開発者の試しプレイ（12/6、Unity、標準クロスヘア）：e_A ＝ 1.31 → x ＝ 1（上限）、h_B ＝ 0.38 → x ＝ 0.62、r_C ＝ 0.54 → x ＝ 0.46"],
], 0.6, 1.4, 12.1, 1.9, 15, "形の説明");
table(s, [
  ["形", "wV", "wO", "wP", "上位3つ"],
  ["線形 x", "1.00", "0.62", "0.46", "#18, #8, #2"],
  ["x²", "1.00", "0.38", "0.21", "#18, #8, #2"],
  ["1 − (1 − x)²", "1.00", "0.86", "0.71", "#18, #8, #2"],
], [3.0, 1.6, 1.6, 1.6, 4.3], { y: 2.75, fontSize: 14, name: "形の表" });
text(s, [
  ["分かったこと", "この例では、形を変えても上位3つは同じ。順位を大きく変えるのは、重みの形よりも V・P・O の定義（p.8）"],
  ["提案", "本実験の主な分析は線形で行う（仮定がいちばん少ない）。x² と 1 − (1 − x)² は、集めたデータで「スコアと改善量の相関」を比べる追加の分析にする"],
  ["理由", "データを見てから式を選ぶと、たまたま合う式を選んでしまうので、主な分析の式は実験の前に決めておく"],
], 0.6, 4.6, 12.1, 2.2, 15, "形の結論");

// ---------------------------------------------------------------- 11 why these scenes
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "ミニゲーム" });
s.addText("この3つの場面でクロスヘアの差が大きく出るか", { placeholder: "title" });
table(s, [
  ["場面", "どのFPSにもある状況", "クロスヘアで差が出る理由", "数字（画素の計算）"],
  ["A L字路の角", "角に照準を置いて、出てくる敵を待つ", "壁と床が明るい同じ色。白でアウトラインのないものは壁に溶け、照準の位置を見失う", "壁とのコントラスト比：\n白 2.0、黒い縁 10.6"],
  ["B T字路", "遠くの角から、顔だけ少し出す敵", "頭が小さいので、線やアウトラインが頭を隠し、当たっているか見えない", "頭（12ピクセル）を覆う割合：標準 46%、#8 6%"],
  ["C 横に動く敵", "横に動く敵を撃ち続ける", "中心が空いていると、敵の中心とのずれに気づきにくい", "P：ギャップ4 なら 0.58、中心の点ありなら 0.96"],
], [1.9, 2.7, 4.3, 3.2], { y: 1.4, fontSize: 13, name: "場面の表" });
text(s, [
  ["確かめ方", "1月の予備実験の前に、各ゲームで「その設定だけが違う」悪い・良いクロスヘアを比べる"],
  ["", "A：白・アウトラインなし ↔ 同じ形で黒いアウトラインあり", 1],
  ["", "B：太く長い（頭を覆う）↔ 細く短い　　C：ギャップ大 ↔ ギャップ 0", 1],
  ["基準", "差が試行ごとのばらつきより十分大きいこと（効果量 d が 0.8 以上を目安）。小さければ、場面（色・距離・標的の大きさ）を調整してやり直す"],
  ["今の根拠", "理屈と画素の計算だけ。差が大きいかどうかは、この確認の結果で示す"],
], 0.6, 3.75, 12.1, 3.1, 15, "確かめ方");

// ---------------------------------------------------------------- 12 fire-back time
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "ミニゲーム" });
s.addText("撃ち返すまでの時間：固定にする理由と決め方", { placeholder: "title" });
s.addText("今の値（A 0.6秒、B 1.5秒、C 3秒）は仮で、根拠はまだない。開発者の試しプレイ（12/6、標準クロスヘア、各約10回）：",
  { x: 0.6, y: 1.35, w: 12.1, h: 0.4, fontSize: 15, color: C.text1, isTextBox: true, margin: 0, objectName: "今の値" });
table(s, [
  ["ゲーム", "撃つ・倒すまで（中央値）", "主な値", "生存率"],
  ["A L字路の角", "反応 0.20秒、撃つまで 0.39秒", "e ＝ 1.31（命中 2/10）", "20%"],
  ["B T字路", "1人目 0.70秒、2人目まで さらに 0.61秒", "h ＝ 0.38", "20%"],
  ["C 横に動く敵", "合計1.2秒あてるまで 1.9〜2.6秒", "r ＝ 0.54", "100%"],
], [2.4, 4.6, 3.2, 1.9], { y: 1.8, fontSize: 14, name: "試しプレイの表" });
text(s, [
  ["分かったこと", "A・B は生存率が低すぎ、C は全部生存（3秒は長すぎ）。0% や 100% に近いと、クロスヘアを変えても差が見えない"],
  ["固定にする理由", "全員・全条件で同じ時間なら、生存率の差はクロスヘアの違いだけによる。試行ごとに変えると偶然のばらつきが増えるので、試行の数を増やす必要がある"],
  ["決め方", "予備実験で、標準クロスヘアの生存率が 50% 前後になる時間を選び、本実験では変えない（A の 0.6秒は、反応 0.2秒 ＋ 照準を動かす 0.2秒 に余裕を足した仮の値）"],
  ["別の案", "人ごとに決める（最初の測定で 50% になる時間）。比べるのは同じ人の中なので使える。手順が増えるので、予備実験で人による差が大きい場合に使う"],
  ["見つかった問題", "C は15回中9回が「敵が動く前に照準が動いた」で無効になった → 判定を見直す"],
], 0.6, 3.5, 12.1, 3.35, 14, "時間の説明");

// ---------------------------------------------------------------- 13 validation + explanation
pres.addSection({ title: "検証" });
content("検証", "推薦したクロスヘアの検証方法（メールのご質問）", [
  ["主な検証", "ミニゲームの中で行う。場面・敵の動き・回数を全員同じにできるため"],
  ["", "同じ人が、標準・推薦・ランダムのクロスヘアで3つのゲームを行う（順番は6通りで入れ替える）", 1],
  ["", "比べる値：e（A）、h（B）、r（C）と、3つのゲームの生存率。改善量 ＝ 標準 − 候補（良くなった方を正にする）", 1],
  ["", "問い：推薦の改善量はランダムより大きいか。スコアが高い候補ほど改善量が大きいか", 1],
  ["実際のゲーム", "主な検証にはしない。相手・味方・マップで結果が大きく変わり、照準の細かいデータも取れない（試合の記録はキル数などだけ）"],
  ["", "補助として：VALORANT の射撃場で、同じ練習を推薦と標準で交互に（ABAB）行い、倒した数とヘッドショット率を比べる（数名、参考の結果）", 1],
  ["推薦するときの説明（相談4）", "システムでは「標準との違い」を短く出す（例：中心の点あり・線が短い・緑・アウトラインあり）"],
  ["", "ただし実験中は、どれが推薦かを参加者に伝えない。伝えると期待で結果が変わるため（ランダム候補と区別できないようにする）", 1],
]);

// ---------------------------------------------------------------- 14 questions
pres.addSection({ title: "相談" });
content("相談", "相談したいこと", [
  ["1. V・P・O", "画素とゲームの壁の色から計算する新しい定義と、Bの頭の半分以上を隠す候補を外すルールでよいか"],
  ["2. 候補の描き方", "共有コードどおりに描き（中心の点・外側の線も）、F をなくす案でよいか"],
  ["3. ゲームと重み", "A → V、B → O、C → P の対応（重み ＝ そのゲームでの苦手さ）でよいか"],
  ["4. 重みの形", "本実験は線形で行い、非線形（x²、1 − (1 − x)²）は追加の分析にする案でよいか"],
  ["5. 撃ち返す時間", "予備実験で「標準クロスヘアの生存率が 50% 前後」になる値に決め、固定する案でよいか"],
  ["6. 検証", "主にミニゲームで行い、実際のゲームは補助（参考）にする案でよいか"],
]);

pres.writeFile({ fileName: OUT }).then(() => applyTheme(OUT, THEME)).then(() => console.log("saved", OUT));
