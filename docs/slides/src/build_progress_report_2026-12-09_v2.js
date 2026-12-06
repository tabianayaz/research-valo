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

// ---------------------------------------------------------------- v2 content (revised after the professor's 12/9 comments)
// Order he asked for: score definition first, terms with a number each, related work as
// purpose / method / results, then only a short plan and questions he can decide now.
// Score numbers come from app/recommendation/engine.py + app/config/research_parameters.json
// (default weights, experiment background #3C4146, 1 unit = 1 px).

function table(s, rows, colW, opts = {}) {
  const head = (t) => ({ text: t, options: { bold: true, fill: { color: HEX.lt2 } } });
  s.addTable([rows[0].map(head), ...rows.slice(1)], {
    x: 0.6, y: opts.y || 1.45, w: 12.1, colW, fontSize: opts.fontSize || 14, color: C.text1, valign: "middle",
    border: { type: "solid", pt: 1, color: HEX.accent4 }, margin: 0.07, objectName: opts.name || "表",
  });
}
function note(s, text, y) {
  s.addText(text, { x: 0.6, y, w: 12.1, h: 0.45, fontSize: 14, color: C.text2, isTextBox: true,
    objectName: "補足", margin: 0 });
}

// ---------------------------------------------------------------- 1 title
pres.addSection({ title: "表紙" });
let s = pres.addSlide({ masterName: "TITLE", sectionTitle: "表紙" });
s.addText("研究進捗報告（修正版）", { placeholder: "title" });
s.addText([
  { text: "FPS初級者の照準操作支援を目的としたプレイデータ分析に基づく", options: { breakLine: true } },
  { text: "クロスヘア推薦システムに関する研究", options: { breakLine: true } },
  { text: " ", options: { breakLine: true } },
  { text: DATE + "　Ayaz" },
], { placeholder: "body" });

// ---------------------------------------------------------------- 2 structure
pres.addSection({ title: "推薦スコアの定義" });
content("推薦スコアの定義", "前回のご指摘と今回の内容", [
  ["前回のご指摘", "定義が決まっていないのに、実験やシステムの話を先にしていた"],
  ["今回の内容", "定義を先に説明します"],
  ["", "① 推薦スコアの定義（式・計算例・今の問題点）", 1],
  ["", "② 用語の定義（数値の例つき）", 1],
  ["", "③ 関連研究（目的・方法・結果）", 1],
  ["", "④ 今後の計画（簡単に）と、スコアの定義について相談したいこと", 1],
  ["使わない言葉", "「適性」「成績」は意味があいまいなので使いません"],
]);

// ---------------------------------------------------------------- 3 what the score is
content("推薦スコアの定義", "推薦スコアとは", [
  ["推薦スコア", "候補のクロスヘア1つ1つにつける0〜1の点数。高いほど推薦する"],
  ["候補", "VALORANTの共有コードから集めたクロスヘア15個"],
  ["使い方", "点数の高い順に並べ、上位3つをプレイヤーに推薦する"],
  ["入力①：クロスヘアの設定", "色・線の長さ・太さ・中心の空き（ギャップ）・アウトライン・不透明度"],
  ["入力②：プレイヤーの測定結果", "3つのタスクの測る値。点数の「重み」を変えるだけに使う（p.6）"],
]);

// ---------------------------------------------------------------- 4 formula
content("推薦スコアの定義", "推薦スコアの式", [
  ["式", "S ＝ (wV×V ＋ wP×P ＋ wO×O ＋ wF×F) ÷ (wV ＋ wP ＋ wO ＋ wF)　（4項目の加重平均）"],
  ["V 見やすさ", "背景とのコントラスト比から計算：(コントラスト比 − 1) ÷ 6（1を超えたら1）"],
  ["P 中心の分かりやすさ", "1 − (ギャップ ＋ 太さ ÷ 2) ÷ 12　→ 中心の空きが小さく、線が細いほど高い"],
  ["O ターゲットの隠しにくさ", "1 − (ギャップ ＋ 線の長さ ＋ アウトライン) ÷ 30　→ 小さいほど高い"],
  ["F 出典の確かさ", "共有コードを正確に再現できた候補は1.0、近似した候補は0.6"],
  ["重みの初期値", "wV ＝ wP ＝ wO ＝ 1、wF ＝ 0.5"],
  ["範囲と単位", "4項目とも0〜1（0未満は0）。長さの単位はピクセル（設定値1 ＝ 1px）"],
]);

