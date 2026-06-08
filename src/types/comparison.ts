import { Version } from "./version.js";

/**
 * Represents a single paragraph change between versions
 */
export interface ParagraphComparison {
  /** Paragraph index in the comparison context */
  index: number;

  /** Type of change */
  type: "added" | "removed" | "unchanged" | "modified";

  /** Content from the old version (null if added) */
  oldContent: string | null;

  /** Content from the new version (null if removed) */
  newContent: string | null;

  /**
   * Word-level changes within this paragraph (for modified paragraphs)
   * Future: will contain detailed word-by-word diff
   */
  wordChanges?: WordChange[];
}

/**
 * Word-level change detail (for future word highlighting)
 */
export interface WordChange {
  type: "added" | "removed" | "unchanged";
  value: string;
  position: number;
}

/**
 * Metadata about a version being compared
 */
export interface VersionInfo {
  id: string;
  filename: string;
  hash: string;
  createdAt: string;
  note?: string;

  /** Total paragraphs in this version */
  paragraphCount: number;
}

/**
 * Complete comparison result between two versions
 */
export interface VersionComparisonResult {
  /** Information about the document being compared */
  documentName: string;

  /** Metadata about the older version */
  oldVersion: VersionInfo;

  /** Metadata about the newer version */
  newVersion: VersionInfo;

  /** Array of paragraph comparisons */
  paragraphs: ParagraphComparison[];

  /** Summary statistics */
  summary: {
    totalParagraphs: number;
    addedParagraphs: number;
    removedParagraphs: number;
    modifiedParagraphs: number;
    unchangedParagraphs: number;
  };

  /** ISO timestamp when comparison was performed */
  comparedAt: string;
}
