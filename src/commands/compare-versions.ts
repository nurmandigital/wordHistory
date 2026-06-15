import { compareVersions } from "../services/compare.service.js";
import { MetadataValidationError } from "../utils/metadata-validator.js";

const documentPath = "docs/skripsi.docx";
const args = process.argv.slice(2);

// --help support
if (args.includes("--help")) {
  console.log("\nUsage: npm run compare-versions <versionId1> <versionId2>");
  console.log(
    "Example: npm run compare-versions 20260608_223720 20260608_224119",
  );
  console.log("Example: npm run compare-versions 20260608_223720 current");
  console.log(
    "\nCompares two saved versions of the document paragraph by paragraph.\n",
  );
  process.exit(0);
}

// Filter out --help before counting
const positionalArgs = args.filter((a) => !a.startsWith("--"));

// Missing required arguments
if (positionalArgs.length < 2) {
  console.error("\n❌ Error: Two version IDs are required.\n");
  console.log("Usage: npm run compare-versions <versionId1> <versionId2>");
  console.log(
    "Example: npm run compare-versions 20260608_223720 20260608_224119",
  );
  console.log("Example: npm run compare-versions 20260608_223720 current\n");
  process.exit(1);
}

// Extra arguments check
if (positionalArgs.length > 2) {
  console.error("\n❌ Error: Too many arguments.\n");
  console.log("Usage: npm run compare-versions <versionId1> <versionId2>");
  console.log(
    "Example: npm run compare-versions 20260608_223720 20260608_224119\n",
  );
  process.exit(1);
}

const versionId1 = positionalArgs[0].trim();
const versionId2 = positionalArgs[1].trim();

// Empty string guard
if (!versionId1 || !versionId2) {
  console.error("\n❌ Error: Version IDs cannot be empty.\n");
  console.log("Usage: npm run compare-versions <versionId1> <versionId2>\n");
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
