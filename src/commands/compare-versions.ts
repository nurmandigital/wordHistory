import { compareVersions } from "../services/compare.service.js";
import { MetadataValidationError } from "../utils/metadata-validator.js";

const documentPath = "docs/skripsi.docx";
const versionId1 = process.argv[2];
const versionId2 = process.argv[3];

if (!versionId1 || !versionId2) {
  console.log("Usage: npm run compare-versions <versionId1> <versionId2>");
  console.log(
    "Example: npm run compare-versions 20260608_223720 20260608_224119",
  );
  console.log("Example: npm run compare-versions 20260608_223720 current");
  process.exit(1);
}

compareVersions(documentPath, versionId1, versionId2)
  .then((result) => {
    console.log(`\n📄 Document: ${result.documentName}`);
    console.log(`\n📊 Comparison Summary:`);
    console.log(
      `   Old Version: ${result.oldVersion.id} (${result.oldVersion.paragraphCount} paragraphs)`,
    );
    console.log(
      `   New Version: ${result.newVersion.id} (${result.newVersion.paragraphCount} paragraphs)`,
    );
    console.log(`\n📈 Changes:`);
    console.log(`   Added:      ${result.summary.addedParagraphs} paragraphs`);
    console.log(
      `   Removed:    ${result.summary.removedParagraphs} paragraphs`,
    );
    console.log(
      `   Modified:   ${result.summary.modifiedParagraphs} paragraphs`,
    );
    console.log(
      `   Unchanged:  ${result.summary.unchangedParagraphs} paragraphs`,
    );
    console.log(`\n📝 Paragraph-by-Paragraph Comparison:\n`);

    result.paragraphs.forEach((para) => {
      if (para.type === "added") {
        console.log(`+ [${para.index}] ${para.newContent}`);
      } else if (para.type === "removed") {
        console.log(`- [${para.index}] ${para.oldContent}`);
      } else if (para.type === "modified") {
        console.log(`~ [${para.index}] OLD: ${para.oldContent}`);
        console.log(`~ [${para.index}] NEW: ${para.newContent}`);
      } else {
        console.log(`  [${para.index}] ${para.oldContent}`);
      }
    });

    console.log(
      `\n⏰ Compared at: ${new Date(result.comparedAt).toLocaleString()}\n`,
    );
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
