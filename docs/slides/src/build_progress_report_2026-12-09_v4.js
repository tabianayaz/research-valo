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
// v4 = v3 + the user's hand edits made in PowerPoint on 12/6 (plan slide removed, date/name line removed
// from the title slide) + slide 10 with the in-game screenshots + per-game fire-back times (A 0.6 / B 1.5 / C 3 s).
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

// ---------------------------------------------------------------- v3 content (answers the v2 comments + the email)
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
  ["クロスヘアの設定は図がないと分かりにくい", "各部の名前を図で説明", "3"],
  ["見やすさ・P・Oは具体例がないと判断できない", "点数が高い例と低い例を図で比較", "4"],
  ["出典の確かさ(F)が分からない", "共有コードの説明。スコアから外す提案", "5"],
  ["重みが2段階しかない。連続値にすべきでは", "測定値をそのまま重みにする案と、その試算", "6–7"],
  ["ベースラインはBL＝{3つの値}か。r・hの定義は", "BL＝(e, r, h)と、それぞれの定義", "8"],
  ["メール：3種類のミニゲーム（T字路・L字路など）", "3つの場面の案、Unityで作った画面、共通のルール", "9–11"],
  ["提案型の論文は提案手法を説明する", "提案型の2本を書き直し", "12"],
], [5.3, 5.6, 1.2], { name: "対応の表" });

// ---------------------------------------------------------------- 3 anatomy
pres.addSection({ title: "推薦スコア" });
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "推薦スコア" });
s.addText("クロスヘアの各部の名前", { placeholder: "title" });
const IX = 0.8, IY = 1.45, IS = 5.2, K = IS / 640;   // image 640 px -> 5.2 in
s.addImage({ path: FIG + "anatomy.png", x: IX, y: IY, w: IS, h: IS, altText: "標準クロスヘアを16倍に拡大した図",
  objectName: "クロスヘアの図" });
const P = (px) => px * K;
marker(s, 1, IX + P(320), IY + P(320));                                  // gap: empty centre
line(s, IX + P(368), IY + P(372), IX + P(464), IY + P(372), "長さの線");   // under right arm
marker(s, 2, IX + P(416), IY + P(400));
line(s, IX + P(494), IY + P(304), IX + P(494), IY + P(336), "太さの線");   // right of right arm
marker(s, 3, IX + P(526), IY + P(320));
line(s, IX + P(230), IY + P(200), IX + P(288), IY + P(200), "アウトラインの線", true);
marker(s, 4, IX + P(205), IY + P(200));
text(s, [
  ["① ギャップ", "中心から線までの空き（例：3）"],
  ["② 線の長さ", "1本の線の長さ（例：6）"],
  ["③ 太さ", "線の太さ（例：2）"],
  ["④ アウトライン", "線のまわりの黒い縁。あり／なしと太さ（例：あり、1）"],
  ["色・不透明度", "線の色と濃さ（例：白、80%）"],
], 6.5, 1.6, 6.3, 4.2, 18, "各部の説明");
note(s, "図は標準クロスヘア（ベースラインで使うもの）を16倍に拡大。単位は設定値1 ＝ 1ピクセル", 6.85);

