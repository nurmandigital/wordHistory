import fs from "fs";
import path from "path";
import dayjs from "dayjs";

import { generateFileHash } from "../utils/hash.js";
import { Metadata } from "../types/metadata.js";
import { Version } from "../types/version.js";

function getHistoryPaths(documentPath: string) {
  const documentDir = path.dirname(documentPath);
  const documentName = path.basename(documentPath);
  const historyDir = path.join(documentDir, ".wordhistory");
  const versionsDir = path.join(historyDir, "versions");
  const metadataPath = path.join(historyDir, "metadata.json");

  return {
    documentDir,
    documentName,
    historyDir,
    versionsDir,
    metadataPath,
  };
}

export function loadMetadata(documentPath: string): Metadata {
  const { metadataPath, documentName } = getHistoryPaths(documentPath);

  if (fs.existsSync(metadataPath)) {
    return JSON.parse(fs.readFileSync(metadataPath, "utf8"));
  }

  return {
    document: documentName,
    versions: [],
  };
}

export function saveMetadata(documentPath: string, metadata: Metadata): void {
  const { metadataPath } = getHistoryPaths(documentPath);
  fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
}

export async function saveVersion(
  documentPath: string,
): Promise<string | null> {
  // cek file ada atau tidak
  if (!fs.existsSync(documentPath)) {
    throw new Error(`File tidak ditemukan: ${documentPath}`);
  }

  const { versionsDir, documentName } = getHistoryPaths(documentPath);

  // buat folder jika belum ada
  fs.mkdirSync(versionsDir, { recursive: true });

  // hitung hash dokumen saat ini
  const currentHash = generateFileHash(documentPath);

  // baca metadata lama
  const metadata = loadMetadata(documentPath);
  const lastVersion = metadata.versions[metadata.versions.length - 1];

  // cek apakah ada perubahan sejak versi terakhir
  if (lastVersion && lastVersion.hash === currentHash) {
    console.log("⚠️ Tidak ada perubahan sejak versi terakhir.");
    return null;
  }

  // timestamp
  const versionId = dayjs().format("YYYYMMDD_HHmmss");
  const versionFileName = `${versionId}.docx`;
  const destinationPath = path.join(versionsDir, versionFileName);

  // copy file
  fs.copyFileSync(documentPath, destinationPath);

  // tambah versi baru
  const newVersion: Version = {
    id: versionId,
    filename: versionFileName,
    hash: currentHash,
    createdAt: new Date().toISOString(),
  };

  metadata.versions.push(newVersion);

  // simpan metadata
  saveMetadata(documentPath, metadata);

  console.log("✅ Version saved");
  console.log(versionFileName);

  return versionId;
}

export function restoreVersion(documentPath: string, versionId: string): void {
  if (!fs.existsSync(documentPath)) {
    throw new Error(`File tidak ditemukan: ${documentPath}`);
  }

  const { versionsDir } = getHistoryPaths(documentPath);
  const metadata = loadMetadata(documentPath);

  const version = metadata.versions.find((v) => v.id === versionId);

  if (!version) {
    throw new Error(`Versi ${versionId} tidak ditemukan`);
  }

  const versionPath = path.join(versionsDir, version.filename);

  if (!fs.existsSync(versionPath)) {
    throw new Error(`File versi tidak ditemukan: ${versionPath}`);
  }

  // backup file sebelum restore
  const backupPath = `${documentPath}.backup`;
  fs.copyFileSync(documentPath, backupPath);

  // restore versi
  fs.copyFileSync(versionPath, documentPath);

  console.log("✅ Version restored");
  console.log(`Versi: ${versionId}`);
  console.log(`File backup: ${backupPath}`);
}
