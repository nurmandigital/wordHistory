const fs = require("fs");
const path = require("path");

interface Version {
  id: string;
  filename: string;
  createdAt: string;
  note?: string;
}

interface Metadata {
  document: string;
  versions: Version[];
}

async function restoreVersion(documentPath: string, versionId: string) {
  const documentDir = path.dirname(documentPath);

  const historyDir = path.join(documentDir, ".wordhistory");

  const metadataPath = path.join(historyDir, "metadata.json");

  if (!fs.existsSync(metadataPath)) {
    throw new Error("Metadata tidak ditemukan.");
  }

  const metadata: Metadata = JSON.parse(fs.readFileSync(metadataPath, "utf8"));

  const version = metadata.versions.find((v) => v.id === versionId);

  if (!version) {
    throw new Error(`Version ${versionId} tidak ditemukan`);
  }

  const versionFilePath = path.join(historyDir, "versions", version.filename);

  if (!fs.existsSync(versionFilePath)) {
    throw new Error("File version tidak ditemukan");
  }

  // backup dokumen aktif sebelum restore
  const backupPath = documentPath + ".backup";

  fs.copyFileSync(documentPath, backupPath);

  // restore
  fs.copyFileSync(versionFilePath, documentPath);

  console.log("✅ Restore berhasil");
  console.log(`Version: ${version.id}`);

  console.log(`Backup aktif: ${backupPath}`);
}

restoreVersion("docs/skripsi.docx", "20260608_204510");
