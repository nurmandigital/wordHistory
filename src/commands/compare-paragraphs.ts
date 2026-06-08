import { getParagraphs } from "../services/docx.service.js";
import { compareParagraphs } from "../services/compare.service.js";

const file1 = process.argv[2] || "docs/v1.docx";
const file2 = process.argv[3] || "docs/v2.docx";

async function main() {
  const paragraphs1 = await getParagraphs(file1);
  const paragraphs2 = await getParagraphs(file2);

  const changes = compareParagraphs(paragraphs1, paragraphs2);

  changes.forEach((change) => {
    if (change.type === "added") {
      console.log(`+ [${change.index}] ${change.value}`);
    } else if (change.type === "removed") {
      console.log(`- [${change.index}] ${change.value}`);
    } else {
      console.log(`  [${change.index}] ${change.value}`);
    }
  });
}

main().catch((error) => {
  console.error("Error:", error.message);
  process.exit(1);
});
