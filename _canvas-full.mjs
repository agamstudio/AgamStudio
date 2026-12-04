import fs from "fs";
const s = fs.readFileSync(new URL("./site/main.js", import.meta.url), "utf8");
const needle = 'b.jsx("canvas",{ref:a,className:"fixed top-0 left-0 w-full h-full pointer-events-none z-0"})';
const i = s.indexOf(needle);
console.log("idx", i);
console.log(s.slice(i - 3500, i + needle.length + 50));
