const mammoth = require("mammoth");
const Diff = require("diff");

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

  const maxLength = Math.max(oldParagraphs.length, newParagraphs.length);

  for (let i = 0; i < maxLength; i++) {
    const oldP = oldParagraphs[i] || "";
    const newP = newParagraphs[i] || "";

    if (oldP === newP) {
      console.log(`\n✓ Paragraf ${i + 1}`);
      console.log(oldP);
      continue;
    }

    console.log(`\n~ Paragraf ${i + 1} BERUBAH`);

    const changes = Diff.diffWords(oldP, newP);

    changes.forEach((part: any) => {
      if (part.added) {
        console.log("🟢", part.value);
      } else if (part.removed) {
        console.log("🔴", part.value);
      } else {
        console.log(part.value);
      }
    });
  }
}

main();
