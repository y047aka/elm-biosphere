// Usage: [SEED=1] node tools/run-headless.js [strategy indexes...]  (after: cd tools && elm make src/Headless.elm --output=headless.js)
const path = require("path");
const { Elm } = require(path.join(__dirname, "headless.js"));
const app = Elm.Headless.init({ flags: { picks: process.argv.slice(2).map(Number), seed: Number(process.env.SEED || 1) } });
app.ports.output.subscribe((s) => console.log(s));
