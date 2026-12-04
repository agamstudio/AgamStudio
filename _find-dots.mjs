import fs from "fs";
const s = fs.readFileSync(new URL("./site/main.js", import.meta.url), "utf8");
const needle = "absolute top-";
let i = 0,
  n = 0;
while (n < 5 && (i = s.indexOf(needle, i + 1)) !== -1) {
  const chunk = s.slice(i, i + 180);
  if (chunk.includes("rounded-full") && chunk.includes("%")) {
    console.log("---", n, "---");
    console.log(chunk);
    n++;
  }
}
