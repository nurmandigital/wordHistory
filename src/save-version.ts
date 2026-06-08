const fs = require("fs");
const path = require("path");
const dayjs = require("dayjs");
const { generateFileHash } = require("./utils/hash");

interface Version {
  id: string;
  filename: string;
  hash: string;
  createdAt: string;
  note?: string;
}

interface Metadata {
  document: string;
  versions: Version[];
}

async function saveVersion(documentPath: string) {
  // cek file ada atau tidak
  if (!fs.existsSync(documentPath)) {
    throw new Error(`File tidak ditemukan: ${documentPath}`);
  }

  const documentDir = path.dirname(documentPath);
  const documentName = path.basename(documentPath);

  const historyDir = path.join(documentDir, ".wordhistory");
  const versionsDir = path.join(historyDir, "versions");
  const metadataPath = path.join(historyDir, "metadata.json");

  // buat folder jika belum ada
  fs.mkdirSync(versionsDir, { recursive: true });

  // timestamp
  const versionId = dayjs().format("YYYYMMDD_HHmmss");

  const versionFileName = `${versionId}.docx`;

  const destinationPath = path.join(versionsDir, versionFileName);
  const currentHash = generateFileHash(documentPath);
  // copy file
  fs.copyFileSync(documentPath, destinationPath);

  let metadata: Metadata = {
    document: documentName,
    versions: [],
  };

  // baca metadata lama
  if (fs.existsSync(metadataPath)) {
    metadata = JSON.parse(fs.readFileSync(metadataPath, "utf8"));
  }
  const lastVersion = metadata.versions[metadata.versions.length - 1];

  if (lastVersion && lastVersion.hash === currentHash) {
    console.log("⚠️ Tidak ada perubahan sejak versi terakhir.");

    return;
  }

  // tambah versi baru
  metadata.versions.push({
    id: versionId,
    filename: versionFileName,
    hash: currentHash,
    createdAt: new Date().toISOString(),
  });

  // simpan metadata
  fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));

  console.log("✅ Version saved");
  console.log(versionFileName);
}

saveVersion("docs/skripsi.docx");
