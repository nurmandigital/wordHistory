const mammoth = require("mammoth");

async function exploreDocx(path: string) {
  const result = await mammoth.extractRawText({
    path,
  });

  const paragraphs = result.value
    .split("\n")
    .map((p: string) => p.trim())
    .filter((p: string) => p.length > 0);

  console.log("=== PARAGRAPHS ===\n");

  paragraphs.forEach((paragraph: string, index: number) => {
    console.log(`[${index}] ${paragraph}`);
  });
}

exploreDocx("docs/v1.docx");
