import fs from "fs";
import { Metadata } from "../types/metadata.js";

export class MetadataValidationError extends Error {
  constructor(
    message: string,
    public readonly recoveryHint: string,
    public readonly metadataPath: string,
    public backupPath?: string,
  ) {
    super(message);
    this.name = "MetadataValidationError";
  }
}

function validateVersionStructure(v: any): string[] {
  const missing: string[] = [];

  if (!v.id || typeof v.id !== "string") missing.push("id");
  if (!v.filename || typeof v.filename !== "string") missing.push("filename");
  if (!v.hash || typeof v.hash !== "string") missing.push("hash");
  if (!v.createdAt || typeof v.createdAt !== "string")
    missing.push("createdAt");
  if (v.note !== undefined && typeof v.note !== "string")
    missing.push("note (harus berupa string)");

  if (v.diffSummary !== undefined) {
    if (typeof v.diffSummary !== "object" || v.diffSummary === null) {
      missing.push("diffSummary (harus berupa object)");
    } else {
      if (typeof v.diffSummary.added !== "number") {
        missing.push("diffSummary.added (harus berupa number)");
      }
      if (typeof v.diffSummary.modified !== "number") {
        missing.push("diffSummary.modified (harus berupa number)");
      }
      if (typeof v.diffSummary.removed !== "number") {
        missing.push("diffSummary.removed (harus berupa number)");
      }
    }
  }

  return missing;
}

export function validateMetadata(data: any, metadataPath: string): Metadata {
  // Auto-migrate: add currentVersion if missing (backward compatibility)
  if (!data.currentVersion) {
    data.currentVersion = {
      versionId: null,
    };
  }

  // Empty or null data
  if (data === "" || data === null || data === undefined) {
    throw new MetadataValidationError(
      "File metadata rusak (file kosong)",
      "Jalankan 'npm run save' untuk membuat metadata baru, atau hapus folder .wordhistory",
      metadataPath,
    );
  }

  // Not an object
  if (typeof data !== "object" || Array.isArray(data)) {
    throw new MetadataValidationError(
      "File metadata rusak (bukan object JSON yang valid)",
      "Hapus file metadata.json dan jalankan 'npm run save'",
      metadataPath,
    );
  }

  // Missing or invalid document field
  if (!data.document || typeof data.document !== "string") {
    throw new MetadataValidationError(
      "File metadata rusak (field 'document' tidak ditemukan atau tidak valid)",
      "Hapus file metadata.json dan jalankan 'npm run save'",
      metadataPath,
    );
  }

  // Missing versions field
  if (!data.versions) {
    throw new MetadataValidationError(
      "File metadata rusak (field 'versions' tidak ditemukan)",
      "Hapus file metadata.json dan jalankan 'npm run save'",
      metadataPath,
    );
  }

  // Invalid versions type
  if (!Array.isArray(data.versions)) {
    throw new MetadataValidationError(
      "File metadata rusak (field 'versions' harus berupa array)",
      "Hapus file metadata.json dan jalankan 'npm run save'",
      metadataPath,
    );
  }

  // Validate currentVersion field
  if (
    typeof data.currentVersion !== "object" ||
    Array.isArray(data.currentVersion)
  ) {
    throw new MetadataValidationError(
      "File metadata rusak (field 'currentVersion' harus berupa object)",
      "Hapus file metadata.json dan jalankan 'npm run save'",
      metadataPath,
    );
  }

  if (
    data.currentVersion.versionId !== null &&
    typeof data.currentVersion.versionId !== "string"
  ) {
    throw new MetadataValidationError(
      "File metadata rusak (field 'currentVersion.versionId' harus null atau string)",
      "Hapus file metadata.json dan jalankan 'npm run save'",
      metadataPath,
    );
  }

  if (
    data.currentVersion.restoredAt !== undefined &&
    typeof data.currentVersion.restoredAt !== "string"
  ) {
    throw new MetadataValidationError(
      "File metadata rusak (field 'currentVersion.restoredAt' harus string)",
      "Hapus file metadata.json dan jalankan 'npm run save'",
      metadataPath,
    );
  }

  // Validate each version
  data.versions.forEach((version: any, index: number) => {
    const missing = validateVersionStructure(version);

    if (missing.length > 0) {
      throw new MetadataValidationError(
        `File metadata rusak (version tidak lengkap pada index ${index})`,
        `Field yang hilang: ${missing.join(", ")}. Hapus versi yang rusak atau hapus file metadata.json`,
        metadataPath,
      );
    }
  });

  // Return validated data
  return {
    document: data.document,
    currentVersion: data.currentVersion,
    versions: data.versions,
  };
}

/**
 * Create a backup of corrupted metadata file
 * Returns backup path or null if backup fails
 */
export function backupCorruptedMetadata(metadataPath: string): string | null {
  try {
    if (!fs.existsSync(metadataPath)) {
      return null;
    }

    const timestamp = new Date()
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\..+/, "")
      .replace("T", "_");

    const backupPath = `${metadataPath}.corrupted.${timestamp}`;

    fs.copyFileSync(metadataPath, backupPath);

    return backupPath;
  } catch (error) {
    return null;
  }
}
