// 買い物のテンポを測る（tools/src/Tempo.elm）。1日＝1秒。
// 使い方: cd tools && elm make src/Tempo.elm --optimize --output=tempo.js && node run-tempo.js '{"clarity":0}' [種の数]
// 引数の JSON で設定を上書きする。種ごとに別プロセスで並べて走らせる。
const path = require("path");
const { fork } = require("child_process");
const base = { seed: 1, days: 640, clicks: 10, every: 1, perCatch: 1, perDay: 60, clarity: 2, milestone: 0, cost: 1, saving: false, signs: false, farm: 0 };

if (process.send) {
  process.on("message", (c) => {
    const { Elm } = require(path.join(__dirname, "tempo.js"));
    Elm.Tempo.init({ flags: c }).ports.tempoOut.subscribe((r) => process.send(r, () => process.exit()));
  });
} else {
  const over = JSON.parse(process.argv[2] || "{}");
  const seeds = Number(process.argv[3] || 3);
  const one = (c) => new Promise((ok) => { const p = fork(__filename); p.on("message", ok); p.send(c); });
  Promise.all(Array.from({ length: seeds }, (_, i) => one({ ...base, ...over, seed: i + 1 }))).then((rs) => {
    console.log("## " + JSON.stringify(over));
    rs.forEach((r, i) => report(i + 1, r));
  });
}

// 1年目の春〜夏（〜120日）、秋〜春（〜400日）、2年目の夏〜冬（〜最後）に分けて出す
function report(seed, { runs, buys }) {
  const last = runs[runs.length - 1].day;
  const start = runs[0].adults;
  const day = (f) => { const d = runs.find(f); return d ? d.day : "-"; };
  const bought = [...new Set(buys.map((b) => b.day))];
  const spans = [[0, 120], [120, 400], [400, last]].map(([a, b]) => {
    const q = runs.filter((d) => d.day > a && d.day <= b);
    const per = (k) => (q.reduce((n, d) => n + d[k], 0) / q.length).toFixed(1);
    const marks = [a, ...bought.filter((d) => d > a && d <= b), b];
    const wait = Math.max(...marks.slice(1).map((d, i) => d - marks[i]));
    return `${buys.filter((x) => x.day > a && x.day <= b).length}回 最長${wait}秒 1日(捕${per("caught")} 回${per("recovery")} 節${per("bonus")})`;
  });
  const sum = (k) => runs.reduce((n, d) => n + d[k], 0);
  console.log(`種${seed} ` + spans.join(" | "));
  console.log(`    低密度${day((d) => d.adults < start * 0.1)} 根絶${day((d) => d.total <= 0)} 収入の計${Math.round(sum("caught") + sum("recovery") + sum("bonus"))} 残${Math.round(runs[runs.length - 1].wallet)} 目標(草 メダカ フナ ドジョウ ゲンゴ ミズカ ヤゴ タニシ)${runs[runs.length - 1].goals.map((g) => Math.round(g * 100)).join("/")}`);
  if (process.env.LIST) console.log(buys.map((b) => `${b.day}:${b.item}(${Math.round(b.cost)})`).join(" "));
}
