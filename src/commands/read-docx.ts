import { readDocx } from "../services/docx.service.js";

const filePath = process.argv[2] || "docs/skripsi.docx";

readDocx(filePath)
  .then((text) => {
    console.log(text);
  })
  .catch((error) => {
    console.error("Error:", error.message);
    process.exit(1);
  });
