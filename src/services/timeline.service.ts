import { loadMetadata } from "./version.service.js";
import { TimelineEntry } from "../types/timeline.js";

/**
 * Get timeline of all versions for a document
 * Returns entries sorted newest to oldest
 * Read-only operation - no side effects
 *
 * @param documentPath Path to the document
 * @returns Array of timeline entries, newest first
 */
export function getTimeline(documentPath: string): TimelineEntry[] {
  const metadata = loadMetadata(documentPath);

  const currentVersionId = metadata.currentVersion.versionId;
  const latestVersionId =
    metadata.versions[metadata.versions.length - 1]?.id || null;

  const timeline: TimelineEntry[] = metadata.versions.map((version) => {
    const isCurrent =
      currentVersionId === version.id ||
      (currentVersionId === null && version.id === latestVersionId);
    const isLatest = version.id === latestVersionId;

    return {
      id: version.id,
      filename: version.filename,
      createdAt: version.createdAt,
      isCurrent,
      isLatest,
      note: version.note,
      diffSummary: version.diffSummary,
    };
  });

  // Sort newest to oldest
  timeline.sort((a, b) => {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return timeline;
}
