import fs from "fs";
const s = fs.readFileSync(new URL("./site/main.js", import.meta.url), "utf8");
const patterns = [
  "bg-white rounded-full",
  "animate-pulse",
  "blur-\\[100px\\]",
  "h-96 w-96",
  "overflow-hidden min-h-screen",
];
for (const p of patterns) {
  const re = new RegExp(p.replace(/\\/g, "\\"));
  const m = s.match(re);
  console.log(p, m ? s.indexOf(m[0]) : -1);
}
