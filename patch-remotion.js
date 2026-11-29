#!/usr/bin/env node
const fs = require("fs");
const path = require("path");

const target = path.join(
  __dirname,
  "node_modules/@remotion/renderer/dist/compositor/get-executable-path.js"
);

if (!fs.existsSync(target)) {
  console.log("remotion belum keinstall, patch dilewat");
  process.exit(0);
}

let src = fs.readFileSync(target, "utf8");
if (src.includes("process.platform === 'android'")) {
  console.log("patch android udah ada");
  process.exit(0);
}

const anchor = "const getExecutableDir = (indent, logLevel) => {\n    switch (process.platform) {";
const inject =
  "const getExecutableDir = (indent, logLevel) => {\n" +
  "    if (process.platform === 'android') {\n" +
  "        return path_1.default.resolve(__dirname, '../../../../../bin');\n" +
  "    }\n" +
  "    switch (process.platform) {";

if (!src.includes(anchor)) {
  console.error("anchor nggak ketemu, versi remotion beda");
  process.exit(1);
}

fs.writeFileSync(target, src.replace(anchor, inject));
console.log("patch android dipasang");
