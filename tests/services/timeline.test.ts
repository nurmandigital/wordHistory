import { describe, it, expect, vi, beforeEach } from "vitest";
import { getTimeline } from "../../src/services/timeline.service.js";
import * as versionService from "../../src/services/version.service.js";

vi.mock("../../src/services/version.service.js", () => {
  return {
    loadMetadata: vi.fn(),
  };
});

describe("getTimeline", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return an empty timeline if there are no versions", () => {
    vi.mocked(versionService.loadMetadata).mockReturnValue({
      document: "test.docx",
      currentVersion: {
        versionId: null,
      },
      versions: [],
    });

    const timeline = getTimeline("test.docx");
    expect(timeline).toEqual([]);
  });

  it("should sort timeline entries from newest to oldest based on createdAt date", () => {
    vi.mocked(versionService.loadMetadata).mockReturnValue({
      document: "test.docx",
      currentVersion: {
        versionId: null,
      },
      versions: [
        {
          id: "v1",
          filename: "v1.docx",
          hash: "h1",
          createdAt: "2026-06-15T10:00:00.000Z",
        },
        {
          id: "v3",
          filename: "v3.docx",
          hash: "h3",
          createdAt: "2026-06-15T12:00:00.000Z",
        },
        {
          id: "v2",
          filename: "v2.docx",
          hash: "h2",
          createdAt: "2026-06-15T11:00:00.000Z",
        },
      ],
    });

    const timeline = getTimeline("test.docx");

    expect(timeline.map((t) => t.id)).toEqual(["v3", "v2", "v1"]);
  });

  it("should calculate isLatest and isCurrent flags correctly when currentVersion.versionId is null", () => {
    // When currentVersion.versionId is null, currentVersion defaults to the latest version in the metadata array.
    // In our versions array, the latest version in index order (metadata.versions[length - 1]) is "v3".
    vi.mocked(versionService.loadMetadata).mockReturnValue({
      document: "test.docx",
      currentVersion: {
        versionId: null,
      },
      versions: [
        {
          id: "v1",
          filename: "v1.docx",
          hash: "h1",
          createdAt: "2026-06-15T10:00:00.000Z",
        },
        {
          id: "v2",
          filename: "v2.docx",
          hash: "h2",
          createdAt: "2026-06-15T11:00:00.000Z",
        },
        {
          id: "v3",
          filename: "v3.docx",
          hash: "h3",
          createdAt: "2026-06-15T12:00:00.000Z",
        },
      ],
    });

    const timeline = getTimeline("test.docx");

    const v3Entry = timeline.find((t) => t.id === "v3");
    const v2Entry = timeline.find((t) => t.id === "v2");
    const v1Entry = timeline.find((t) => t.id === "v1");

    expect(v3Entry?.isLatest).toBe(true);
    expect(v3Entry?.isCurrent).toBe(true);

    expect(v2Entry?.isLatest).toBe(false);
    expect(v2Entry?.isCurrent).toBe(false);

    expect(v1Entry?.isLatest).toBe(false);
    expect(v1Entry?.isCurrent).toBe(false);
  });

  it("should calculate isLatest and isCurrent flags correctly when currentVersion.versionId is explicitly set", () => {
    // When currentVersion.versionId is set to "v2", it should be current, while "v3" is still latest.
    vi.mocked(versionService.loadMetadata).mockReturnValue({
      document: "test.docx",
      currentVersion: {
        versionId: "v2",
      },
      versions: [
        {
          id: "v1",
          filename: "v1.docx",
          hash: "h1",
          createdAt: "2026-06-15T10:00:00.000Z",
        },
        {
          id: "v2",
          filename: "v2.docx",
          hash: "h2",
          createdAt: "2026-06-15T11:00:00.000Z",
        },
        {
          id: "v3",
          filename: "v3.docx",
          hash: "h3",
          createdAt: "2026-06-15T12:00:00.000Z",
        },
      ],
    });

    const timeline = getTimeline("test.docx");

    const v3Entry = timeline.find((t) => t.id === "v3");
    const v2Entry = timeline.find((t) => t.id === "v2");
    const v1Entry = timeline.find((t) => t.id === "v1");

    expect(v3Entry?.isLatest).toBe(true);
    expect(v3Entry?.isCurrent).toBe(false);

    expect(v2Entry?.isLatest).toBe(false);
    expect(v2Entry?.isCurrent).toBe(true);

    expect(v1Entry?.isLatest).toBe(false);
    expect(v1Entry?.isCurrent).toBe(false);
  });
});
