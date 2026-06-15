import fs from "fs";
import { readDocx } from "../services/docx.service.js";

const args = process.argv.slice(2);

// --help support
if (args.includes("--help")) {
  console.log("\nUsage: npm run read [filePath]");
  console.log("Example: npm run read docs/skripsi.docx");
  console.log("\nReads and displays the full text content of a DOCX file.\n");
  process.exit(0);
}

// Extra arguments check
if (args.length > 1) {
  console.error("\n❌ Error: Too many arguments.\n");
  console.log("Usage: npm run read [filePath]");
  console.log("Example: npm run read docs/skripsi.docx\n");
  process.exit(1);
}

const filePath = args[0]?.trim() || "docs/skripsi.docx";

// File existence check
if (!fs.existsSync(filePath)) {
  console.error(`\n❌ Error: File not found: ${filePath}\n`);
  process.exit(1);
}

readDocx(filePath)
  .then((text) => {
    console.log(text);
  })
  .catch((error) => {
    console.error(`\n❌ Error: ${error.message}\n`);
    process.exit(1);
  });
