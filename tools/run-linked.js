// 3つのステージを続けて自動プレイする：node tools/run-linked.js [種] [探る回数 例 5,5,5] [受け持ち turns|channel|valley|terrace] [日数] [linked.js の場所]
const [seed = 1, clicks = '5,5,5', plan = 'turns', days = 720, file = './linked.js'] = process.argv.slice(2);
const { Elm } = require(require('path').resolve(__dirname, file));
Elm.Linked.init({ flags: { seed: +seed, clicks: clicks.split(',').map(Number), order: 'mixed', plan, days: +days } }).ports.linkedOut.subscribe(({ marks, notes }) => {
  console.log(`種${seed} ${clicks} ${plan}\n  ` + notes.join('\n  '));
  const p = (w) => `${String(Math.round(w.adults)).padStart(4)}匹 目標 ${w.goals.map((g) => Math.round(Math.min(g, 9.9) * 100)).join('/')}${w.settled ? ' ✓' : ''}`;
  for (const m of marks) console.log(`  ${String(m.day).padStart(5)} 谷 ${p(m.valley)} | 棚田 ${p(m.terrace)} | 入った数 ${m.entered}`);
});
