// 3つ目のステージを自動プレイする：node tools/run-linked.js [種] [習得の順 net/half/gear/traps/people/restore/none] [分け方 0〜4（4分のいくつ）/season/need/leave/later] [日数] [linked.js の場所] [short]
const [seed = 1, order = 'half', plan = '1', days = 1800, file = './linked.js', short] = process.argv.slice(2);
const { Elm } = require(require('path').resolve(__dirname, file));
Elm.Linked.init({ flags: { seed: +seed, order, plan, days: +days } }).ports.linkedOut.subscribe(({ marks, notes }) => {
  console.log(`種${seed} 習得${order} 分け方${plan}：${notes.join(' ')}`);
  const p = (w) => `${String(Math.round(w.adults)).padStart(4)}匹 ${w.goals.map((g) => Math.round(Math.min(g, 9.9) * 100)).join('/')}${w.settled ? ' ✓' : ''}`;
  if (!short) for (const m of marks) console.log(`  ${String(m.day).padStart(5)} 小${m.split}人 ${p(m.upper)} | 大 ${p(m.lower)} | 入った数 ${m.entered}`);
});
