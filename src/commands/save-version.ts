import { saveVersion } from "../services/version.service.js";
import { MetadataValidationError } from "../utils/metadata-validator.js";

const documentPath = "docs/skripsi.docx";
const args = process.argv.slice(2);

// --help support
if (args.includes("--help")) {
  console.log("\nUsage: npm run save [message]");
  console.log('Example: npm run save "Edit bab 1"');
  console.log("\nSaves the current document as a new version snapshot.");
  console.log("Message is optional and will be stored as a note.\n");
  process.exit(0);
}

// Extra arguments check
if (args.length > 1) {
  console.error("\n❌ Error: Too many arguments.\n");
  console.log("Usage: npm run save [message]");
  console.log('Example: npm run save "Edit bab 1"\n');
  process.exit(1);
}

const message = args[0]?.trim() || undefined;

saveVersion(documentPath, message)
  .then((versionId) => {
    if (!versionId) {
      console.log("⚠️ Tidak ada perubahan sejak versi terakhir.");
      process.exit(0);
    }
    console.log("✅ Version saved");
    console.log(`${versionId}.docx`);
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
