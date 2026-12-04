import fs from "fs";
const s = fs.readFileSync(new URL("./site/main.js", import.meta.url), "utf8");
for (const needle of [
  "Star",
  "star",
  "particle",
  "Canvas",
  "absolute inset-0",
  "mix-blend-difference",
  "cursor-dot",
  "rounded-full fixed",
]) {
  const i = s.indexOf(needle);
  console.log(needle, i >= 0 ? i : "no");
}
