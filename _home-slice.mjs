import fs from "fs";
const s = fs.readFileSync(new URL("./site/main.js", import.meta.url), "utf8");
const i = s.indexOf('id:"home"');
console.log("idx", i);
console.log(s.slice(i, i + 2800));
