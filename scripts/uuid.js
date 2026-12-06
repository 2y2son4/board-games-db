import fs from "fs";
import crypto from "crypto";
import path from "path";

function addUniqueIds(filePath) {
  const abs = path.resolve(filePath);
  const data = JSON.parse(fs.readFileSync(abs, "utf8"));

  // Find the array: either root is an array, or it's the first array value inside the root object
  let arr;
  if (Array.isArray(data)) {
    arr = data;
  } else if (typeof data === "object" && data !== null) {
    const firstArrayKey = Object.keys(data).find((k) => Array.isArray(data[k]));
    if (!firstArrayKey) {
      console.error(`✗ ${filePath}: no array found, skipping.`);
      return;
    }
    arr = data[firstArrayKey];
  }

  if (!arr) {
    console.error(`✗ ${filePath}: no array found, skipping.`);
    return;
  }

  let added = 0;
  arr.forEach((item) => {
    if (!item.id) {
      item.id = crypto.randomUUID();
      added++;
    }
  });

  fs.writeFileSync(abs, JSON.stringify(data, null, 2), "utf8");
  console.log(
    `✓ ${filePath}: ${added} UUID(s) added, ${arr.length - added} already had one.`,
  );
}

const files = process.argv.slice(2);

if (files.length === 0) {
  console.error("Usage: node uuid.js <file1> [file2] ...");
  process.exit(1);
}

files.forEach(addUniqueIds);

// run in terminal "node scripts/uuid.js data/games.json data/oracles.json"