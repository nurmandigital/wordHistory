const mammoth = require("mammoth");
const Diff = require("diff");

async function extractText(path: string): Promise<string> {
  const result = await mammoth.extractRawText({
    path,
  });

  return result.value;
}

async function compareDocs() {
  const oldText = await extractText("docs/v1.docx");
  const newText = await extractText("docs/v2.docx");

  const differences = Diff.diffLines(oldText, newText);

  differences.forEach((part: any) => {
    if (part.added) {
      console.log("[TAMBAH]", part.value);
    } else if (part.removed) {
      console.log("[HAPUS]", part.value);
    } else {
      console.log(part.value);
    }
  });
}

compareDocs();
