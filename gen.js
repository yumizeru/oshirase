// お知らせ文メーカー: template-shop の文面から静的ページを作る
// 使い方: node gen.js → docs/ に index.html・g/*.html・d/*.html ができる
// 文章型の文書だけを載せる（表が主役のシートは載せない）
const fs = require("fs");
const path = require("path");

const SRC = path.join(__dirname, "..", "template-shop");
const BASE = "https://yumizeru.github.io/oshirase/";
const SITE = "お知らせ文メーカー";
const NOTE = "https://note.com/yumizeru_friday/n/";
const BOOTH = "https://yumizeru.booth.pm/items/";
// BOOTH へのリンクにつける印（Google アナリティクスで「お知らせ文メーカーから来た」と分けるため。2026-12-16）
const UTM = "?utm_source=oshirase&utm_medium=referral";
const TAGLINE = "お知らせ文・案内文を無料でお試し作成";

// ジャンル（並び順もこのとおり）
const GENRES = [
  { id: "chintai", price: 400, bundle: 9221013, name: "賃貸管理・マンション", sets: [1, 3, 6, 2, 4, 5, 9, 7] },
  { id: "chiiki", price: 600, bundle: 9221024, name: "町内会・PTA・学校・習い事", sets: [8, 126, 127, 10, 109, 21, 20, 81, 82, 36, 128, 136] },
  { id: "shanai", price: 800, bundle: 9221040, set30: 9368537 /* 事務の定番30点セット 500円（2026-12-13） */, name: "会社・職場の事務", sets: [15, 61, 62, 47, 45, 46, 16, 18, 57, 58, 59, 60, 31, 43, 51, 70, 150] },
  { id: "mise", price: 800, bundle: 9221050, name: "お店・医院・お客様・取引先", sets: [13, 76, 14, 23, 134, 22, 84, 135, 137, 30, 17, 69, 77, 12, 19, 35] },
  { id: "kurashi", price: 400, bundle: 9221062, name: "あいさつ状・冠婚葬祭", sets: [29, 89, 90, 91, 92, 93, 94, 95, 145] },
];