// ---------------------------------------------------------------- 5 worked example
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "推薦スコアの定義" });
s.addText("計算例：候補#2", { placeholder: "title" });
note(s, "設定：白、線の長さ4、太さ2、ギャップ0、アウトラインなし、不透明度100%、出典は正確に再現", 1.4);
table(s, [
  ["項目", "計算", "値"],
  ["V 見やすさ", "コントラスト比10.3 → (10.3 − 1) ÷ 6 ＝ 1.55 → 上限の1.0", "1.000"],
  ["P 中心の分かりやすさ", "1 − (0 ＋ 2 ÷ 2) ÷ 12", "0.917"],
  ["O ターゲットの隠しにくさ", "1 − (0 ＋ 4 ＋ 0) ÷ 30", "0.867"],
  ["F 出典の確かさ", "正確に再現", "1.000"],
  ["推薦スコア S", "(1.000 ＋ 0.917 ＋ 0.867 ＋ 0.5 × 1.000) ÷ 3.5", "0.938（15個中1位）"],
], [3.3, 6.3, 2.5], { y: 2.0, name: "計算例の表" });
note(s, "比べると：候補#10（黒、線の長さ20、太さ10、ギャップ10、アウトライン6）は S ＝ 0.135（最下位）", 4.75);

// ---------------------------------------------------------------- 6 rules
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "推薦スコアの定義" });
s.addText("プレイヤーの測定結果で重みを変える", { placeholder: "title" });
table(s, [
  ["条件（最初の測定の結果）", "変える重み", "考え方"],
  ["Flick：クリック誤差比の平均 ＞ 0.5", "wP ＋1.0", "中心からずれる人には、中心が分かりやすいものを"],
  ["Tracking：ターゲット上の時間割合 ＜ 0.6", "wV ＋1.0", "ターゲットから外れやすい人には、目立つものを"],
  ["Switching：命中率 ＜ 0.7", "wO ＋1.0", "外しやすい人には、ターゲットを隠さないものを"],
  ["Flick：時間切れの割合 ＞ 0.1", "wV ＋0.5", "ターゲットを見失う人には、目立つものを"],
], [4.6, 1.8, 5.7], { y: 1.5, name: "重みのルールの表" });
note(s, "条件に当てはまらなければ重みは初期値のまま。しきい値と重みはすべて仮の値", 3.75);

// ---------------------------------------------------------------- 7 problems
content("推薦スコアの定義", "今の定義の問題点", [
  ["見やすさ(V)で差がつかない", "15個中8個がV ＝ 1.0（上限）。白や水色はすべて同じ点になる"],
  ["PとOが同じ方向", "どちらも「小さく細い」ほど高い → 同じことを2回数えている"],
  ["出典の確かさ(F)", "プレイヤーにとっての使いやすさとは関係がない"],
  ["プレイヤーによる違いが小さい", "ルールが当てはまらなければ、全員に同じ上位3つが出る"],
  ["数値に根拠がない", "6・12・30、しきい値、重みはすべて仮の値"],
  ["「目立つほど良い」とは限らない", "目立つ信号ほど反応が遅くなる場合がある（Einhäuser, 2024）"],
]);

// ---------------------------------------------------------------- 8 terms
pres.addSection({ title: "用語の定義" });
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "用語の定義" });
s.addText("用語の定義", { placeholder: "title" });
table(s, [
  ["用語", "意味", "例（仮の数値）"],
  ["測る値", "タスクごとに1つの数値：クリック誤差比（Flick）、ターゲット上の時間割合（Tracking）、命中率（Switching）", "クリック誤差比 0.45"],
  ["ベースライン", "最初に標準クロスヘアで測った値", "0.45"],
  ["2回目の標準", "推薦の後に、もう一度標準クロスヘアで測った値（前回「事後の標準」と書いたもの）", "0.40（慣れで0.05良くなった）"],
  ["推薦候補", "推薦スコア上位3つから選んだクロスヘア", "候補#2"],
  ["ランダム候補", "上位3つ以外から抽選したクロスヘア", "候補#6"],
  ["改善量", "2回目の標準と候補の値の差。良くなった方向をプラスにそろえる", "0.40 − 0.32 ＝ 0.08"],
], [2.4, 6.6, 3.1], { y: 1.45, name: "用語の表" });
note(s, "クリック誤差比 ＝ クリック位置と中心の距離 ÷ ターゲット半径（0 ＝ 中心、1.0 ＝ ターゲットの端）", 4.95);

// ---------------------------------------------------------------- 9-11 related work
pres.addSection({ title: "関連研究" });
const RW = [2.9, 3.0, 3.1, 3.1];
s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "関連研究" });
s.addText("関連研究①：候補を選ぶ・推薦する方法", { placeholder: "title" });
table(s, [
  ["論文", "目的", "方法", "結果"],
  ["Koyama, Sato, Goto (2020)\nSequential Gallery\nACM TOG 39(4)",
   "パラメータが多い見た目の調整（写真の色調整など）を、初心者でも効率よく決められるようにする",
   "ベイズ最適化で選択肢を並べたギャラリーを作り、ユーザが一番良いものを選ぶことを繰り返す",
   "比較手法より少ない回数で満足できる設定に到達。予備的なユーザ実験で初心者も写真補正を完了できた"],
  ["Gajos et al. (2008)\nPredictability and Accuracy in Adaptive User Interfaces",
   "適応型UIでは「予測しやすさ」と「推薦の正確さ」のどちらが重要か",
   "23名。改造したWordでボタンを探す。正確さ50/70% × 予測しやすさ高/低の2×2",
   "満足度は両方で向上。作業時間と利用率は正確さだけが有意に改善"],
], RW, { y: 1.45, name: "関連研究1の表" });
note(s, "本研究との関係：候補を絞って試してもらう考え方（Koyama）。推薦は正確さが重要（Gajos）", 4.1);

