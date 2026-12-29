// tools/check.sh から使う。画面のスタイルの書きまちがいと、ゲームの計算を確かめる
const fs = require("fs");
const path = require("path");
const { Elm } = require(path.join(__dirname, "check.js"));

const html = fs.readFileSync(path.join(__dirname, "..", "docs", "index.html"), "utf8");
const css = html.match(/<style>([\s\S]*?)<\/style>/)[1].replace(/\/\*[\s\S]*?\*\//g, "");
let depth = 0;
let balanced = true;
for (const c of css) {
  depth += c === "{" ? 1 : c === "}" ? -1 : 0;
  if (depth < 0) balanced = false;
}

Elm.Check.init().ports.results.subscribe((fromElm) => {
  const results = [{ name: "スタイルの { } の数が合っている（消し残しがない）", passed: balanced && depth === 0 }, ...fromElm];
  results.forEach(({ name, passed }) => console.log(`${passed ? "○" : "×"} ${name}`));
  process.exitCode = results.every((r) => r.passed) ? 0 : 1;
});
