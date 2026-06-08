import { getParagraphs } from "../services/docx.service.js";

const file1 = process.argv[2] || "docs/v1.docx";
const file2 = process.argv[3] || "docs/v2.docx";

async function main() {
  const paragraphs1 = await getParagraphs(file1);
  const paragraphs2 = await getParagraphs(file2);

  console.log(`File 1: ${file1}`);
  console.log(`Total paragraphs: ${paragraphs1.length}\n`);
  paragraphs1.forEach((p, i) => {
    console.log(`[${i}] ${p}`);
  });

  console.log(`\n${"=".repeat(80)}\n`);

  console.log(`File 2: ${file2}`);
  console.log(`Total paragraphs: ${paragraphs2.length}\n`);
  paragraphs2.forEach((p, i) => {
    console.log(`[${i}] ${p}`);
  });
}

main().catch((error) => {
  console.error("Error:", error.message);
  process.exit(1);
});