s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "関連研究" });
s.addText("関連研究②：FPSの照準を測る", { placeholder: "title" });
table(s, [
  ["論文", "目的", "方法", "結果"],
  ["Rogers et al. (2024)\nKovaaK's Aim Trainer",
   "エイム練習ソフトが射撃能力の評価に使えるか",
   "FPS経験者10名が3〜5日あけて同じ4課題を2回。信頼性（ICC）と回ごとの差を分析",
   "ICC 0.947〜0.995で信頼性が高い\nMacro Flickingの正確さは2回目に有意に向上（慣れの影響）"],
  ["Kim et al. (2022)\nDisplay Size and Targeting Performance",
   "画面の大きさがFPSの照準の速さ・正確さに与える影響",
   "30名。13〜65インチの5条件、視野角を50°にそろえて課題完了時間・命中精度を測定",
   "13→26インチで完了時間が約3%短縮し有意に向上。26インチ以上では有意差なし"],
  ["Yoon et al. (2025)\nModeling aim-and-shoot behavior",
   "FPSの照準・射撃行動を計算モデルで説明・予測する",
   "プロ10名・アマチュア10名のプレイデータにモデルを当てはめ、既存モデルと比較",
   "既存モデルより正確に行動を再現\nプロとアマで知覚の正確さや、速さと正確さの使い分けが違う"],
], RW, { y: 1.45, fontSize: 13, name: "関連研究2の表" });
note(s, "本研究との関係：同じ課題の繰り返しで値が良くなる（Rogers）→ 慣れの影響を分けて測る必要がある", 4.55);

s = pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "関連研究" });
s.addText("関連研究③：見た目の違いが操作に与える影響", { placeholder: "title" });
table(s, [
  ["論文", "目的", "方法", "結果"],
  ["Einhäuser et al. (2024)\nScientific Reports 14",
   "警告信号を目立たせると、反応は速くなるか",
   "アイトラッキングを使った4つの実験。見つけるまでの時間と、見てから反応するまでの時間を分けて測定",
   "目立つほど早く見つけるが、見てから反応するまでの時間はむしろ長くなった"],
  ["Shen et al. (2024)\nDisplays 84",
   "フラット型と立体的なアイコンのどちらが探しやすく、覚えやすいか",
   "64種のアイコンで「探す」と「意味を答える」の2実験。反応時間と正答率",
   "探すのはフラット型が速い（難しいほど差が大きい）。意味を答えるのは立体的なほうが良い"],
], RW, { y: 1.45, name: "関連研究3の表" });
note(s, "本研究との関係：「目立つほど良い」とは限らない → 推薦スコアの見やすさ(V)の決め方を見直す根拠", 4.1);
note(s, "まだ見つかっていないもの：クロスヘアの設定そのものを統制して比べた研究", 4.55);

// ---------------------------------------------------------------- 12 plan
pres.addSection({ title: "今後の計画" });
content("今後の計画", "今後の計画（簡単に）", [
  ["今の段階", "推薦スコアの定義を決める段階。3つの測定とスコア計算の試作は動く状態"],
  ["12月", "推薦スコアの定義を決める（先生と相談）"],
  ["1月", "実験：同じ人が標準・推薦候補・ランダム候補を試し、改善量を比べる"],
  ["慣れの効果も測る理由", "「慣れればいいのでは？」に答えるため（2回目の標準 − ベースライン）"],
  ["比べるデータ", "クリック誤差比などの連続した数値（同じ人の2条件、対応あり）"],
  ["検定", "差が正規分布なら対応のあるt検定、違えばウィルコクソン符号順位検定（連続値にも使える）"],
  ["2月〜4月", "分析と卒業論文"],
]);

// ---------------------------------------------------------------- 13 questions
content("今後の計画", "相談したいこと（推薦スコアの定義）", [
  ["1. スコアの考え方", "設定だけで決まる点数でよいか。プレイヤーの測定結果をもっと直接使うべきか"],
  ["2. 見やすさ(V)", "コントラスト比7で上限になり差がつかない。上限を上げるか、別の基準にするか"],
  ["3. PとO", "どちらも「小さく細い」ほど高い。1つの項目にまとめてよいか"],
  ["4. 出典の確かさ(F)", "プレイヤーとは関係がないので、スコアから外してよいか"],
]);

pres.writeFile({ fileName: OUT }).then(() => applyTheme(OUT, THEME)).then(() => console.log("saved", OUT));