// ---------------------------------------------------------------- 4 V/P/O examples
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "推薦スコア" });
s.addText("見やすさ(V)・P・Oの具体例", { placeholder: "title" });
const rowsVPO = [
  ["V 見やすさ", "背景と色の差が大きいほど高い", [2, "#2\n白", "V ＝ 1.00"], [6, "#6\n赤", "V ＝ 0.14"]],
  ["P 中心の分かりやすさ", "ギャップが小さく、線が細いほど高い", [8, "#8\nギャップ0・太さ1", "P ＝ 0.96"], [5, "#5\nギャップ4・太さ2", "P ＝ 0.58"]],
  ["O 隠しにくさ", "全体が小さいほど高い（ターゲットを隠さない）", [18, "#18\n長さ1", "O ＝ 0.93"], [11, "#11\n長さ10\nアウトライン3", "O ＝ 0.57"]],
];
s.addText("高い例", { x: 6.0, y: 1.3, w: 3.2, h: 0.35, fontSize: 14, bold: true, align: "center", isTextBox: true, color: C.text1, margin: 0, objectName: "見出し高" });
s.addText("低い例", { x: 9.5, y: 1.3, w: 3.2, h: 0.35, fontSize: 14, bold: true, align: "center", isTextBox: true, color: C.text1, margin: 0, objectName: "見出し低" });
rowsVPO.forEach(([name, desc, hi, lo], i) => {
  const y = 1.7 + i * 1.72;
  text(s, [[name, ""], ["", desc]], 0.6, y + 0.25, 5.2, 1.2, 16, "項目" + i);
  [[hi, 6.0], [lo, 9.5]].forEach(([[id, label, value], x]) => {
    s.addImage({ path: FIG + `candidate_${id}.png`, x, y, w: 1.45, h: 1.45, altText: label, objectName: "候補" + id });
    s.addText([{ text: label, options: { breakLine: true } }, { text: value, options: { bold: true } }],
      { x: x + 1.5, y: y + 0.3, w: 1.75, h: 0.9, fontSize: 13, color: C.text1, valign: "middle", isTextBox: true,
        margin: 0, objectName: "説明" + id });
  });
});
note(s, "図は6倍に拡大。背景は実験の背景色（灰色）", 6.85);

// ---------------------------------------------------------------- 5 F
content("推薦スコア", "出典の確かさ(F)とは", [
  ["共有コード", "VALORANTでクロスヘアの設定を人と共有するための文字列"],
  ["例（候補#2）", "0;P;h;0;f;0;0l;4;0o;0;0a;1;0f;0;1b;0"],
  ["", "0l;4 ＝ 線の長さ4、0o;0 ＝ ギャップ0、0a;1 ＝ 不透明度100%、h;0 ＝ アウトラインなし", 1],
  ["「再現」の意味", "コードを読み取り、アプリで同じ形を描けるか（数字の類似度ではない）"],
  ["正確（F ＝ 1.0）と近似（F ＝ 0.6）", "アプリは「4本の線＋アウトライン」だけを描く。中心の点や外側の線は描けないので省く"],
  ["", "例：#20は中心の点を省略、#8は外側の線を省略（15個中10個が近似）", 1],
  ["問題", "Fは「アプリがどれだけ正確に描けたか」で、プレイヤーの使いやすさとは関係がない"],
  ["提案", "Fはスコアから外す。近似した候補があることは研究の限界として書く"],
]);

// ---------------------------------------------------------------- 6 continuous weights
content("推薦スコア", "重みを連続値にする（提案）", [
  ["考え方", "プレイヤーが苦手なところほど、その項目の重みを大きくする"],
  ["wP ＝ e", "クリック誤差比の平均（1が上限）→ 中心からずれる人ほどPを重視"],
  ["wV ＝ 1 − r", "ターゲットから外れていた時間の割合 → 外れやすい人ほど見やすさを重視"],
  ["wO ＝ 1 − h", "外した割合 → 外しやすい人ほど、ターゲットを隠さないものを重視"],
  ["式", "S ＝ (wV×V ＋ wP×P ＋ wO×O) ÷ (wV ＋ wP ＋ wO)　（Fは外す）"],
  ["しきい値のルール", "なくす。重みは測定値から直接決まるので、0.6でも0.9でも違う値になる"],
]);

