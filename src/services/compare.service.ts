import * as Diff from "diff";
import fs from "fs";
import path from "path";

import { loadMetadata } from "./version.service.js";
import { getParagraphs } from "./docx.service.js";
import {
  VersionComparisonResult,
  ParagraphComparison,
  VersionInfo,
  WordChange,
} from "../types/comparison.js";
import { Version } from "../types/version.js";
import { validateVersionFile } from "../utils/version-validator.js";

export interface ParagraphChange {
  type: "added" | "removed" | "unchanged";
  value: string;
  index: number;
}

export function compareWords(oldText: string, newText: string): WordChange[] {
  const diff = Diff.diffWords(oldText, newText);
  let position = 0;

  return diff.map((part: any) => {
    const change: WordChange = {
      type: part.added ? "added" : part.removed ? "removed" : "unchanged",
      value: part.value,
      position,
    };
    position += part.value.length;
    return change;
  });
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

  // Step 7: Validate version files (existence, readability, DOCX integrity)
  const validation1 = await validateVersionFile(version1Path);
  if (!validation1.valid) {
    throw new Error(`❌ ${validation1.message}: ${version1Path}`);
  }

  if (versionId2 === "current") {
    // For current working document, only check existence
    if (!fs.existsSync(version2Path)) {
      throw new Error(`Current document not found: ${version2Path}`);
    }
  } else {
    const validation2 = await validateVersionFile(version2Path);
    if (!validation2.valid) {
      throw new Error(`❌ ${validation2.message}: ${version2Path}`);
    }
  }

  // Step 8: Extract paragraphs
  const paragraphs1 = await getParagraphs(version1Path);
  const paragraphs2 = await getParagraphs(version2Path);

  // Step 9: Perform comparison
  const changes = compareParagraphs(paragraphs1, paragraphs2);

  // Step 10 & 11: Transform to ParagraphComparison format with modification detection
  const paragraphComparisons: ParagraphComparison[] = [];
  let i = 0;
  while (i < changes.length) {
    const change = changes[i];
    if (change.type === "unchanged") {
      paragraphComparisons.push({
        index: change.index,
        type: "unchanged",
        oldContent: change.value,
        newContent: change.value,
        wordChanges: undefined,
      });
      i++;
    } else {
      // Collect consecutive removed changes
      const removedGroup: ParagraphChange[] = [];
      while (i < changes.length && changes[i].type === "removed") {
        removedGroup.push(changes[i]);
        i++;
      }

      // Collect consecutive added changes
      const addedGroup: ParagraphChange[] = [];
      while (i < changes.length && changes[i].type === "added") {
        addedGroup.push(changes[i]);
        i++;
      }

      const R = removedGroup.length;
      const A = addedGroup.length;
      const M = Math.min(R, A);

      // Pair the first M removed/added changes as "modified"
      for (let k = 0; k < M; k++) {
        const removedItem = removedGroup[k];
        const addedItem = addedGroup[k];
        paragraphComparisons.push({
          index: removedItem.index,
          type: "modified",
          oldContent: removedItem.value,
          newContent: addedItem.value,
          wordChanges: compareWords(removedItem.value, addedItem.value),
        });
      }

      // Add remaining removed items
      for (let k = M; k < R; k++) {
        const removedItem = removedGroup[k];
        paragraphComparisons.push({
          index: removedItem.index,
          type: "removed",
          oldContent: removedItem.value,
          newContent: null,
          wordChanges: undefined,
        });
      }

      // Add remaining added items
      for (let k = M; k < A; k++) {
        const addedItem = addedGroup[k];
        paragraphComparisons.push({
          index: addedItem.index,
          type: "added",
          oldContent: null,
          newContent: addedItem.value,
          wordChanges: undefined,
        });
      }
    }
  }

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
