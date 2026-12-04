import fs from "fs";
const s = fs.readFileSync(new URL("./site/main.js", import.meta.url), "utf8");
const i = s.indexOf("mix-blend-difference");
console.log("cursor area", s.slice(i - 400, i + 600));
const j = s.indexOf("particle");
console.log("\n--- particle first ---\n", s.slice(j, j + 500));