// ---------------------------------------------------------------- 7 trial calculation
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "推薦スコア" });
s.addText("試算して分かったこと", { placeholder: "title" });
table(s, [
  ["データ", "e, r, h", "重み wV, wP, wO", "上位3つ"],
  ["開発者自身のテスト測定", "0.54, 0.45, 0.47", "0.55, 0.54, 0.53", "#8, #20, #2"],
  ["テスト用データ（値が良い例）", "0.35, 0.97, 0.97", "0.03, 0.35, 0.03", "#8, #18, #2"],
], [4.1, 2.6, 2.9, 2.5], { y: 1.45, name: "試算の表" });
text(s, [
  ["分かったこと", "重みが大きく違っても、上位はほぼ同じ（どちらも#8が1位）"],
  ["原因", "V・P・Oがどれも「白く・小さく・細い」ものを高くするので、重みを変えても順位が変わらない"],
  ["改善案1", "Vに線の長さと太さも入れる：大きく太いほど見やすいが、Oは下がる → 項目どうしが対立し、重みで順位が変わる"],
  ["改善案2", "Vの背景色を、ミニゲームの壁・床の色にする → 場面によって見やすい色が変わる"],
], 0.6, 2.95, 12.1, 3.6, 17, "試算の説明");

// ---------------------------------------------------------------- 8 baseline
pres.addSection({ title: "測る値" });
content("測る値", "ベースラインと測る値の定義", [
  ["ベースライン", "BL ＝ (e, r, h)　3つの値の組（ご指摘のとおり）"],
  ["e クリック誤差比（Flick）", "クリック位置と中心の距離 ÷ ターゲット半径。全試行の平均（0 ＝ 中心、1 ＝ 端）"],
  ["r ターゲット上の時間割合（Tracking）", "照準がターゲットの円の中にあった時間 ÷ 1試行の時間。全試行の平均"],
  ["h 命中率（Switching）", "命中したターゲットの数 ÷ 出たターゲットの数（時間切れは外れ）"],
  ["例", "開発者自身のテスト測定：BL ＝ (0.54, 0.45, 0.47)"],
  ["ミニゲームでも", "同じ3種類の値を測る（L字路 → e、横に動く敵 → r、T字路 → h）。それに生存率を加える"],
]);

// ---------------------------------------------------------------- 9 mini-games
pres.addSection({ title: "ミニゲーム" });
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "ミニゲーム" });
s.addText("3つのミニゲームの案（上から見た図）", { placeholder: "title" });
const PW = 3.8, PH = 2.5, PY = 1.4;
function panel(x0, walls, player, enemies, extra, name) {
  s.addShape(pres.ShapeType.rect, { x: x0, y: PY, w: PW, h: PH, fill: { color: "D9D6CF" },
    line: { color: HEX.dk1, width: 1 }, objectName: name + "床" });
  walls.forEach(([x, y, w, h], i) => s.addShape(pres.ShapeType.rect, { x: x0 + x, y: PY + y, w, h,
    fill: { color: "BDB8AE" }, line: { color: "BDB8AE", width: 0.5 }, objectName: name + "壁" + i }));
  s.addText("自分", { x: x0 + player[0] - 0.28, y: PY + player[1] - 0.28, w: 0.56, h: 0.56, shape: pres.ShapeType.ellipse,
    fill: { color: HEX.dk1 }, color: "FFFFFF", fontSize: 11, bold: true, align: "center", valign: "middle",
    margin: 0, isTextBox: true, objectName: name + "自分" });
  enemies.forEach(([x, y], i) => s.addText("敵", { x: x0 + x - 0.22, y: PY + y - 0.22, w: 0.44, h: 0.44,
    shape: pres.ShapeType.ellipse, fill: { color: ENEMY }, color: "FFFFFF", fontSize: 11, bold: true,
    align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: name + "敵" + i }));
  extra(x0);
}
// A: L-shaped corner, walls and floor nearly the same colour
panel(0.6, [[0, 0, 1.2, PH], [1.2, 0, 2.6, 0.3], [2.0, 0.9, 1.8, 1.6]], [1.6, 2.1], [[3.3, 0.6]],
  (x0) => { line(s, x0 + 3.0, PY + 0.6, x0 + 2.35, PY + 0.6, "A敵の動き", "enemy"); }, "A");
