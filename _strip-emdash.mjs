import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const files = [
  "site/main.js",
  "site/games.js",
  "games.html",
  "build-projects.mjs",
];
const em = "\u2014"; // —
for (const f of files) {
  const p = path.join(dir, f);
  let s = fs.readFileSync(p, "utf8");
  const n = (s.match(new RegExp(em, "g")) || []).length;
  if (n) {
    s = s.split(em).join(", ");
    fs.writeFileSync(p, s);
    console.log(f, "replaced", n);
  } else console.log(f, "no em dash");
}
