import { getTimeline } from "../services/timeline.service.js";
import { MetadataValidationError } from "../utils/metadata-validator.js";

const documentPath = "docs/skripsi.docx";

try {
  const timeline = getTimeline(documentPath);

  if (timeline.length === 0) {
    console.log("\nTimeline for: skripsi.docx\n");
    console.log("No versions saved yet.");
    console.log("Use 'npm run save' to create first version.\n");
    process.exit(0);
  }

  console.log(`\nTimeline for: skripsi.docx\n`);

  timeline.forEach((entry) => {
    let tags = "";
    if (entry.isCurrent) tags += " [CURRENT]";
    if (entry.isLatest) tags += " [LATEST]";

    console.log(`● ${entry.id}${tags}`);
    if (entry.note) {
      console.log(`  ${entry.note}`);
    }
    if (entry.diffSummary) {
      const { added, removed, modified } = entry.diffSummary;
      console.log(`  Changes: +${added} -${removed} ~${modified}`);
    } else {
      console.log(`  Changes: Initial snapshot`);
    }
    console.log(`  Created: ${new Date(entry.createdAt).toLocaleString()}`);
    console.log();
  });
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
