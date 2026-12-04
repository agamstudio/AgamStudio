import fs from "fs";
const s = fs.readFileSync(new URL("./site/main.js", import.meta.url), "utf8");
console.log("space-background", (s.match(/space-background/g) || []).length);
const i = s.indexOf("space-background");
if (i >= 0) console.log(s.slice(i - 100, i + 400));
