import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "fs";
import path from "path";
import {
  loadRegistry,
  saveRegistry,
  addDocument,
  removeDocument,
  relinkDocument,
  getDocumentsWithStatus,
  getDocumentHistory,
} from "../../src/services/workspace.service.js";
import * as versionService from "../../src/services/version.service.js";
import * as hashUtil from "../../src/utils/hash.js";

vi.mock("../../src/services/version.service.js", () => ({
  loadMetadata: vi.fn(),
}));

vi.mock("../../src/utils/hash.js", () => ({
  generateFileHash: vi.fn(),
}));

describe("Workspace Service", () => {
  const tempRegistryDir = path.join(
    process.cwd(),
    "tests",
    "temp-workspace-registry",
  );
  const tempRegistryPath = path.join(tempRegistryDir, "workspace.json");

  // Create temporary mock documents
  const mockDoc1 = path.join(tempRegistryDir, "doc1.docx");
  const mockDoc2 = path.join(tempRegistryDir, "doc2.docx");

  beforeEach(() => {
    vi.clearAllMocks();
    if (!fs.existsSync(tempRegistryDir)) {
      fs.mkdirSync(tempRegistryDir, { recursive: true });
    }
    // Create empty registry
    fs.writeFileSync(
      tempRegistryPath,
      JSON.stringify({ documents: [] }, null, 2),
      "utf8",
    );
    // Create actual empty files so fs.existsSync passes
    fs.writeFileSync(mockDoc1, "dummy doc 1 content");
    fs.writeFileSync(mockDoc2, "dummy doc 2 content");
  });

  afterEach(() => {
    const backupPath = `${tempRegistryPath}.bak`;
    if (fs.existsSync(mockDoc1)) fs.unlinkSync(mockDoc1);
    if (fs.existsSync(mockDoc2)) fs.unlinkSync(mockDoc2);
    if (fs.existsSync(tempRegistryPath)) fs.unlinkSync(tempRegistryPath);
    if (fs.existsSync(backupPath)) fs.unlinkSync(backupPath);
    if (fs.existsSync(tempRegistryDir)) fs.rmdirSync(tempRegistryDir);
  });

  describe("Registry persistence", () => {
    it("should load an empty registry if path does not exist", () => {
      const nonExistentPath = path.join(tempRegistryDir, "ghost.json");
      const registry = loadRegistry(nonExistentPath);
      expect(registry).toEqual({ documents: [] });
    });

    it("should save and load documents accurately", () => {
      const initialRegistry = {
        documents: [
          {
            id: "1",
            path: mockDoc1,
            addedAt: "2026-06-16T00:00:00.000Z",
            isPinned: false,
            tags: [],
          },
        ],
      };
      saveRegistry(initialRegistry, tempRegistryPath);

      const loaded = loadRegistry(tempRegistryPath);
      expect(loaded.documents).toHaveLength(1);
      expect(loaded.documents[0].path).toBe(mockDoc1);
    });

    it("should create a backup file when saving to an existing registry path", () => {
      const initialRegistry = {
        documents: [
          {
            id: "1",
            path: mockDoc1,
            addedAt: "2026-06-16T00:00:00.000Z",
            isPinned: false,
            tags: [],
          },
        ],
      };
      saveRegistry(initialRegistry, tempRegistryPath);

      const backupPath = `${tempRegistryPath}.bak`;
      if (fs.existsSync(backupPath)) {
        fs.unlinkSync(backupPath);
      }

      const updatedRegistry = {
        documents: [
          ...initialRegistry.documents,
          {
            id: "2",
            path: mockDoc2,
            addedAt: "2026-06-16T00:00:00.000Z",
            isPinned: false,
            tags: [],
          },
        ],
      };
      saveRegistry(updatedRegistry, tempRegistryPath);

      expect(fs.existsSync(backupPath)).toBe(true);
      const backupContent = JSON.parse(fs.readFileSync(backupPath, "utf8"));
      expect(backupContent.documents).toHaveLength(1);
      expect(backupContent.documents[0].id).toBe("1");

      fs.unlinkSync(backupPath);
    });
  });

  describe("addDocument", () => {
    it("should fail if file does not exist", async () => {
      const ghostDoc = path.join(tempRegistryDir, "ghost.docx");
      await expect(addDocument(ghostDoc, tempRegistryPath)).rejects.toThrow();
    });

    it("should successfully add a document and avoid duplicates", async () => {
      // Mock versionService loadMetadata
      vi.mocked(versionService.loadMetadata).mockReturnValue({
        document: "doc1.docx",
        currentVersion: { versionId: null },
        versions: [],
      });

      const doc1 = await addDocument(mockDoc1, tempRegistryPath);
      expect(doc1.id).toBeDefined();
      expect(doc1.path).toBe(path.resolve(mockDoc1));
      expect(doc1.status).toBe("no_snapshot");

      // Add duplicate
      const doc2 = await addDocument(mockDoc1, tempRegistryPath);
      expect(doc2.id).toBe(doc1.id);

      const registry = loadRegistry(tempRegistryPath);
      expect(registry.documents).toHaveLength(1);
    });
  });

  describe("removeDocument", () => {
    it("should successfully remove document by ID", async () => {
      // Add first
      vi.mocked(versionService.loadMetadata).mockReturnValue({
        document: "doc1.docx",
        currentVersion: { versionId: null },
        versions: [],
      });
      const doc = await addDocument(mockDoc1, tempRegistryPath);

      // Remove
      await removeDocument(doc.id, tempRegistryPath);

      const registry = loadRegistry(tempRegistryPath);
      expect(registry.documents).toHaveLength(0);
    });
  });

  describe("relinkDocument", () => {
    it("should successfully update document path", async () => {
      vi.mocked(versionService.loadMetadata).mockReturnValue({
        document: "doc1.docx",
        currentVersion: { versionId: null },
        versions: [],
      });
      const doc = await addDocument(mockDoc1, tempRegistryPath);

      // Relink to mockDoc2
      const updated = await relinkDocument(doc.id, mockDoc2, tempRegistryPath);
      expect(updated.path).toBe(path.resolve(mockDoc2));

      const registry = loadRegistry(tempRegistryPath);
      expect(registry.documents[0].path).toBe(path.resolve(mockDoc2));
    });

    it("should throw error if new path does not exist", async () => {
      vi.mocked(versionService.loadMetadata).mockReturnValue({
        document: "doc1.docx",
        currentVersion: { versionId: null },
        versions: [],
      });
      const doc = await addDocument(mockDoc1, tempRegistryPath);

      const ghostDoc = path.join(tempRegistryDir, "ghost.docx");
      await expect(
        relinkDocument(doc.id, ghostDoc, tempRegistryPath),
      ).rejects.toThrow();
    });
  });

  describe("getDocumentsWithStatus", () => {
    it("should handle status 'missing' if file is deleted from system", async () => {
      vi.mocked(versionService.loadMetadata).mockReturnValue({
        document: "doc1.docx",
        currentVersion: { versionId: null },
        versions: [],
      });
      const doc = await addDocument(mockDoc1, tempRegistryPath);

      // Delete the file physically
      fs.unlinkSync(mockDoc1);

      const all = await getDocumentsWithStatus(tempRegistryPath);
      expect(all[0].status).toBe("missing");
    });

    it("should handle status 'no_snapshot' when metadata does not exist or has 0 versions", async () => {
      vi.mocked(versionService.loadMetadata).mockReturnValue({
        document: "doc1.docx",
        currentVersion: { versionId: null },
        versions: [],
      });
      await addDocument(mockDoc1, tempRegistryPath);

      const all = await getDocumentsWithStatus(tempRegistryPath);
      expect(all[0].status).toBe("no_snapshot");
      expect(all[0].versionCount).toBe(0);
    });

    it("should handle status 'up_to_date' when latest version hash matches current file hash", async () => {
      vi.mocked(versionService.loadMetadata).mockReturnValue({
        document: "doc1.docx",
        currentVersion: { versionId: null },
        versions: [
          {
            id: "v1",
            filename: "v1.docx",
            hash: "samehash",
            createdAt: "2026-06-16T00:00:00.000Z",
          },
        ],
      });
      vi.mocked(hashUtil.generateFileHash).mockReturnValue("samehash");

      await addDocument(mockDoc1, tempRegistryPath);

      const all = await getDocumentsWithStatus(tempRegistryPath);
      expect(all[0].status).toBe("up_to_date");
      expect(all[0].versionCount).toBe(1);
    });

    it("should handle status 'changes_detected' when latest version hash differs from current file hash", async () => {
      vi.mocked(versionService.loadMetadata).mockReturnValue({
        document: "doc1.docx",
        currentVersion: { versionId: null },
        versions: [
          {
            id: "v1",
            filename: "v1.docx",
            hash: "oldhash",
            createdAt: "2026-06-16T00:00:00.000Z",
          },
        ],
      });
      vi.mocked(hashUtil.generateFileHash).mockReturnValue("newhash");

      await addDocument(mockDoc1, tempRegistryPath);

      const all = await getDocumentsWithStatus(tempRegistryPath);
      expect(all[0].status).toBe("changes_detected");
    });
  });
});
