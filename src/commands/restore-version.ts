import { restoreVersion, loadMetadata } from "../services/version.service.js";

const documentPath = "docs/skripsi.docx";

// ambil versionId dari command line argument
const versionId = process.argv[2];

if (!versionId) {
  const metadata = loadMetadata(documentPath);
  console.log("Available versions:");
  metadata.versions.forEach((v) => {
    console.log(`- ${v.id} (${new Date(v.createdAt).toLocaleString()})`);
  });
  console.log("\nUsage: npm run restore <versionId>");
  process.exit(1);
}

restoreVersion(documentPath, versionId);