// 年末年始の特集ページ（docs/nenmatsu.html）。12月に「年末年始休業のお知らせ 例文」で探す人の入口（2026-12-14）
const SET30 = 9368537; // 事務の定番30点セット 500円
const NENMATSU = {
  groups: [
    ["年末年始の休業・営業・診療のお知らせ", ["s1-10", "s22-05", "s134-09", "s82-07", "s12-10", "s14-01", "s137-09", "s13-01"]],
    ["年末年始のゴミ収集・教室やサークルのお休み", ["s6-05", "s20-07", "s128-07"]],
    ["年末のあいさつ・社内の行事", ["s69-06", "s15-02", "s46-01", "s46-02"]],
  ],
  // 題名と説明文を「例文」で探す人に合わせる文書（年末年始の休業・営業そのもの）
  kyugyo: ["s1-10", "s22-05", "s134-09", "s82-07"],
  cols: ["nenmatsu-kyugyo", "nenmatsu-gomi", "nenmatsu-aisatsu", "bonenkai-annai", "osoji-annai", "nengajo-jimai", "yomawari-annai", "suidokan-toketsu", "mochu-kanchu"],
};
const nenmatsuSlugs = new Set(NENMATSU.groups.flatMap(([, x]) => x));
// 検索で表示が多いページの題名・説明（2026-12-31）。文書ページはお試しなので「コピペ」とは書かない
const SEO = {
  "s126-03": {
    title: "クリスマス会のお知らせ 例文｜無料テンプレート",
    desc: "クリスマス会のお知らせの例文です。日時・場所・参加費・出欠の期限を空欄に入れると、無料でその場で文面を確認できます。子ども会・町内会向けのテンプレートです。",
  },
  "s3-04": {
    title: "車両移動のお願い 例文｜工事・点検の駐車場",
    desc: "駐車場の工事や点検で、車の移動をお願いするときの例文です。移動の期限と一時的な置き場所を空欄に入れると、無料でその場で文面を確認できます。入居者向けのテンプレートです。",
  },
  "s8-05": {
    title: "町内会役員選出のお願い 例文｜無料テンプレート",
    desc: "町内会・自治会の役員選出のお願いの例文です。選ぶ役・任期・返事の期限を空欄に入れると、無料でその場で文面を確認できます。回覧や掲示に使えるテンプレートです。",
  },
  "s10-02": {
    title: "PTA役員選出のお願い 例文｜無料テンプレート",
    desc: "PTA・保護者会の役員選出のお願いの例文です。選ぶ役と返事の期限を空欄に入れると、無料でその場で文面を確認できます。学級向けのテンプレートです。",
  },
};
const COL_SEO = {
  "osoji-annai": {
    title: "大掃除のお知らせ 例文｜無料で使える案内文",
    desc: "大掃除・一斉清掃のお知らせの例文です。職場・町内会・マンションで使える案内文を、日時・持ち物・分担つきでまとめました。無料で読めて、文例はそのまま使えます。",
  },
  "yakuin-senshutsu": {
    title: "町内会役員選出のお願い 例文｜無料テンプレート",
    desc: "町内会・自治会の役員選出のお願いの例文です。出す時期、入れること（人数・任期・選び方・相談先）、回覧の文例をまとめました。無料で読めて、文例はそのまま使えます。",
  },
};
// 今の時期の年末年始（10〜12月はその年、1〜2月は前の年の暮れ）
const NOW = new Date(Date.now() + 9 * 3600 * 1000);
const NY = NOW.getUTCMonth() >= 9 ? NOW.getUTCFullYear() : NOW.getUTCFullYear() - 1;
const IN_SEASON = NOW.getUTCMonth() >= 10 || NOW.getUTCMonth() === 0;
const wd = (y, m, d) => "日月火水木金土"[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
const md = (y, m, d) => `${m}月${d}日（${wd(y, m, d)}）`;

// BOOTHの商品番号と、公開済みのnote記事（QUEUE.md・booth_ids.txt から読む）
function links() {
  const m = {};
  const put = (n, k, v) => { (m[n] = m[n] || {})[k] = v; };
  for (const l of fs.readFileSync(path.join(SRC, "QUEUE.md"), "utf8").split(/\r?\n/)) {
    const n = l.match(/^- \[(.)\] (?:第)?0*(\d+)/);
    const b = l.match(/booth\.pm\/items\/(\d+)/);
    if (!n || !b) continue;
    put(+n[2], "booth", +b[1]);
    const nt = l.match(/note\.com\/yumizeru_friday\/n\/(n[0-9a-f]+)/);
    if (n[1] === "x" && nt) put(+n[2], "note", nt[1]);
  }
  // note の公開セクションの行（「- [x] note 134 …／ note https://note.com/…」）
  for (const l of fs.readFileSync(path.join(SRC, "QUEUE.md"), "utf8").split(/\r?\n/)) {
    const n = l.match(/^- \[x\] note 0*(\d+) /);
    const nt = l.match(/note\.com\/yumizeru_friday\/n\/(n[0-9a-f]+)/);
    if (n && nt && !(m[n[1]] && m[n[1]].note)) put(+n[1], "note", nt[1]);
  }
  for (const l of fs.readFileSync(path.join(SRC, "booth_ids.txt"), "utf8").trim().split(/\r?\n/)) {
    const [n, id] = l.trim().split(/\s+/);
    if (!(m[n] && m[n].booth)) put(+n, "booth", +id);
  }
  // QUEUE.md に書式どおりの行がない組
  put(1, "booth", 9215340); put(1, "note", "n82256f82eaec");
  put(2, "booth", 9215351); put(2, "note", "n337af1983bec");
  return m;
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c");
const plain = (s) => s.replace(/[【】]/g, "");

// 1文書をブロックの並びにする（build.js と同じ順番・同じ既定値）
function blocks(t, conf) {
  const b = [];
  const add = (k, s) => b.push({ k, s });
  if (t.date !== false) add("right", "【発行日】");
  const to = t.to || conf.to;
  const toLines = t.toLines || conf.toLines;
  if (toLines) toLines.forEach((l) => add("left", l));
  else if (to === "owner") add("left", "【オーナー名】様");
  else if (to === "applicant") add("left", "【〇〇 〇〇】様");
  else if (to === "individual") { add("left", "【物件名】　【〇〇〇】号室"); add("left", "【〇〇 〇〇】様"); }
  else { add("left", "【物件名】"); add("left", "入居者各位"); }
  (t.fromLines || conf.fromLines || ["【管理会社名】", "【担当部署】"]).forEach((l) => add("right", l));
  add("title", t.title);
  const g = t.greeting !== undefined ? t.greeting : (conf.greeting ?? "平素より当物件の管理にご理解とご協力をいただき、誠にありがとうございます。");
  if (g) add("p", g);
  t.body.forEach((s) => add("p", s));
  if (t.ki) { add("center", "記"); t.ki.forEach((kv) => b.push({ k: "ki", s: kv })); }
  if (t.listTitle) add("listTitle", t.listTitle);
  (t.list || []).forEach((s) => add("li", s));
  (t.after || []).forEach((s) => add(s === "敬具" ? "right" : "p", s));
  if (t.sheetAfter) {
    const tb = t.sheetAfter;
    const cols = tb.cols.map(([c]) => c);
    const rows = Array.isArray(tb.rows) ? tb.rows.map((r) => cols.map((_, i) => String(r[i] || ""))) : Array.from({ length: tb.rows }, () => cols.map(() => ""));
    b.push({ k: "table", s: cols, rows, w: tb.cols.map(([, w]) => w || 1) });
  }
  if (t.end !== false && conf.end !== false) add("right", "以上");
  const contact = t.contact !== undefined ? t.contact : conf.contact !== undefined ? conf.contact : [
    "お問い合わせ先", "【管理会社名】　担当：【担当者名】", "電話：【000-0000-0000】（受付時間：【平日 9:00～18:00】）",
  ];
  (contact || []).forEach((s) => add("contact", s));
  return b;
}

// お試し版のページに載せるのは冒頭だけ（宛名・差出人・題名・あいさつ・本文の最初の段落）。
// 続きはページのデータにも入れない（ソースを見ても全文は取れない）。最後に「続きはWord版で」の印を置く
function preview(b) {
  const ti = b.findIndex((x) => x.k === "title");
  let i = ti + 1, ps = 0;
  while (i < b.length && b[i].k === "p" && ps < 2) { i++; ps++; }
  // 短い文書で全部出てしまうときは、段落を1つ減らす（必ず途中で切る）
  while (i >= b.length && i > ti + 1) i--;
  return b.slice(0, i).concat([{ k: "cut", s: "", n: b.length - i }]);
}

// 検索結果に出す説明文（本文の最初の文から作る）
function summary(t) {
  const first = plain(t.body[0] || t.title).split("。")[0];
  return first.length > 70 ? first.slice(0, 70) + "…" : first + "。";
}

// 文書ごとの解説（tips/*.txt、1行 = slug|使う場面|ポイント|ポイント…）
const TIPS = {};
for (const f of fs.readdirSync(path.join(__dirname, "tips"))) {
  for (const l of fs.readFileSync(path.join(__dirname, "tips", f), "utf8").split(/\r?\n/)) {
    if (!l.trim()) continue;
    const [slug, when, ...points] = l.split("|");
    TIPS[slug] = { when, points };
  }
}

const L = links();
const docs = [];
const sets = [];
for (const g of GENRES) {
  for (const n of g.sets) {
    const conf = require(path.join(SRC, n === 1 ? "templates.js" : `templates${n}.js`));
    const lk = L[n] || {};
    if (!lk.booth) throw new Error(`BOOTHの商品番号がない: 第${n}弾`);
    const set = {
      n, name: conf.name, genre: g, booth: lk.booth, note: lk.note,
      count: conf.items.length, docs: [],
    };
    // 個別の入居者あての組は、名前の欄を「入居者のお名前」と出す
    const names = ["individual", "applicant"].includes(conf.to) ? { "〇〇 〇〇": conf.to === "applicant" ? "お申込者のお名前" : "入居者のお名前" } : {};
    conf.items.forEach((t, i) => {
      if (t.sheet) return;
      const d = {
        slug: `s${n}-${String(i + 1).padStart(2, "0")}`, title: plain(t.title), set,
        desc: summary(t), blocks: preview(blocks(t, conf)), full: blocks(t, conf), names,
      };
      d.tip = TIPS[d.slug];
      if (d.tip) d.desc = d.tip.when;
      set.docs.push(d);
      docs.push(d);
    });
    if (set.docs.length) sets.push(set);
  }
}
// 文章型の文書がある組を、どのジャンルにも入れ忘れていないか
for (let n = 1; n <= 150; n++) {
  const conf = require(path.join(SRC, n === 1 ? "templates.js" : `templates${n}.js`));
  if (conf.items.some((t) => !t.sheet) && !sets.some((s) => s.n === n)) throw new Error(`ジャンル未設定: 第${n}弾 ${conf.name}`);
}

const head = (title, desc, url, depth) => `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="website">
<meta property="og:image" content="${BASE}ogp.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${depth}icon.png">
<link rel="stylesheet" href="${depth}style.css">
</head>
<body>
<header class="site"><a href="${depth}">${SITE}</a><span>${TAGLINE}</span></header>
`;

const footer = (depth) => `<footer class="site">
<p>このサイトはお試し版です（登録不要・無料）。文面は書き出しの部分だけ表示しています。全文と印刷・保存は、Word版（BOOTH）をご利用ください。内容は、契約や会則・社内のルールに合わせてご確認ください。</p>
<p><a href="${depth}">${SITE}</a>　｜　<a href="${depth}c/">計算ツール</a>　｜　<a href="https://yumizeru.booth.pm/items/9218710${UTM}">無料お試し版</a>　｜　<a href="https://yumizeru.booth.pm/${UTM}">Word版テンプレート（BOOTH）</a>　｜　<a href="https://note.com/yumizeru_friday">書き方のコツ（note）</a>　｜　<a href="https://x.com/jimu_template">X</a></p>
</footer>
</body>
</html>
`;

const cta = (s, ye) => `<aside class="cta">
<h2>印刷・保存はWord版で</h2>
<p>「${esc(s.name)}」${s.count}種を、そのまま編集できるWordファイル（A4・1ページ）にまとめました。差し替える箇所は黄色で分かるようにしてあります。</p>
<p class="cta-links"><a class="btn" href="${BOOTH}${s.booth}${UTM}">BOOTHで見る（${s.count}種）</a>${s.note ? `<a class="btn sub" href="${NOTE}${s.note}">noteで見る</a>` : ""}</p>
<p class="bundle">「${esc(s.genre.name)}」の文書をまとめて使うなら、<a href="${BOOTH}${s.genre.bundle}">まとめ買いセット（${s.genre.sets.length}組・${s.genre.price.toLocaleString("ja-JP")}円）</a>がお得です。</p>${s.genre.set30 ? `
<p class="bundle">申請書や議事録、Excelの請求書・勤怠表も一緒にそろえるなら、<a href="${BOOTH}${s.genre.set30}">事務の定番30点セット（500円）</a>もあります。</p>` : ye ? `
<p class="bundle">年末調整の案内、忘年会の出欠、お客様へのお礼状など、年末の事務書類もそろえるなら、<a href="${BOOTH}${SET30}">事務の定番30点セット（500円）</a>もあります。</p>` : ""}
</aside>`;

// 組ごとの一覧（トップとジャンルのページで使う）
const setList = (s, pre, tag) => `<section class="group">
<${tag}>${esc(s.name)}</${tag}>
<ul class="list">${s.docs.map((d) => `<li><a href="${pre}${d.slug}.html">${esc(d.title)}</a></li>`).join("")}</ul>
</section>`;

const out = path.join(__dirname, "docs");
fs.rmSync(path.join(out, "d"), { recursive: true, force: true });
fs.rmSync(path.join(out, "g"), { recursive: true, force: true });
fs.mkdirSync(path.join(out, "d"), { recursive: true });
fs.mkdirSync(path.join(out, "g"), { recursive: true });

// JS が動かない検索エンジンにも文面の書き出しが見えるように、お試しの部分を HTML でも置く（app.js が上書きする）
function staticPaper(b) {
  return b.filter((x) => x.k !== "cut").map((x) => {
    if (x.k === "title") return `<h2>${esc(x.s)}</h2>`;
    if (["p", "left", "right", "center"].includes(x.k)) return `<p class="${x.k}">${esc(x.s)}</p>`;
    return "";
  }).join("") + `<div class="cut"><p>この先の文面（本文の続き・記・お問い合わせ先など）と、印刷・保存はWord版で</p></div>`;
}

// 全文に入っている項目の一覧（文面そのものは出さず、何が書いてあるかだけ）
function outline(b) {
  const out = [];
  const ps = b.filter((x) => x.k === "p").length;
  if (ps) out.push(`あいさつと本文（${ps}段落）`);
  const ki = b.filter((x) => x.k === "ki").map((x) => plain(x.s[0]).replace(/[：:]$/, ""));
  if (ki.length) out.push(`記（${ki.join("・")}）`);
  const li = b.filter((x) => x.k === "li").length;
  if (li) { const lt = b.find((x) => x.k === "listTitle"); out.push(`${lt ? plain(lt.s) : "箇条書き"}（${li}項目）`); }
  const tb = b.find((x) => x.k === "table");
  if (tb) out.push(`記入用の表（${tb.s.map(plain).join("・")}）`);
  if (b.some((x) => x.k === "contact")) out.push("お問い合わせ先（担当者・電話・受付時間）");
  return out;
}

const crumbLd = (items) => `<script type="application/ld+json">${json({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
})}</script>`;

// 文書ページ
for (const d of docs) {
  const s = d.set;
  const url = `${BASE}d/${d.slug}.html`;
  const kyu = NENMATSU.kyugyo.includes(d.slug);
  const seo = SEO[d.slug];
  const title = seo ? seo.title : (kyu ? `${d.title}の例文・テンプレート｜空欄を埋めて無料で作成｜${SITE}` : `${d.title}の文例・テンプレート（無料でお試し作成）｜${SITE}`);
  const desc = seo ? seo.desc : (kyu ? `「${d.title}」の例文です。休みの期間、年内の最終日と年始の開始日、休み中の連絡先など、入れることがそろった文面を、空欄を埋めてその場で作れます（登録不要）。印刷・保存できるWord版もあります。${d.desc}`
    : `「${d.title}」の文例です。空欄を埋めると、その場で文面ができあがります（お試し・登録不要）。印刷・保存できるWord版もあります。${d.desc}`);
  const same = s.docs.filter((x) => x !== d);
  const html = head(title, desc, url, "../") + `<main>
<nav class="crumb"><a href="../">トップ</a> ＞ <a href="../g/${s.genre.id}.html">${esc(s.genre.name)}</a> ＞ ${esc(s.name)}</nav>
<h1>${esc(d.title)}<small>の文例・テンプレート</small></h1>
<p class="lead">${d.tip ? esc(d.tip.when) : ""}入力欄を埋めると、文面に入ります（黄色の部分はまだ書き換えていない箇所）。このページでは書き出しの部分を表示しています。全文と印刷・保存は、Word版（BOOTH）をご利用ください。</p>
${nenmatsuSlugs.has(d.slug) ? `<p class="season"><a href="../nenmatsu.html">年末年始のお知らせ文をまとめて見る（休業・営業・ゴミ収集・あいさつ）</a></p>
` : ""}<div class="app">
  <form class="fields" id="fields" autocomplete="off"></form>
  <div class="preview">
    <div class="tools">
      <span id="left"></span>
      <a class="btn" href="${BOOTH}${s.booth}${UTM}">印刷・保存はWord版で（BOOTH）</a>
    </div>
    <article class="paper" id="paper">${staticPaper(d.blocks)}</article>
  </div>
</div>
<section class="about">
<h2>全文に入っている内容</h2>
<ul>${outline(d.full).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
</section>
${d.tip ? `<section class="about">
<h2>書くときのポイント</h2>
<ul>${d.tip.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
</section>` : ""}
${cta(s, nenmatsuSlugs.has(d.slug))}
${same.length ? `<section class="more">
<h2>同じ分類の文書（${esc(s.name)}）</h2>
<ul class="list">${same.map((x) => `<li><a href="${x.slug}.html">${esc(x.title)}</a></li>`).join("")}</ul>
<p><a href="../g/${s.genre.id}.html">${esc(s.genre.name)}の文書をすべて見る</a></p>
</section>` : ""}
</main>
${crumbLd([["トップ", BASE], [s.genre.name, `${BASE}g/${s.genre.id}.html`], [d.title, url]])}
<script>window.DOC=${json({ set: s.n, names: d.names, blocks: d.blocks, booth: BOOTH + s.booth + UTM })}</script>
<script src="../app.js"></script>
` + footer("../");
  fs.writeFileSync(path.join(out, "d", `${d.slug}.html`), html);
}

// 検索（トップとジャンルのページ）
const searchBox = (ph) => `<input type="search" id="q" class="search" placeholder="${ph}">`;
const searchJs = `<p class="none" id="none" hidden>見つかりませんでした。別の言葉で探してください。</p>
<script>
(function(){var q=document.getElementById("q");q.addEventListener("input",function(){var v=q.value.trim(),any=false;
document.querySelectorAll(".group").forEach(function(g){var n=0,head=g.firstElementChild.textContent.indexOf(v)>=0;g.querySelectorAll("li").forEach(function(li){var ok=!v||head||li.textContent.indexOf(v)>=0;li.hidden=!ok;if(ok)n++;});g.hidden=n===0;if(n)any=true;});
document.querySelectorAll(".genre").forEach(function(s){s.hidden=!s.querySelector(".group:not([hidden])");});
document.getElementById("none").hidden=any;});})();
</script>`;

// ジャンルのページ
for (const g of GENRES) {
  const gs = sets.filter((s) => s.genre === g);
  const n = gs.reduce((a, s) => a + s.docs.length, 0);
  const html = head(`${g.name}のお知らせ文・文例${n}種（無料でお試し作成）｜${SITE}`,
    `${g.name}で使うお知らせ文・案内文の文例${n}種。${gs.slice(0, 4).map((s) => s.name).join("、")}など。空欄を埋めると、その場で文面を確認できます。印刷・保存できるWord版もあります。`,
    `${BASE}g/${g.id}.html`, "../") + `<main>
<nav class="crumb"><a href="../">トップ</a> ＞ ${esc(g.name)}</nav>
<h1>${esc(g.name)}<small>のお知らせ文・文例 ${n}種</small></h1>
<p class="lead">使いたい文書を選んで、名前や日付を入れると、その場で文面を確認できます（お試し・登録不要）。印刷・保存はWord版（BOOTH）をご利用ください。</p>
${searchBox("この分野の中から探す")}
${gs.map((s) => setList(s, "../d/", "h2")).join("\n")}
${searchJs}
<p><a href="../">ほかの分野を見る</a></p>
</main>
` + footer("../");
  fs.writeFileSync(path.join(out, "g", `${g.id}.html`), html);
}


// コラム（column/*.txt → docs/col/）。原稿の形: 頭に slug/title/desc/date/docs(関連する文書のslug、カンマ区切り)/src(出どころURL、カンマ区切り)/answer(先に答えを2〜3文、任意)、空行のあと本文（## 見出し、- 箇条書き、> 文例、Q. 問い と A. 答え の行はよくある質問として FAQPage にも出す）
const colDir = path.join(__dirname, "column");
const cols = fs.existsSync(colDir) ? fs.readdirSync(colDir).filter((f) => f.endsWith(".txt")).sort().map((f) => {
  const raw = fs.readFileSync(path.join(colDir, f), "utf8").replace(/\r/g, "");
  const i = raw.indexOf("\n\n"); const m = {};
  for (const l of raw.slice(0, i).split("\n")) { const k = l.indexOf(": "); if (k > 0) m[l.slice(0, k)] = l.slice(k + 2).trim(); }
  m.body = raw.slice(i + 2); return m;
}).sort((a, b) => (a.date < b.date ? 1 : -1)) : [];
const colBody = (t) => {
  const out = []; let para = [], ul = [], q = [];
  const flush = () => {
    if (para.length) out.push(`<p>${para.map(esc).join("<br>")}</p>`); para = [];
    if (ul.length) out.push(`<ul>${ul.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`); ul = [];
    if (q.length) out.push(`<blockquote>${q.map((x) => esc(x) || "　").join("<br>")}</blockquote>`); q = [];
  };
  for (const l of t.split("\n")) {
    if (l.startsWith(">")) { if (para.length || ul.length) flush(); q.push(l.slice(1).trim()); continue; }
    if (q.length) flush();
    if (!l.trim()) { flush(); continue; }
    if (l.startsWith("## ")) { flush(); out.push(`<h2>${esc(l.slice(3))}</h2>`); continue; }
    if (l.startsWith("Q. ")) { flush(); out.push(`<dl class="faq"><dt>${esc(l.slice(3))}</dt>`); continue; }
    if (l.startsWith("A. ")) { flush(); out.push(`<dd>${esc(l.slice(3))}</dd></dl>`); continue; }
    if (l.startsWith("- ")) { if (para.length) flush(); ul.push(l.slice(2)); continue; }
    if (ul.length) flush();
    para.push(l);
  }
  flush(); return out.join("\n");
};
// よくある質問（本文の Q. / A. の行）→ FAQPage の構造化データ。AI や検索に「問いと答え」として読ませるため（2026-12-16）
const faqs = (t) => { const r = []; let q = null;
  for (const l of t.split("\n")) { if (l.startsWith("Q. ")) q = l.slice(3).trim(); else if (l.startsWith("A. ") && q) { r.push([q, l.slice(3).trim()]); q = null; } }
  return r; };
const faqLd = (xs) => xs.length ? `<script type="application/ld+json">${json({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: xs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
})}</script>` : "";
// 広告（アフィリエイト）: affiliate.json の { "コラムのslug": [{ "name": 見出し, "text": ひとこと, "url": リンク }] }。無い・空なら何も出さない。3つまで
const AFF = fs.existsSync(path.join(__dirname, "affiliate.json")) ? JSON.parse(fs.readFileSync(path.join(__dirname, "affiliate.json"), "utf8")) : {};
const pr = (slug) => {
  const a = (AFF[slug] || []).filter((x) => x.url).slice(0, 3);
  return a.length ? `<aside class="pr">
<h2>PR　あると便利なサービス</h2>
<ul>${a.map((x) => `<li><a href="${esc(x.url)}" rel="sponsored nofollow noopener" target="_blank">${esc(x.name)}</a>${x.text ? `　${esc(x.text)}` : ""}</li>`).join("")}</ul>
<p class="pr-n">この枠は広告（アフィリエイトリンク）です。</p>
</aside>` : "";
};
if (cols.length) fs.mkdirSync(path.join(out, "col"), { recursive: true });
for (const c of cols) {
  const url = `${BASE}col/${c.slug}.html`;
  const rel = (c.docs || "").split(",").map((x) => x.trim()).map((x) => docs.find((d) => d.slug === x)).filter(Boolean);
  const srcs = (c.src || "").split(",").map((x) => x.trim()).filter(Boolean);
  const colSeo = COL_SEO[c.slug];
  const html = head(colSeo ? colSeo.title : `${c.title}｜${SITE}`, colSeo ? colSeo.desc : c.desc, url, "../") + `<main>
<nav class="crumb"><a href="../">トップ</a> ＞ <a href="./">コラム</a> ＞ ${esc(c.title)}</nav>
<article class="col">
<h1>${esc(c.title)}</h1>
<p class="date">${esc(c.date)}</p>
${c.answer ? `<div class="answer"><p class="answer-h">この記事の答え</p><p>${esc(c.answer)}</p></div>` : ""}
${colBody(c.body)}
</article>
${pr(c.slug)}
${rel.length ? `<section class="more">
<h2>この記事に関係する文例（空欄を埋めてお試し作成）</h2>
<ul class="list">${rel.map((d) => `<li><a href="../d/${d.slug}.html">${esc(d.title)}</a></li>`).join("")}</ul>
</section>` : ""}
${srcs.length ? `<section class="about"><h2>出どころ</h2><ul>${srcs.map((u) => `<li><a href="${u}" rel="nofollow">${esc(u)}</a></li>`).join("")}</ul></section>` : ""}
<aside class="cta">
<h2>印刷・保存はWord版で</h2>
<p>このサイトの文面は、すべて編集できるWordファイル（A4・1ページ）で販売しています。</p>
<p class="cta-links"><a class="btn" href="https://yumizeru.booth.pm/${UTM}">BOOTHのショップを見る</a>${NENMATSU.cols.includes(c.slug) ? `<a class="btn sub" href="../nenmatsu.html">年末年始のお知らせ文をまとめて見る</a>` : ""}</p>
</aside>
</main>
${crumbLd([["トップ", BASE], ["コラム", `${BASE}col/`], [c.title, url]])}
${faqLd(faqs(c.body))}
` + footer("../");
  fs.writeFileSync(path.join(out, "col", `${c.slug}.html`), html);
}
if (cols.length) {
  const html = head(`コラム：お知らせ文・案内文の書き方｜${SITE}`, `町内会・PTA・賃貸管理・会社・お店のお知らせ文を書くときに迷うことを、1本ずつ解説します。`, `${BASE}col/`, "../") + `<main>
<nav class="crumb"><a href="../">トップ</a> ＞ コラム</nav>
<h1>コラム<small>お知らせ文・案内文の書き方</small></h1>
<ul class="list">${cols.map((c) => `<li><a href="${c.slug}.html">${esc(c.title)}</a>（${esc(c.date)}）</li>`).join("")}</ul>
</main>
` + footer("../");
  fs.writeFileSync(path.join(out, "col", "index.html"), html);
}

// 年末年始の特集ページ
{
  const url = `${BASE}nenmatsu.html`;
  const y1 = NY + 1;
  const byslug = (x) => docs.find((d) => d.slug === x);
  const groups = NENMATSU.groups.map(([h, xs]) => [h, xs.map(byslug).filter(Boolean)]).filter(([, xs]) => xs.length);
  const ncols = NENMATSU.cols.map((x) => cols.find((c) => c.slug === x)).filter(Boolean);
  const days = [[NY, 12, 26], [NY, 12, 27], [NY, 12, 28], [NY, 12, 29], [NY, 12, 30], [NY, 12, 31], [y1, 1, 1], [y1, 1, 2], [y1, 1, 3], [y1, 1, 4], [y1, 1, 5]];
  const gl = (id) => GENRES.find((g) => g.id === id);
  const html = head(`年末年始休業のお知らせ 例文・テンプレート集｜会社・お店・管理会社・教室向け（無料）｜${SITE}`,
    `年末年始休業のお知らせの例文とテンプレートをまとめました。取引先へのメール、店頭の貼り紙、SNS用の短い文、入居者向け・病院・教室のお知らせまで、空欄を埋めてその場で作れます（登録不要）。${NY}〜${y1}年の曜日の早見表つき。`,
    url, "") + `<main>
<nav class="crumb"><a href="./">トップ</a> ＞ 年末年始のお知らせ</nav>
<h1>年末年始休業のお知らせ<small>例文・テンプレート集</small></h1>
<p class="lead">会社・お店・管理会社・教室で使う、年末年始のお知らせ文をまとめました。使いたい文書を選んで、名前や日付を入れると、その場で文面を確認できます（お試し・登録不要）。印刷・保存はWord版（BOOTH）をご利用ください。</p>
${groups.map(([h, xs]) => `<section class="group">
<h2>${esc(h)}</h2>
<ul class="list">${xs.map((d) => `<li><a href="d/${d.slug}.html">${esc(d.title)}</a>（${esc(d.set.name)}）</li>`).join("")}</ul>
</section>`).join("\n")}
<section class="about">
<h2>${NY}〜${y1}年の年末年始の曜日</h2>
<p>年をまたぐので、新しい年の曜日をまちがえやすいところです。休みの期間を決めたら、ここで曜日を確かめてください。</p>
<ul>${days.map(([y, m, d]) => `<li>${y}年${md(y, m, d)}</li>`).join("")}</ul>
</section>
<section class="about">
<h2>年末年始休業のお知らせに入れること</h2>
<ul>
<li>休みの期間（曜日もつける）</li>
<li>年内の最後の営業日と、年始の最初の営業日</li>
<li>休み中に届いた問い合わせに、いつ返事をするか</li>
<li>急ぎのときの連絡先（水もれ・故障など、休み中でもつながる窓口）</li>
<li>一年のお礼と、来年もよろしくの一言</li>
</ul>
</section>
<section class="about col">
<h2>例文：取引先へのメール</h2>
<blockquote>件名：年末年始休業のお知らせ（${md(NY, 12, 29)}〜${md(y1, 1, 4)}）<br>　<br>いつもお世話になっております。〇〇株式会社の〇〇です。<br>誠に勝手ながら、弊社は下記の期間を年末年始の休業とさせていただきます。<br>　<br>休業期間：${NY}年${md(NY, 12, 29)}〜${y1}年${md(y1, 1, 4)}<br>年内の最終営業日：${md(NY, 12, 28)}<br>年始の営業開始：${md(y1, 1, 5)}<br>　<br>休業中にいただいたご連絡には、${md(y1, 1, 5)}以降に順にお返事いたします。<br>本年も大変お世話になりました。来年もどうぞよろしくお願いいたします。</blockquote>
<h2>例文：お店のSNS・店頭の短いお知らせ</h2>
<blockquote>【年末年始のお休み】<br>${md(NY, 12, 30)}〜${md(y1, 1, 3)}はお休みします。<br>年内は${md(NY, 12, 29)}まで、年始は${md(y1, 1, 4)}から営業します。<br>今年も来ていただき、ありがとうございました。</blockquote>
<p>日付と曜日は例です。自分の休みに合わせて書き換えてください。</p>
</section>
<aside class="cta">
<h2>印刷・保存はWord版で</h2>
<p>ここにある文面は、すべて編集できるWordファイル（A4・1ページ）で販売しています。分野ごとのまとめ買いセットもあります。</p>
<p class="cta-links"><a class="btn" href="${BOOTH}${SET30}">事務の定番30点セット（500円）</a><a class="btn sub" href="${BOOTH}${gl("chintai").bundle}">賃貸管理のまとめ買い（${gl("chintai").price}円）</a><a class="btn sub" href="${BOOTH}${gl("mise").bundle}">お店・医院のまとめ買い（${gl("mise").price}円）</a></p>
<p class="bundle">事務の定番30点セットには、年末調整の案内と提出チェックリスト、忘年会の案内と出欠、お客様へのお礼状、Excelの請求書・勤怠表などが入っています。</p>
</aside>
${ncols.length ? `<section class="more">
<h2>年末年始のお知らせの書き方（コラム）</h2>
<ul class="list">${ncols.map((c) => `<li><a href="col/${c.slug}.html">${esc(c.title)}</a></li>`).join("")}</ul>
</section>` : ""}
</main>
${crumbLd([["トップ", BASE], ["年末年始のお知らせ", url]])}
` + footer("");
  fs.writeFileSync(path.join(out, "nenmatsu.html"), html);
}

// トップページ
const index = head(`${SITE}｜お知らせ文・案内文を無料でお試し作成（${docs.length}種）`,
  `町内会・PTA・賃貸管理・会社・お店で使うお知らせ文${docs.length}種。総会の案内、断水のお知らせ、休業のお知らせ、お礼状など。空欄を埋めると、その場で文面を確認できます。印刷・保存できるWord版もあります。`,
  BASE, "") + `<main>
<h1>${SITE}<small>お知らせ文・案内文 ${docs.length}種</small></h1>
<p class="lead">町内会・PTA・賃貸管理・会社・お店で使うお知らせ文を${docs.length}種用意しました。使いたい文書を選んで、名前や日付を入れると、その場で文面を確認できます（お試し・登録不要）。印刷・保存はWord版（BOOTH）をご利用ください。</p>
${IN_SEASON ? `<p class="season"><a href="nenmatsu.html">年末年始休業のお知らせ 例文・テンプレート集（休業・営業・ゴミ収集・あいさつ）</a></p>
` : ""}${searchBox("キーワードで探す（例：総会、断水、休業、お礼）")}
<nav class="genres"><a href="nenmatsu.html">年末年始のお知らせ</a>${GENRES.map((g) => `<a href="#${g.id}">${esc(g.name)}</a>`).join("")}<a href="c/">計算ツール（家賃の日割り・残業代など）</a>${cols.length ? `<a href="col/">コラム（書き方の解説）</a>` : ""}</nav>
${GENRES.map((g) => `<div class="genre" id="${g.id}">
<h2 class="genre-h"><a href="g/${g.id}.html">${esc(g.name)}</a></h2>
${sets.filter((s) => s.genre === g).map((s) => setList(s, "d/", "h3")).join("\n")}
</div>`).join("\n")}
${searchJs}
<aside class="cta">
<h2>印刷・保存はWord版で</h2>
<p>ここにある文面は、すべて編集できるWordファイル（A4・1ページ）で販売しています。そのまま印刷でき、ロゴを入れたり表を足したりもできます。</p>
<p class="cta-links"><a class="btn" href="https://yumizeru.booth.pm/${UTM}">BOOTHのショップを見る</a><a class="btn sub" href="https://note.com/yumizeru_friday">noteで書き方のコツを読む</a></p>
</aside>
</main>
` + footer("");
fs.writeFileSync(path.join(out, "index.html"), index);

// サイトマップ
const today = new Date().toISOString().slice(0, 10);
const calcs = fs.existsSync(path.join(out, "c")) ? fs.readdirSync(path.join(out, "c")).map((f) => `${BASE}c/${f === "index.html" ? "" : f}`) : [];
const urls = [BASE, `${BASE}nenmatsu.html`, ...calcs, ...(cols.length ? [`${BASE}col/`, ...cols.map((c) => `${BASE}col/${c.slug}.html`)] : []), ...GENRES.map((g) => `${BASE}g/${g.id}.html`), ...docs.map((d) => `${BASE}d/${d.slug}.html`)];
fs.writeFileSync(path.join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `<url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`);
fs.writeFileSync(path.join(out, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${BASE}sitemap.xml\n`);
fs.writeFileSync(path.join(out, ".nojekyll"), "");
const noTip = docs.filter((d) => !d.tip).map((d) => d.slug);
const extra = Object.keys(TIPS).filter((k) => !docs.some((d) => d.slug === k));
if (noTip.length) console.log("解説なし:", noTip.join(" "));
if (extra.length) console.log("使われない解説:", extra.join(" "));
console.log(`${docs.length} pages, ${sets.length} sets, ${GENRES.length} genres`);
for (const g of GENRES) console.log(g.name, sets.filter((s) => s.genre === g).map((s) => `${s.n}${s.note ? "" : "(noteなし)"}`).join(" "));
