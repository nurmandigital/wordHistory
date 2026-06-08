const mammoth = require("mammoth");

async function readDocx(path: string) {
  const result = await mammoth.extractRawText({
    path,
  });

  console.log(result.value);
}

readDocx("docs/v1.docx");
