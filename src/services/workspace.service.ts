import fs from "fs";
import path from "path";
import crypto from "crypto";
import dayjs from "dayjs";
import { generateFileHash } from "../utils/hash.js";
import { loadMetadata } from "./version.service.js";
import {
  WorkspaceRegistry,
  WorkspaceDocument,
  WorkspaceDocumentWithStatus,
  DocumentStatus,
} from "../types/workspace.js";

export function getDefaultRegistryPath(): string {
  const home = process.env.HOME || process.env.USERPROFILE || "";
  let appDataDir = "";

  if (process.platform === "win32") {
    appDataDir = process.env.APPDATA || path.join(home, "AppData", "Roaming");
  } else if (process.platform === "darwin") {
    appDataDir = path.join(home, "Library", "Application Support");
  } else {
    appDataDir = path.join(home, ".config");
  }

  return path.join(appDataDir, "WordHistory", "workspace.json");
}

function getRegistryPathOrDefault(customPath?: string): string {
  return customPath || getDefaultRegistryPath();
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTimestamp(dateStr: string): string {
  const date = dayjs(dateStr);
  const now = dayjs();
  if (date.isSame(now, "day")) {
    return `Hari ini, ${date.format("HH:mm")}`;
  }
  if (date.isSame(now.subtract(1, "day"), "day")) {
    return `Kemarin, ${date.format("HH:mm")}`;
  }
  return date.format("DD MMM YYYY, HH:mm");
}

export function loadRegistry(registryPath?: string): WorkspaceRegistry {
  const resolvedPath = getRegistryPathOrDefault(registryPath);
  if (!fs.existsSync(resolvedPath)) {
    return { documents: [] };
  }
  try {
    const raw = fs.readFileSync(resolvedPath, "utf8");
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.documents)) {
      return { documents: [] };
    }
    return parsed as WorkspaceRegistry;
  } catch (error) {
    console.error("Failed to parse workspace registry:", error);
    return { documents: [] };
  }
}

