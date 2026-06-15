import { describe, it, expect } from "vitest";
import {
  validateMetadata,
  MetadataValidationError,
} from "../../src/utils/metadata-validator.js";

describe("validateMetadata", () => {
  const metadataPath = "dummy/metadata.json";

  it("should validate and return a valid metadata object", () => {
    const validData = {
      document: "test.docx",
      currentVersion: {
        versionId: "20260615_120000",
        restoredAt: "2026-06-15T12:00:00.000Z",
      },
      versions: [
        {
          id: "20260615_120000",
          filename: "20260615_120000.docx",
          hash: "abc123hash",
          createdAt: "2026-06-15T12:00:00.000Z",
          note: "Initial version",
          diffSummary: {
            added: 0,
            modified: 0,
            removed: 0,
          },
        },
      ],
    };

    const result = validateMetadata(validData, metadataPath);
    expect(result).toEqual({
      document: "test.docx",
      currentVersion: {
        versionId: "20260615_120000",
        restoredAt: "2026-06-15T12:00:00.000Z",
      },
      versions: validData.versions,
    });
  });

  it("should auto-migrate missing currentVersion field", () => {
    const dataWithoutCurrentVersion = {
      document: "test.docx",
      versions: [],
    };

    const result = validateMetadata(dataWithoutCurrentVersion, metadataPath);
    expect(result.currentVersion).toEqual({
      versionId: null,
    });
  });

  it("should throw MetadataValidationError if data is empty, null, or undefined", () => {
    expect(() => validateMetadata(null, metadataPath)).toThrow(
      MetadataValidationError,
    );
    expect(() => validateMetadata("", metadataPath)).toThrow(
      "File metadata rusak (file kosong)",
    );
  });

  it("should throw MetadataValidationError if data is not an object", () => {
    expect(() => validateMetadata([], metadataPath)).toThrow(
      "File metadata rusak (bukan object JSON yang valid)",
    );
    expect(() => validateMetadata("string-data", metadataPath)).toThrow(
      MetadataValidationError,
    );
  });

  it("should throw MetadataValidationError if document field is missing or invalid", () => {
    const invalidData = {
      currentVersion: { versionId: null },
      versions: [],
    };
    expect(() => validateMetadata(invalidData, metadataPath)).toThrow(
      "field 'document' tidak ditemukan atau tidak valid",
    );
  });

  it("should throw MetadataValidationError if versions field is missing or invalid type", () => {
    const noVersions = {
      document: "test.docx",
      currentVersion: { versionId: null },
    };
    const invalidVersionsType = {
      document: "test.docx",
      currentVersion: { versionId: null },
      versions: "not-an-array",
    };
    expect(() => validateMetadata(noVersions, metadataPath)).toThrow(
      "field 'versions' tidak ditemukan",
    );
    expect(() => validateMetadata(invalidVersionsType, metadataPath)).toThrow(
      "field 'versions' harus berupa array",
    );
  });

  it("should throw MetadataValidationError if currentVersion is invalid type or format", () => {
    const invalidCurrentVersionType = {
      document: "test.docx",
      versions: [],
      currentVersion: "not-an-object",
    };
    const invalidVersionId = {
      document: "test.docx",
      versions: [],
      currentVersion: { versionId: 123 }, // should be string or null
    };
    const invalidRestoredAt = {
      document: "test.docx",
      versions: [],
      currentVersion: { versionId: "123", restoredAt: 456 }, // should be string
    };

    expect(() =>
      validateMetadata(invalidCurrentVersionType, metadataPath),
    ).toThrow("field 'currentVersion' harus berupa object");
    expect(() => validateMetadata(invalidVersionId, metadataPath)).toThrow(
      "field 'currentVersion.versionId' harus null atau string",
    );
    expect(() => validateMetadata(invalidRestoredAt, metadataPath)).toThrow(
      "field 'currentVersion.restoredAt' harus string",
    );
  });

  it("should throw MetadataValidationError if a version structure is incomplete", () => {
    const incompleteVersion = {
      document: "test.docx",
      currentVersion: { versionId: null },
      versions: [
        {
          id: "20260615_120000",
          filename: "20260615_120000.docx",
          // missing hash and createdAt
        },
      ],
    };

    expect(() => validateMetadata(incompleteVersion, metadataPath)).toThrow(
      "File metadata rusak (version tidak lengkap pada index 0)",
    );
  });

  it("should throw MetadataValidationError if version note is not a string", () => {
    const badNote = {
      document: "test.docx",
      currentVersion: { versionId: null },
      versions: [
        {
          id: "20260615_120000",
          filename: "20260615_120000.docx",
          hash: "hash",
          createdAt: "2026-06-15T12:00:00.000Z",
          note: 123, // invalid type
        },
      ],
    };

    try {
      validateMetadata(badNote, metadataPath);
      expect.fail("should have thrown MetadataValidationError");
    } catch (err: any) {
      expect(err).toBeInstanceOf(MetadataValidationError);
      expect(err.message).toBe(
        "File metadata rusak (version tidak lengkap pada index 0)",
      );
      expect(err.recoveryHint).toContain("note (harus berupa string)");
    }
  });

  it("should throw MetadataValidationError if diffSummary is invalid", () => {
    const badDiffSummary = {
      document: "test.docx",
      currentVersion: { versionId: null },
      versions: [
        {
          id: "20260615_120000",
          filename: "20260615_120000.docx",
          hash: "hash",
          createdAt: "2026-06-15T12:00:00.000Z",
          diffSummary: "not-an-object",
        },
      ],
    };

    const missingDiffSummaryFields = {
      document: "test.docx",
      currentVersion: { versionId: null },
      versions: [
        {
          id: "20260615_120000",
          filename: "20260615_120000.docx",
          hash: "hash",
          createdAt: "2026-06-15T12:00:00.000Z",
          diffSummary: {
            added: 1,
            // missing modified and removed
          },
        },
      ],
    };

    try {
      validateMetadata(badDiffSummary, metadataPath);
      expect.fail("should have thrown MetadataValidationError");
    } catch (err: any) {
      expect(err).toBeInstanceOf(MetadataValidationError);
      expect(err.message).toBe(
        "File metadata rusak (version tidak lengkap pada index 0)",
      );
      expect(err.recoveryHint).toContain("diffSummary (harus berupa object)");
    }

    try {
      validateMetadata(missingDiffSummaryFields, metadataPath);
      expect.fail("should have thrown MetadataValidationError");
    } catch (err: any) {
      expect(err).toBeInstanceOf(MetadataValidationError);
      expect(err.message).toBe(
        "File metadata rusak (version tidak lengkap pada index 0)",
      );
      expect(err.recoveryHint).toContain(
        "diffSummary.modified (harus berupa number)",
      );
      expect(err.recoveryHint).toContain(
        "diffSummary.removed (harus berupa number)",
      );
    }
  });
});
