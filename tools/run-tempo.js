// 習得のテンポと池の戻り方を測る（tools/src/Tempo.elm）。1日＝1秒。
// 使い方: tools/build-tempo.sh && node tools/run-tempo.js '{"clicks":3}' [種の数] [最初の種]
// 引数の JSON で設定を上書きする。種ごとに別プロセスで並べて走らせる。
const path = require("path");
const { fork } = require("child_process");
const base = { seed: 1, terrace: false, days: 640, clicks: 10, aids: true, farm: 0, order: "mixed", skip: "", carried: [], points: -1, village: false, upstream: 1, closing: false, works: [] };

if (process.send) {
  process.on("message", (c) => {
    const { Elm } = require(path.join(__dirname, "tempo.js"));
    Elm.Tempo.init({ flags: c }).ports.tempoOut.subscribe((r) => process.send(r, () => process.exit()));
  });
} else {
  const over = JSON.parse(process.argv[2] || "{}");
  const seeds = Number(process.argv[3] || 3);
  const from = Number(process.argv[4] || 1);
  const one = (c) => new Promise((ok) => { const p = fork(__filename); p.on("message", ok); p.send(c); });
  Promise.all(Array.from({ length: seeds }, (_, i) => one({ ...base, ...over, seed: i + from }))).then((rs) => {
    console.log("## " + JSON.stringify(over));
    rs.forEach((r, i) => report(i + from, r));
  });
}

function report(seed, { runs }) {
  const last = runs[runs.length - 1];
  const start = runs[0].adults;
  const day = (f) => { const d = runs.find(f); return d ? d.day : "-"; };
  const at = (d) => runs[Math.min(d, runs.length) - 1];
  const pct = (x) => Math.round(100 * x);
  const learned = [];
  let seen = 0;
  runs.forEach((d) => { for (; seen < d.learned.length; seen++) learned.push(d.day + "日:" + d.learned[d.learned.length - 1 - seen]); });
  console.log(`種${seed} 習得 ` + learned.join(" "));
  runs.filter((d) => d.report.length).forEach((d) => console.log("    " + d.report[0] + "：" + (d.report.slice(1).join(" / ") || "困りごとなし")));
  console.log(`    低密度${day((d) => d.adults < start * 0.1)}日 根絶${day((d) => d.total <= 0)}日 目標の達成${day((d) => d.goals.every((g) => g >= 1))}日 協力者${last.volunteers}人 ポイント${last.points}`);
  console.log("    " + [120, 180, 365, 450, last.day].map((d) => `${d}日 回復${pct(at(d).recovery)}% 水草${pct(at(d).plants)}% 透明度${Math.round(at(d).clear)}cm`).join(" | "));
  console.log(`    虫(ゲンゴ ミズカ ヤゴ)${last.insects.map((x) => x.toFixed(0)).join("/")}`);
}
