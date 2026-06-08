import * as Diff from "diff";
import fs from "fs";
import path from "path";

import { loadMetadata } from "./version.service.js";
import { getParagraphs } from "./docx.service.js";
import {
  VersionComparisonResult,
  ParagraphComparison,
  VersionInfo,
} from "../types/comparison.js";
import { Version } from "../types/version.js";

export interface WordChange {
  type: "added" | "removed" | "unchanged";
  value: string;
}

export interface ParagraphChange {
  type: "added" | "removed" | "unchanged";
  value: string;
  index: number;
}

export function compareWords(oldText: string, newText: string): WordChange[] {
  const diff = Diff.diffWords(oldText, newText);

  return diff.map((part: any) => ({
    type: part.added ? "added" : part.removed ? "removed" : "unchanged",
    value: part.value,
  }));
}

export function compareParagraphs(
  oldParagraphs: string[],
  newParagraphs: string[],
): ParagraphChange[] {
  const diff = Diff.diffArrays(oldParagraphs, newParagraphs);

  const changes: ParagraphChange[] = [];
  let oldIndex = 0;
  let newIndex = 0;

  diff.forEach((part: any) => {
    if (part.removed) {
      part.value.forEach((paragraph: string) => {
        changes.push({
          type: "removed",
          value: paragraph,
          index: oldIndex++,
        });
      });
    } else if (part.added) {
      part.value.forEach((paragraph: string) => {
        changes.push({
          type: "added",
          value: paragraph,
          index: newIndex++,
        });
      });
    } else {
      part.value.forEach((paragraph: string) => {
        changes.push({
          type: "unchanged",
          value: paragraph,
          index: oldIndex++,
        });
        newIndex++;
      });
    }
  });

  return changes;
}

/**
 * Compare two versions of a document by their version IDs.
 * Returns structured comparison data suitable for UI consumption.
 *
 * @param documentPath - Path to the document
 * @param versionId1 - First version ID to compare (older)
 * @param versionId2 - Second version ID to compare (newer), or 'current' for working document
 * @returns Promise<VersionComparisonResult>
 * @throws Error if document not found, version not found, or comparison fails
 */
export async function compareVersions(
  documentPath: string,
  versionId1: string,
  versionId2: string | "current",
): Promise<VersionComparisonResult> {
  // Step 1: Validate document exists
  if (!fs.existsSync(documentPath)) {
    throw new Error(`Document not found: ${documentPath}`);
  }

  // Step 2: Load metadata
  const metadata = loadMetadata(documentPath);
  if (metadata.versions.length === 0) {
    throw new Error(`No versions found for document: ${documentPath}`);
  }

  // Step 3: Find version1
  const version1 = metadata.versions.find((v) => v.id === versionId1);
  if (!version1) {
    throw new Error(`Version not found: ${versionId1}`);
  }

  // Step 4: Find version2 or validate 'current'
  let version2: Version;
  let version2Path: string;

  if (versionId2 === "current") {
    // Use current document
    version2Path = documentPath;
    version2 = {
      id: "current",
      filename: path.basename(documentPath),
      hash: "", // Will be calculated if needed
      createdAt: new Date().toISOString(),
    };
  } else {
    // Find in metadata
    const foundVersion = metadata.versions.find((v) => v.id === versionId2);
    if (!foundVersion) {
      throw new Error(`Version not found: ${versionId2}`);
    }
    version2 = foundVersion;

    const documentDir = path.dirname(documentPath);
    version2Path = path.join(
      documentDir,
      ".wordhistory",
      "versions",
      version2.filename,
    );
  }

  // Step 5: Prevent same version comparison
  if (versionId1 === versionId2) {
    throw new Error(`Cannot compare version to itself: ${versionId1}`);
  }

  // Step 6: Resolve version1 path
  const documentDir = path.dirname(documentPath);
  const version1Path = path.join(
    documentDir,
    ".wordhistory",
    "versions",
    version1.filename,
  );

  // Step 7: Verify files exist
  if (!fs.existsSync(version1Path)) {
    throw new Error(`Version file not found: ${version1Path}`);
  }
  if (!fs.existsSync(version2Path)) {
    throw new Error(
      versionId2 === "current"
        ? `Current document not found: ${version2Path}`
        : `Version file not found: ${version2Path}`,
    );
  }

  // Step 8: Extract paragraphs
  let paragraphs1: string[];
  let paragraphs2: string[];

  try {
    paragraphs1 = await getParagraphs(version1Path);
  } catch (error: any) {
    throw new Error(`Failed to read version ${versionId1}: ${error.message}`);
  }

  try {
    paragraphs2 = await getParagraphs(version2Path);
  } catch (error: any) {
    throw new Error(`Failed to read version ${versionId2}: ${error.message}`);
  }

  // Step 9: Perform comparison
  const changes = compareParagraphs(paragraphs1, paragraphs2);

  // Step 10: Transform to ParagraphComparison format
  const paragraphComparisons: ParagraphComparison[] = changes.map((change) => {
    if (change.type === "added") {
      return {
        index: change.index,
        type: "added",
        oldContent: null,
        newContent: change.value,
        wordChanges: undefined,
      };
    } else if (change.type === "removed") {
      return {
        index: change.index,
        type: "removed",
        oldContent: change.value,
        newContent: null,
        wordChanges: undefined,
      };
    } else {
      // unchanged
      return {
        index: change.index,
        type: "unchanged",
        oldContent: change.value,
        newContent: change.value,
        wordChanges: undefined,
      };
    }
  });

  // Step 11: Detect modified paragraphs
  // Modified = paragraph exists in both but with different content
  // This requires more sophisticated detection - for now, we rely on diff library's output
  // Future enhancement: detect modified paragraphs separately

  // Step 12: Calculate summary statistics
  const summary = {
    totalParagraphs: paragraphComparisons.length,
    addedParagraphs: paragraphComparisons.filter((p) => p.type === "added")
      .length,
    removedParagraphs: paragraphComparisons.filter((p) => p.type === "removed")
      .length,
    modifiedParagraphs: paragraphComparisons.filter(
      (p) => p.type === "modified",
    ).length,
    unchangedParagraphs: paragraphComparisons.filter(
      (p) => p.type === "unchanged",
    ).length,
  };

  // Step 13: Build VersionInfo objects
  const oldVersionInfo: VersionInfo = {
    id: version1.id,
    filename: version1.filename,
    hash: version1.hash,
    createdAt: version1.createdAt,
    note: version1.note,
    paragraphCount: paragraphs1.length,
  };

  const newVersionInfo: VersionInfo = {
    id: version2.id,
    filename: version2.filename,
    hash: version2.hash,
    createdAt: version2.createdAt,
    note: version2.note,
    paragraphCount: paragraphs2.length,
  };

  // Step 14: Build and return result
  const result: VersionComparisonResult = {
    documentName: metadata.document,
    oldVersion: oldVersionInfo,
    newVersion: newVersionInfo,
    paragraphs: paragraphComparisons,
    summary,
    comparedAt: new Date().toISOString(),
  };

  return result;
}
