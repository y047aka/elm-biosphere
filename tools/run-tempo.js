// 応援の収入と買い物のテンポを測る（tools/src/Tempo.elm）。1日＝1秒。
// 使い方: tools/build-tempo.sh && node tools/run-tempo.js '{"clicks":3}' [種の数] [最初の種]
// 引数の JSON で設定を上書きする。種ごとに別プロセスで並べて走らせる。LIST=1 で買い物の一覧も出す。
const path = require("path");
const { fork } = require("child_process");
const base = { seed: 1, days: 640, clicks: 10, aids: true, farm: 0, order: "mixed", skip: "" };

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

// 1年目の春〜夏（〜120日）、秋〜春（〜400日）、2年目の夏〜冬（〜最後）に分けて出す
function report(seed, { runs, buys }) {
  const last = runs[runs.length - 1];
  const start = runs[0].adults;
  const day = (f) => { const d = runs.find(f); return d ? d.day : "-"; };
  const bought = [...new Set(buys.map((b) => b.day))];
  const spans = [[0, 120], [120, 400], [400, last.day]].map(([a, b]) => {
    const q = runs.filter((d) => d.day > a && d.day <= b);
    const per = (k) => (q.reduce((n, d) => n + d[k], 0) / q.length).toFixed(1);
    const marks = [a, ...bought.filter((d) => d > a && d <= b), b];
    const wait = Math.max(...marks.slice(1).map((d, i) => d - marks[i]));
    return `${buys.filter((x) => x.day > a && x.day <= b).length}回 最長${wait}秒 1日${per("income")}`;
  });
  const late = buys.filter((b) => b.day > 180);
  const pct = (d) => Math.round(100 * runs[Math.min(d, runs.length) - 1].recovery);
  console.log(`種${seed} ` + spans.join(" | "));
  let seen = 0;
  const learned = [];
  runs.forEach((d) => { for (; seen < d.learned.length; seen++) learned.push(d.day + "日:" + d.learned[d.learned.length - 1 - seen]); });
  console.log("    習得 " + learned.join(" "));
  runs.filter((d) => d.report.length).forEach((d) => console.log("    " + d.report[0] + "：" + (d.report.slice(1).join(" / ") || "困りごとなし")));
  console.log(`    低密度${day((d) => d.adults < start * 0.1)}日 根絶${day((d) => d.total <= 0)}日 目標の達成${day((d) => d.goals.every((g) => g >= 1))}日 最後の買物${buys.length ? buys[buys.length - 1].day : "-"}日 180日〜の品${new Set(late.map((b) => b.item)).size}種類 残りの応援${Math.round(last.support)}`);
  console.log(`    回復 120日${pct(120)}% 180日${pct(180)}% 365日${pct(365)}% 450日${pct(450)}% 最後${pct(9999)}% | 虫(ゲンゴ ミズカ ヤゴ)${last.insects.map((x) => x.toFixed(0)).join("/")}`);
  if (process.env.LIST) console.log(buys.map((b) => `${b.day}:${b.item}(${Math.round(b.cost)})`).join(" "));
}
