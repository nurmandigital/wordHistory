import fs from "fs";
import path from "path";
import dayjs from "dayjs";

import { generateFileHash } from "../utils/hash.js";
import {
  validateMetadata,
  backupCorruptedMetadata,
  MetadataValidationError,
} from "../utils/metadata-validator.js";
import { validateVersionFile } from "../utils/version-validator.js";
import { Metadata } from "../types/metadata.js";
import { Version } from "../types/version.js";
import { getParagraphs } from "./docx.service.js";
import { compareParagraphs } from "./compare.service.js";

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

  // Return default if metadata doesn't exist
  if (!fs.existsSync(metadataPath)) {
    return {
      document: documentName,
      currentVersion: {
        versionId: null,
      },
      versions: [],
    };
  }

  let rawContent: string;
  let parsedData: any;

  // Step 1: Read file
  try {
    rawContent = fs.readFileSync(metadataPath, "utf8");
  } catch (error: any) {
    throw new Error(`Failed to read metadata file: ${error.message}`);
  }

  // Step 2: Parse JSON
  try {
    parsedData = JSON.parse(rawContent);
  } catch (error: any) {
    // Backup corrupted file
    const backupPath = backupCorruptedMetadata(metadataPath);

    throw new MetadataValidationError(
      "File metadata rusak (format JSON tidak valid)",
      "Restore dari backup, hapus file metadata.json, atau perbaiki manual",
      metadataPath,
      backupPath || undefined,
    );
  }

  // Step 3: Validate structure
  try {
    return validateMetadata(parsedData, metadataPath);
  } catch (error: any) {
    if (error instanceof MetadataValidationError) {
      // Backup corrupted file if not already backed up
      if (!error.backupPath) {
        const backupPath = backupCorruptedMetadata(metadataPath);
        error.backupPath = backupPath || undefined;
      }
      throw error;
    }
    throw error;
  }
}

export function saveMetadata(documentPath: string, metadata: Metadata): void {
  const { metadataPath } = getHistoryPaths(documentPath);
  fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
}

export async function saveVersion(
  documentPath: string,
  note?: string,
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
  let diffSummary:
    | { added: number; modified: number; removed: number }
    | undefined;

  if (lastVersion) {
    try {
      const lastVersionPath = path.join(versionsDir, lastVersion.filename);

      // Validate previous version file before generating diffSummary
      const validation = await validateVersionFile(lastVersionPath);
      if (!validation.valid) {
        console.warn(
          `⚠️ Gagal membuat diffSummary: ${validation.message} (${lastVersionPath})`,
        );
      } else {
        const oldParas = await getParagraphs(lastVersionPath);
        const newParas = await getParagraphs(documentPath);
        const changes = compareParagraphs(oldParas, newParas);

        let added = 0;
        let modified = 0;
        let removed = 0;

        let i = 0;
        while (i < changes.length) {
          if (changes[i].type === "unchanged") {
            i++;
          } else {
            let R = 0;
            while (i < changes.length && changes[i].type === "removed") {
              R++;
              i++;
            }
            let A = 0;
            while (i < changes.length && changes[i].type === "added") {
              A++;
              i++;
            }
            const M = Math.min(R, A);
            modified += M;
            removed += R - M;
            added += A - M;
          }
        }

        diffSummary = { added, modified, removed };
      }
    } catch (err: any) {
      console.warn("⚠️ Gagal membuat diffSummary:", err.message);
    }
  }

  const newVersion: Version = {
    id: versionId,
    filename: versionFileName,
    hash: currentHash,
    createdAt: new Date().toISOString(),
    ...(note ? { note } : {}),
    ...(diffSummary ? { diffSummary } : {}),
  };

  metadata.versions.push(newVersion);

  // Reset current version to latest (null)
  metadata.currentVersion = {
    versionId: null,
  };

  // simpan metadata
  saveMetadata(documentPath, metadata);

  console.log("✅ Version saved");
  console.log(versionFileName);

  return versionId;
}

/**
 * Restore a specific version of the document.
 *
 * Async because it validates version file integrity using mammoth
 * (async DOCX parser) BEFORE creating any backup or overwriting
 * the working document.
 *
 * Affected call sites:
 * - src/commands/restore-version.ts (updated to await)
 */
export async function restoreVersion(
  documentPath: string,
  versionId: string,
): Promise<void> {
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

  // Validate version file BEFORE backup or overwrite
  const validation = await validateVersionFile(versionPath);
  if (!validation.valid) {
    throw new Error(`❌ ${validation.message}: ${versionPath}`);
  }

  // backup file sebelum restore
  const backupPath = `${documentPath}.backup`;
  fs.copyFileSync(documentPath, backupPath);

  // restore versi
  fs.copyFileSync(versionPath, documentPath);

  // Update current version tracking
  metadata.currentVersion = {
    versionId: versionId,
    restoredAt: new Date().toISOString(),
  };

  saveMetadata(documentPath, metadata);

  console.log("✅ Version restored");
  console.log(`Versi: ${versionId}`);
  console.log(`File backup: ${backupPath}`);
}
