import { saveVersion } from "../services/version.service.js";
import { MetadataValidationError } from "../utils/metadata-validator.js";

const documentPath = "docs/skripsi.docx";
const message = process.argv.slice(2).join(" ").trim() || undefined;

saveVersion(documentPath, message)
  .then((versionId) => {
    if (!versionId) {
      process.exit(0);
    }
    if (message) {
      console.log(`📝 Message: ${message}`);
    }
  })
  .catch((error) => {
    if (error instanceof MetadataValidationError) {
      console.error(`\n❌ ${error.message}`);
      console.error(`\nLokasi: ${error.metadataPath}`);

      if (error.backupPath) {
        console.error(`\nBackup dibuat: ${error.backupPath}`);
      }

      console.error(`\nRecovery: ${error.recoveryHint}\n`);
      process.exit(1);
    }

    console.error(`\n❌ Error: ${error.message}\n`);
    process.exit(1);
  });
