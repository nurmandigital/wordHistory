import { saveVersion } from "../services/version.service.js";

const documentPath = "docs/skripsi.docx";

saveVersion(documentPath).catch((error) => {
  console.error("Error:", error.message);
  process.exit(1);
});
