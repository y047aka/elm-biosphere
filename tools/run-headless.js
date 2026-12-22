// Usage: node tools/run-headless.js  (after: cd tools && elm make src/Headless.elm --output=headless.js)
const path = require("path");
const { Elm } = require(path.join(__dirname, "headless.js"));
const app = Elm.Headless.init({ flags: process.argv.slice(2).map(Number) });
app.ports.output.subscribe((s) => console.log(s));
