import fs from "fs";
const s = fs.readFileSync(new URL("./site/main.js", import.meta.url), "utf8");
const needle = "pointer-events-none z-0";
const i = s.indexOf(needle);
console.log(i);
console.log(s.slice(Math.max(0, i - 200), i + 1200));
