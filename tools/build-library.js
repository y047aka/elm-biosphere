#!/usr/bin/env node
// 調査資料（docs/research/*.md）の印を付けた文から、ゲームの「資料」（src/Domain/Library/Text.elm）を作る。
//
//   node tools/build-library.js          作り直す
//   node tools/build-library.js --check  作り直しが要るかだけ確かめる（要るなら終了コード 1）
//
// 印の書き方は docs/design/library.md。
const fs = require("fs");
const path = require("path");

const FORBIDDEN = ["駆除", "連続捕獲装置"]; // ゲームの中では使わない言葉
const READINGS = { 本文: "ReadPassage", 要旨: "ReadSummary", 要約のみ: null }; // null はゲームに載せられない
const GITHUB = "https://github.com/y047aka/elm-biosphere/blob/main/docs/research/";

const root = process.env.LIBRARY_ROOT || path.join(__dirname, "..");
const research = path.join(root, "docs", "research");
const target = path.join(root, "src", "Domain", "Library", "Text.elm");

const errors = [];
const linesOf = (file) =>
  fs.readFileSync(path.join(research, file), "utf8").split("\n").map((text, i) => ({ text, at: `docs/research/${file}:${i + 1}` }));

// 文献一覧の表 → { R48: { reading, name, url, row, at } }
function readBibliography() {
  const works = {};
  for (const { text, at } of linesOf("bibliography.md")) {
    if (!/^\| R\d+ \|/.test(text)) continue;
    const cells = text.replace(/^\|/, "").replace(/\|\s*$/, "").split(" | ").map((c) => c.trim());
    const [id, work, , reading, , , name = ""] = cells;
    if (works[id]) errors.push(`${at} ${id} が2回出てきます`);
    if (!(reading in READINGS)) errors.push(`${at} ${id} の「確認」は 本文・要旨・要約のみ のどれかにしてください（いまは「${reading}」）`);
    works[id] = { id, reading, name, url: (work.match(/https?:\/\/[^\s<>（）|]+/) || [])[0], closed: work.includes("閲覧できない"), at };
  }
  return works;
}

// 印の付いた文を、項目（ファイルの始めの2桁の番号）ごとに集める
function readTopics(files) {
  const topics = {};
  const marked = [];
  for (const file of files) {
    const number = file.slice(0, 2);
    for (const { text, at } of linesOf(file)) {
      const label = text.match(/^<!-- ゲームの資料: (\S+) (.+) -->$/);
      if (label) topics[number] = { number, file, icon: label[1], title: label[2], facts: [], inGame: [] };
      const line = text.match(/^\s*- (📖|🎮)(\d\d)? (.+)$/u);
      if (line) marked.push({ kind: line[1], home: number, number: line[2] || number, body: line[3].trim(), at });
      else if (/📖|🎮/u.test(text) && !label && !/の🎮の文/u.test(text)) errors.push(`${at} 印の書き方が違います（「- 📖 文。[R48]」「- 🎮 文。」）`);
    }
  }
  // その項目のファイルに書いた文を先に、ほかのファイルから送った文を後に並べる
  for (const own of [true, false])
    for (const m of marked.filter((m) => (m.home === m.number) === own)) {
      if (!topics[m.number]) errors.push(`${m.at} 項目 ${m.number} がありません（ファイルの始めに <!-- ゲームの資料: 絵文字 題 --> が要ります）`);
      else topics[m.number][m.kind === "📖" ? "facts" : "inGame"].push(m);
    }
  return Object.values(topics).sort((a, b) => a.number.localeCompare(b.number));
}

const string = (s) => `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;

// {broodSuccess} を Numbers.broodSuccess にした Elm の式
function sentence(body, at) {
  for (const word of FORBIDDEN) if (body.includes(word)) errors.push(`${at} ゲームで使わない言葉「${word}」が入っています`);
  if (/\*\*|`|\]\(|<br>|R\d\d/.test(body)) errors.push(`${at} 印を付けた文では、強調・コード・リンク・文の途中の出典は使えません`);
  const parts = body.split(/(\{[^}]*\})/).filter((p) => p !== "");
  return parts
    .map((p) => {
      if (!/^\{/.test(p)) return string(p);
      if (!/^\{[a-z][A-Za-z0-9]*\}$/.test(p)) errors.push(`${at} 数値の名前が正しくありません：${p}`);
      return "Numbers." + p.slice(1, -1);
    })
    .join(" ++ ");
}

