import fs from "fs";
const s = fs.readFileSync(new URL("./site/main.js", import.meta.url), "utf8");
const i = 422000;
console.log(s.slice(i, i + 3500));
