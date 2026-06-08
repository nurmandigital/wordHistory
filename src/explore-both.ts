const mammoth = require("mammoth");

async function getParagraphs(path: string): Promise<string[]> {
  const result = await mammoth.extractRawText({
    path,
  });

  return result.value
    .split("\n")
    .map((p: string) => p.trim())
    .filter((p: string) => p.length > 0);
}

async function main() {
  const oldParagraphs = await getParagraphs("docs/v1.docx");
  const newParagraphs = await getParagraphs("docs/v2.docx");

  console.log("=== OLD ===");
  console.log(oldParagraphs);

  console.log("\n=== NEW ===");
  console.log(newParagraphs);
}

main();