// B: T-junction, small enemies far left / right
panel(4.75, [[0, 0, PW, 0.3], [0, 0.9, 1.5, 1.6], [2.3, 0.9, 1.5, 1.6]], [1.9, 2.1], [[0.35, 0.6], [3.45, 0.6]],
  (x0) => { line(s, x0 + 1.75, PY + 1.85, x0 + 0.65, PY + 0.75, "B視線左", true);
    line(s, x0 + 2.05, PY + 1.85, x0 + 3.15, PY + 0.75, "B視線右", true); }, "B");
// C: open area with pillars, enemy strafing left and right
panel(8.9, [[0.4, 1.3, 0.3, 0.3], [3.0, 1.1, 0.3, 0.3], [1.4, 1.6, 0.25, 0.25], [2.4, 0.2, 0.3, 0.3]], [1.9, 2.1], [[1.9, 0.75]],
  (x0) => { line(s, x0 + 1.55, PY + 0.75, x0 + 0.7, PY + 0.75, "C左", "enemy");
    line(s, x0 + 2.25, PY + 0.75, x0 + 3.1, PY + 0.75, "C右", "enemy"); }, "C");
const games = [
  ["A L字路の角", [["状況", "角から出てくる敵を待って撃つ。壁と床がほぼ同じ色"],
    ["大事な設定", "V（色・アウトライン）"], ["測る値", "反応時間、e、生存率"]]],
  ["B T字路", [["状況", "遠くの左右どちらかに、頭だけ出た小さな敵が出る"],
    ["大事な設定", "P（ギャップ・太さ）とO（線の長さ）"], ["測る値", "h、倒すまでの時間、生存率"]]],
  ["C 横に動く敵", [["状況", "柱のある場所で、左右に動く敵を照準で追って撃つ"],
    ["大事な設定", "V（見やすさ）とO（隠しにくさ）"], ["測る値", "r、命中率、生存率"]]],
];
games.forEach(([title, rows], i) => {
  const x = 0.6 + i * 4.15;
  s.addText(title, { x, y: 4.0, w: PW, h: 0.4, fontSize: 17, bold: true, color: C.text1, isTextBox: true,
    margin: 0, objectName: "ゲーム名" + i });
  text(s, rows, x, 4.45, PW, 2.4, 14, "ゲーム説明" + i);
});

// ---------------------------------------------------------------- 10 in-game screenshots (Unity)
// Images: docs/slides/src/crop_game_views.py (crop of the Unity preview images around the crosshair).
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "ミニゲーム" });
s.addText("Unityで作ったゲームの画面（プレイヤーから見た画面）", { placeholder: "title" });
const shots = [
  ["A", "A L字路の角", "突き当たりの角から敵が出てくる。壁と床がほぼ同じ色"],
  ["B", "B T字路", "遠くの左右に、頭だけ出た小さな敵"],
  ["C", "C 横に動く敵", "柱が並ぶ場所を、敵が左右に動く"],
];
shots.forEach(([id, title, desc], i) => {
  const x = 0.6 + i * 4.15;
  s.addImage({ path: FIG + `game${id}_slide.png`, x, y: 1.4, w: PW, h: PW * 9 / 16,
    altText: `ゲーム${id}の画面。中央にクロスヘアと敵`, objectName: `ゲーム${id}の画面` });
  s.addText([{ text: title, options: { bold: true, fontSize: 17, breakLine: true } },
             { text: desc, options: { fontSize: 14 } }],
    { x, y: 3.7, w: PW, h: 0.95, color: C.text1, valign: "top", isTextBox: true, margin: 0,
      objectName: "画面の説明" + id });
});
text(s, [
  ["できていること", "3つとも遊べる。それぞれの値（A → e、B → h、C → r）と生存率を記録し、Pythonの試作と同じ形式で書き出す"],
  ["確認したこと", "クロスヘアの描画はPythonの試作と同じ（41パターンで画素まで一致）。記録した値もPythonの計算と一致。自分で遊んで操作に問題なし"],
  ["これから", "敵の大きさ・撃ち返す時間などの値は仮。最初の確認（見にくい／見やすいクロスヘアで差が出るか）をこの画面で行う"],
], 0.6, 4.85, 12.1, 2.05, 14, "現状");