export function saveRegistry(
  registry: WorkspaceRegistry,
  registryPath?: string,
): void {
  const resolvedPath = getRegistryPathOrDefault(registryPath);
  const dir = path.dirname(resolvedPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  // Create backup if file already exists before writing
  if (fs.existsSync(resolvedPath)) {
    const backupPath = `${resolvedPath}.bak`;
    try {
      fs.copyFileSync(resolvedPath, backupPath);
    } catch (error) {
      console.error("Failed to create workspace registry backup:", error);
    }
  }
  fs.writeFileSync(resolvedPath, JSON.stringify(registry, null, 2), "utf8");
}

export async function addDocument(
  docPath: string,
  registryPath?: string,
): Promise<WorkspaceDocumentWithStatus> {
  const absolutePath = path.resolve(docPath);
  if (!fs.existsSync(absolutePath)) {
    throw new Error(`File tidak ditemukan: ${absolutePath}`);
  }

  const registry = loadRegistry(registryPath);

  // Check if document with same path already exists
  const existing = registry.documents.find(
    (d) => path.resolve(d.path) === absolutePath,
  );
  if (existing) {
    const all = await getDocumentsWithStatus(registryPath);
    return all.find((d) => d.id === existing.id)!;
  }

  const newDoc: WorkspaceDocument = {
    id: crypto.randomUUID(),
    path: absolutePath,
    addedAt: new Date().toISOString(),
    isPinned: false,
    tags: [],
  };

  registry.documents.push(newDoc);
  saveRegistry(registry, registryPath);

  // Return added document with status calculated
  const all = await getDocumentsWithStatus(registryPath);
  return all.find((d) => d.id === newDoc.id)!;
}

export async function removeDocument(
  id: string,
  registryPath?: string,
): Promise<void> {
  const registry = loadRegistry(registryPath);
  const initialLength = registry.documents.length;
  registry.documents = registry.documents.filter((d) => d.id !== id);
  if (registry.documents.length !== initialLength) {
    saveRegistry(registry, registryPath);
  }
}

export async function relinkDocument(
  id: string,
  newPath: string,
  registryPath?: string,
): Promise<WorkspaceDocumentWithStatus> {
  const absolutePath = path.resolve(newPath);
  if (!fs.existsSync(absolutePath)) {
    throw new Error(`File baru tidak ditemukan: ${absolutePath}`);
  }

  const registry = loadRegistry(registryPath);
  const docIdx = registry.documents.findIndex((d) => d.id === id);
  if (docIdx === -1) {
    throw new Error(`Dokumen dengan ID ${id} tidak terdaftar di registry`);
  }

  registry.documents[docIdx].path = absolutePath;
  saveRegistry(registry, registryPath);

  const all = await getDocumentsWithStatus(registryPath);
  return all.find((d) => d.id === id)!;
}

export async function getDocumentsWithStatus(
  registryPath?: string,
): Promise<WorkspaceDocumentWithStatus[]> {
  const registry = loadRegistry(registryPath);
  const results: WorkspaceDocumentWithStatus[] = [];

  for (const doc of registry.documents) {
    const name = path.basename(doc.path);
    let status: DocumentStatus = "missing";
    let versionCount = 0;
    let lastUpdated: string | null = null;
    let size = "0 KB";

    if (fs.existsSync(doc.path)) {
      try {
        const stats = fs.statSync(doc.path);
        size = formatSize(stats.size);

        // Check metadata
        const metadata = loadMetadata(doc.path);
        versionCount = metadata.versions.length;

        if (versionCount === 0) {
          status = "no_snapshot";
        } else {
          // Calculate hash of current file
          const currentHash = generateFileHash(doc.path);
          const currentVersionId = metadata.currentVersion?.versionId;
          const targetVersion = currentVersionId
            ? metadata.versions.find((v) => v.id === currentVersionId)
            : metadata.versions[versionCount - 1];

          if (targetVersion && targetVersion.hash === currentHash) {
            status = "up_to_date";
          } else {
            status = "changes_detected";
          }

          const latestVersion = metadata.versions[versionCount - 1];
          lastUpdated = formatTimestamp(latestVersion.createdAt);
        }
      } catch (err) {
        console.error(`Error checking status for ${doc.path}:`, err);
        status = "no_snapshot";
      }
    } else {
      status = "missing";
    }

    results.push({
      ...doc,
      name,
      status,
      versionCount,
      lastUpdated,
      size,
    });
  }

  return results;
}

export async function getDocumentHistory(
  id: string,
  registryPath?: string,
): Promise<any> {
  const registry = loadRegistry(registryPath);
  const doc = registry.documents.find((d) => d.id === id);
  if (!doc) {
    throw new Error(`Dokumen dengan ID ${id} tidak terdaftar`);
  }

  if (!fs.existsSync(doc.path)) {
    return {
      documentName: path.basename(doc.path),
      path: doc.path,
      versions: [],
    };
  }

  const metadata = loadMetadata(doc.path);

  // Format versions to match the UI expectations
  const formattedVersions = metadata.versions
    .map((ver, idx) => {
      let size = "0 KB";
      const documentDir = path.dirname(doc.path);
      const versionFilePath = path.join(
        documentDir,
        ".wordhistory",
        "versions",
        ver.filename,
      );
      if (fs.existsSync(versionFilePath)) {
        size = formatSize(fs.statSync(versionFilePath).size);
      }

      // Parse added/deleted details from diffSummary or mock a fallback description
      const addedCount = ver.diffSummary?.added ?? 0;
      const modifiedCount = ver.diffSummary?.modified ?? 0;
      const removedCount = ver.diffSummary?.removed ?? 0;

      const addedList: string[] = [];
      const deletedList: string[] = [];

      if (ver.diffSummary) {
        if (addedCount > 0)
          addedList.push(`${addedCount} paragraf ditambahkan.`);
        if (modifiedCount > 0)
          addedList.push(`${modifiedCount} paragraf diubah.`);
        if (removedCount > 0)
          deletedList.push(`${removedCount} paragraf dihapus.`);
      } else {
        addedList.push(
          "Snapshot awal atau tidak ada data perbandingan paragraf.",
        );
      }

      const currentVersionId = metadata.currentVersion?.versionId;
      const isCurrent = currentVersionId
        ? ver.id === currentVersionId
        : idx === metadata.versions.length - 1;

      return {
        version: `V${idx + 1}`,
        id: ver.id,
        timestamp: formatTimestamp(ver.createdAt),
        author: "Lokal User",
        description: ver.note || `Snapshot versi ${idx + 1}`,
        size,
        isCurrent,
        changes: {
          added: addedList,
          deleted: deletedList,
        },
      };
    })
    .reverse(); // Latest versions first in timeline

  return {
    documentName: path.basename(doc.path),
    path: doc.path,
    versions: formattedVersions,
  };
}