function fact({ body, at }, works, used) {
  const tail = body.match(/((?:\[R\d+\](?:（[^（）]*ページ）)?)+)$/);
  if (!tail) {
    errors.push(`${at} 出典がありません（文の終わりに [R48] のように書きます）`);
    return null;
  }
  const from = [];
  for (const [, id, pages = ""] of tail[1].matchAll(/\[(R\d+)\](?:（([^（）]*ページ)）)?/g)) {
    const work = works[id];
    if (!work) errors.push(`${at} ${id} が文献一覧にありません`);
    else {
      if (READINGS[work.reading] === null) errors.push(`${at} ${id} は「要約のみ」の文献なので、ゲームに載せられません`);
      if (work.closed) errors.push(`${at} ${id} は閲覧できない文献なので、ゲームに載せられません`);
      if (!work.name) errors.push(`${work.at} ${id} をゲームで使うので「短い名前」を書いてください`);
      if (!work.url) errors.push(`${work.at} ${id} の URL がありません`);
      used.add(id);
      from.push(`cite ${id.toLowerCase()} ${string(pages)}`);
    }
  }
  return `{ text = ${sentence(body.slice(0, -tail[1].length).trim(), at)}, from = [ ${from.join(", ")} ] }`;
}

const list = (items, indent) => (items.length === 0 ? " []" : `\n${indent}[ ${items.join(`\n${indent}, `)}\n${indent}]`);

function generate() {
  const files = fs.readdirSync(research).filter((f) => /^\d\d-.*\.md$/.test(f)).sort();
  const works = readBibliography();
  const topics = readTopics(files);
  const used = new Set();
  const entries = topics.map((t) => {
    if (t.facts.length + t.inGame.length === 0) errors.push(`docs/research/${t.file} 印の付いた文が1つもありません`);
    const name = "topic" + t.number;
    const facts = t.facts.map((f) => fact(f, works, used)).filter(Boolean);
    const inGame = t.inGame.map((g) => sentence(g.body, g.at));
    return {
      name,
      code: `${name} : Topic
${name} =
    { icon = ${string(t.icon)}
    , title = ${string(t.title)}
    , facts =${list(facts, "        ")}
    , inGame =${list(inGame, "        ")}
    , document = ${string(GITHUB + t.file)}
    }`,
    };
  });
  if (entries.length === 0) errors.push("項目が1つもありません");
  if (errors.length > 0) return null;
  const sources = [...used]
    .sort()
    .map((id) => `${id.toLowerCase()} : Source\n${id.toLowerCase()} =\n    { name = ${string(works[id].name)}, url = ${string(works[id].url)}, reading = ${READINGS[works[id].reading]} }`);
  const usesNumbers = entries.some((e) => e.code.includes("Numbers."));
  return `module Domain.Library.Text exposing (first, topics)

{-| ゲームの「資料」の文と出典。

**このファイルは自動で作られる。直接は直さない。**
docs/research/ の文を直してから、\`node tools/build-library.js\` を実行する（書き方は docs/design/library.md）。

@docs first, topics

-}

import Domain.Library exposing (Reading(..), Source, Topic, cite)
${usesNumbers ? "import Domain.Library.Numbers as Numbers\n" : ""}

{-| 始めに開く項目
-}
first : Topic
first =
    ${entries[0].name}


topics : List Topic
topics =
    [ ${entries.map((e) => e.name).join(", ")} ]


${entries.map((e) => e.code).join("\n\n\n")}



-- 出典（番号は docs/research/bibliography.md）


${sources.join("\n\n\n")}
`;
}

const code = generate();
if (code === null) {
  console.error("資料を作れません：\n" + errors.map((e) => "  " + e).join("\n"));
  process.exit(1);
}
const current = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : "";
if (process.argv.includes("--check")) {
  if (current !== code) {
    console.error("src/Domain/Library/Text.elm が古くなっています。node tools/build-library.js を実行してください。");
    process.exit(1);
  }
} else if (current !== code) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, code);
  console.log("src/Domain/Library/Text.elm を作りました");
}
