import { readDocx } from "../services/docx.service.js";
import { compareWords } from "../services/compare.service.js";

const file1 = process.argv[2] || "docs/v1.docx";
const file2 = process.argv[3] || "docs/v2.docx";

async function main() {
  const text1 = await readDocx(file1);
  const text2 = await readDocx(file2);

  const changes = compareWords(text1, text2);

  changes.forEach((change) => {
    if (change.type === "added") {
      console.log(`+ ${change.value}`);
    } else if (change.type === "removed") {
      console.log(`- ${change.value}`);
    } else {
      console.log(`  ${change.value}`);
    }
  });
}

main().catch((error) => {
  console.error("Error:", error.message);
  process.exit(1);
});
