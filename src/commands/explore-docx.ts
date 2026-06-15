import fs from "fs";
import { getParagraphs } from "../services/docx.service.js";

const args = process.argv.slice(2);

// --help support
if (args.includes("--help")) {
  console.log("\nUsage: npm run explore [filePath]");
  console.log("Example: npm run explore docs/skripsi.docx");
  console.log(
    "\nDisplays all paragraphs from a DOCX file with index numbers.\n",
  );
  process.exit(0);
}

// Extra arguments check
if (args.length > 1) {
  console.error("\n❌ Error: Too many arguments.\n");
  console.log("Usage: npm run explore [filePath]");
  console.log("Example: npm run explore docs/skripsi.docx\n");
  process.exit(1);
}

const filePath = args[0]?.trim() || "docs/skripsi.docx";

// File existence check
if (!fs.existsSync(filePath)) {
  console.error(`\n❌ Error: File not found: ${filePath}\n`);
  process.exit(1);
}

getParagraphs(filePath)
  .then((paragraphs) => {
    console.log(`Total paragraphs: ${paragraphs.length}\n`);
    paragraphs.forEach((p, i) => {
      console.log(`[${i}] ${p}`);
    });
  })
  .catch((error) => {
    console.error(`\n❌ Error: ${error.message}\n`);
    process.exit(1);
  });
