import { getParagraphs } from "../services/docx.service.js";

const filePath = process.argv[2] || "docs/skripsi.docx";

getParagraphs(filePath)
  .then((paragraphs) => {
    console.log(`Total paragraphs: ${paragraphs.length}\n`);
    paragraphs.forEach((p, i) => {
      console.log(`[${i}] ${p}`);
    });
  })
  .catch((error) => {
    console.error("Error:", error.message);
    process.exit(1);
  });
