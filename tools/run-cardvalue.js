// Usage: node tools/run-cardvalue.js <seed> <day> [strategy]  (after: cd tools && elm make src/CardValue.elm --optimize --output=cardvalue.js)
const path = require("path");
const { Elm } = require(path.join(__dirname, "cardvalue.js"));
const [seed, day, strategy] = process.argv.slice(2).map(Number);
const app = Elm.CardValue.init({ flags: [seed || 1, day || 60, strategy || 0] });
app.ports.out.subscribe((s) => console.log(s));
