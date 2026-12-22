// Usage: node tools/run-cardvalue.js <seed> <level>  (after: cd tools && elm make src/CardValue.elm --optimize --output=cardvalue.js)
const path = require("path");
const { Elm } = require(path.join(__dirname, "cardvalue.js"));
const [seed, level] = process.argv.slice(2).map(Number);
const app = Elm.CardValue.init({ flags: [seed || 1, level || 10] });
app.ports.out.subscribe((s) => console.log(s));
