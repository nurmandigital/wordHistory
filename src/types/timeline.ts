import { DiffSummary } from "./version.js";

export interface TimelineEntry {
  // Core identification
  id: string;
  filename: string;
  createdAt: string;

  // State markers
  isCurrent: boolean;
  isLatest: boolean;

  // Metadata
  note?: string;
  diffSummary?: DiffSummary;
}