// ---------------------------------------------------------------- 11 rules
content("ミニゲーム", "ミニゲームの共通ルールと注意点", [
  ["生存率", "敵は姿が見えてから一定時間（仮：Aは0.6秒、Bは1.5秒、Cは3秒）で撃ち返す。その前に倒せたら生存。生存率 ＝ 生存した回数 ÷ 交戦の回数"],
  ["FPS全般の場面", "特定のマップではなく、角・T字路・横に動く敵という、どのFPSにもある状況にする"],
  ["行う順番", "同じ人が、標準・推薦候補・ランダム候補のクロスヘアで3つのゲームを行う"],
  ["作り方", "Unityの3Dで作る。3つとも最初の版ができている（前のページ）"],
  ["最初の確認", "わざと見にくいクロスヘア（壁と同じ色など）と見やすいクロスヘアで、値に大きな差が出るかを先に確かめる"],
  ["", "差が出なければ、場面（色・距離・敵の大きさ）を調整してからスコアの検証に進む", 1],
]);

// ---------------------------------------------------------------- 12 related work (proposal type)
pres.addSection({ title: "関連研究" });
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "関連研究" });
s.addText("関連研究：提案型の論文（提案手法）", { placeholder: "title" });
table(s, [
  ["論文", "目的", "提案手法", "評価と結果"],
  ["Koyama, Sato, Goto (2020)\nSequential Gallery\nACM TOG 39(4)",
   "パラメータが多い見た目の調整（写真の色調整など）を、初心者でも効率よく決められるようにする",
   "多くのパラメータの探索を「2次元の平面の中から1つ選ぶ」小さな作業の繰り返しにする。ベイズ最適化で次の平面を決め、その平面の選択肢を格子状のギャラリーで見せて選ばせる",
   "人工的な関数の実験で、比較手法より少ない回数で満足できる解に到達。写真補正の予備的なユーザ実験で、初心者も作業を完了できた"],
  ["Yoon et al. (2025)\nIJHCS 199",
   "FPSの照準・射撃行動を計算モデルで説明・予測する",
   "計算論的合理性に基づくモデル。①知覚（ターゲット位置の推定）②判断（いつ撃つか）③運動（マウスの動かし方）を1つのモデルで再現し、パラメータを実データに合わせる",
   "プロ10名・アマチュア10名のデータで、既存モデルより正確に行動を再現。プロとアマで知覚の正確さや、速さと正確さの使い分けが違った"],
], [2.5, 2.7, 3.9, 3.0], { y: 1.45, fontSize: 13, name: "提案型の表" });
note(s, "本研究との関係：候補を見せて選ばせる方式（Koyama）。照準を知覚・判断・運動に分ける考え方 → 測る値を選ぶ根拠（Yoon）", 4.6);
note(s, "その他の5本（Gajos、Rogers、Kim、Einhäuser、Shen）は実験・調査型なので、前回のとおり「方法」で説明", 5.1);

// ---------------------------------------------------------------- 13 questions
// (v3's plan slide was removed by the user in PowerPoint on 12/6; the schedule stays in docs/research_plan.md)
pres.addSection({ title: "今後の計画" });
content("今後の計画", "相談したいこと", [
  ["1. ミニゲームの場面", "L字路の角・T字路・横に動く敵、の3つでよいか"],
  ["2. 生存率", "「撃ち返されるまでの時間」はゲームごとに固定（仮：Aは0.6秒、Bは1.5秒、Cは3秒）でよいか"],
  ["3. 重み", "苦手さ（e、1 − r、1 − h）をそのまま重みにする案でよいか"],
  ["4. 出典の確かさ(F)", "スコアから外してよいか"],
  ["5. 見やすさ(V)", "線の長さ・太さを入れ、背景色をゲームの壁・床の色にする案でよいか"],
]);

pres.writeFile({ fileName: OUT }).then(() => applyTheme(OUT, THEME)).then(() => console.log("saved", OUT));
