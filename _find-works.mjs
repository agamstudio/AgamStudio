import fs from "fs";
const s = fs.readFileSync(new URL("./site/main.js", import.meta.url), "utf8");
let i = -1;
while ((i = s.indexOf("Works", i + 1)) !== -1) {
  console.log(i, s.slice(i - 80, i + 120));
}
