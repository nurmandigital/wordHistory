import { restoreVersion, loadMetadata } from "../services/version.service.js";
import { MetadataValidationError } from "../utils/metadata-validator.js";

const documentPath = "docs/skripsi.docx";
const args = process.argv.slice(2);

// --help support
if (args.includes("--help")) {
  console.log("\nUsage: npm run restore <versionId>");
  console.log("Example: npm run restore 20260608_223720");
  console.log("\nRestores a previously saved version of the document.");
  console.log("Run without arguments to see available versions.\n");
  process.exit(0);
}

// Extra arguments check
if (args.length > 1) {
  console.error("\n❌ Error: Too many arguments.\n");
  console.log("Usage: npm run restore <versionId>");
  console.log("Example: npm run restore 20260608_223720\n");
  process.exit(1);
}

const versionId = args[0]?.trim() || "";

/**
 * Wrapped in async IIFE because restoreVersion is now async.
 * It validates version file integrity (existence, readability, DOCX structure)
 * using mammoth before performing any backup or overwrite.
 */
(async () => {
  try {
    if (!versionId) {
      const metadata = loadMetadata(documentPath);
      const currentVersionId = metadata.currentVersion.versionId;
      const latestVersion =
        metadata.versions[metadata.versions.length - 1]?.id || null;

      console.log("Available versions:");
      metadata.versions.forEach((v) => {
        let indicator = "";

        // Mark current version
        if (currentVersionId === v.id) {
          const restoredAt = metadata.currentVersion.restoredAt
            ? ` (restored ${new Date(metadata.currentVersion.restoredAt).toLocaleString()})`
            : "";
          indicator = ` ← CURRENT${restoredAt}`;
        }
        // Mark latest version
        else if (v.id === latestVersion && currentVersionId === null) {
          indicator = " ← CURRENT (latest)";
        } else if (v.id === latestVersion) {
          indicator = " [LATEST]";
        }

        console.log(
          `- ${v.id} (${new Date(v.createdAt).toLocaleString()})${indicator}`,
        );
      });
      console.log("\nUsage: npm run restore <versionId>");
      process.exit(1);
    }

    const backupPath = await restoreVersion(documentPath, versionId);
    console.log("✅ Version restored");
    console.log(`Versi: ${versionId}`);
    console.log(`File backup: ${backupPath}`);
  } catch (error: any) {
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
  }
})();
