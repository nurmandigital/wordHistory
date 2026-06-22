import { useRef, useState, useMemo, useCallback } from "react";
import {
  VersionComparisonResult,
  ParagraphComparison,
  VersionInfo,
} from "../../../../../src/types/comparison";
import { ChangeSummaryBar } from "./ChangeSummaryBar";
import { WordDiffText } from "./WordDiffText";

interface ComparisonViewProps {
  result: VersionComparisonResult;
  onClose: () => void;
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function formatVersionLabel(version: VersionInfo): string {
  if (version.id === "current") return "Current";
  const d = new Date(version.createdAt);
  const day = d.getDate();
  const month = MONTHS[d.getMonth()];
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, "0");
  const mins = String(d.getMinutes()).padStart(2, "0");
  return `${day} ${month} ${year}, ${hours}:${mins}`;
}

const PARAGRAPH_TYPE_STYLES: Record<
  ParagraphComparison["type"],
  { oldBg: string; newBg: string; label: string }
> = {
  added: {
    oldBg: "bg-surface-container-lowest/30",
    newBg: "bg-emerald-500/5",
    label: "Added",
  },
  removed: {
    oldBg: "bg-red-500/5",
    newBg: "bg-surface-container-lowest/30",
    label: "Removed",
  },
  modified: {
    oldBg: "bg-amber-500/5",
    newBg: "bg-amber-500/5",
    label: "Modified",
  },
  unchanged: {
    oldBg: "",
    newBg: "",
    label: "",
  },
};

export function ComparisonView({ result, onClose }: ComparisonViewProps) {
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const [currentChangeIdx, setCurrentChangeIdx] = useState(0);
  const syncing = useRef(false);

  const changedIndices = useMemo(() => {
    return result.paragraphs.reduce<number[]>((acc, p, i) => {
      if (p.type !== "unchanged") acc.push(i);
      return acc;
    }, []);
  }, [result.paragraphs]);

  const jumpToParagraph = useCallback(
    (paraIdx: number) => {
      const leftEl = leftRef.current?.children[paraIdx] as HTMLElement;
      const rightEl = rightRef.current?.children[paraIdx] as HTMLElement;

      if (leftEl) {
        leftEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      if (rightEl) {
        rightEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    },
    [],
  );

  const handlePrevChange = useCallback(() => {
    if (changedIndices.length === 0) return;
    const prev = Math.max(0, currentChangeIdx - 1);
    setCurrentChangeIdx(prev);
    jumpToParagraph(changedIndices[prev]);
  }, [currentChangeIdx, changedIndices, jumpToParagraph]);

  const handleNextChange = useCallback(() => {
    if (changedIndices.length === 0) return;
    const next = Math.min(changedIndices.length - 1, currentChangeIdx + 1);
    setCurrentChangeIdx(next);
    jumpToParagraph(changedIndices[next]);
  }, [currentChangeIdx, changedIndices, jumpToParagraph]);

  const handleSyncScroll = useCallback(
    (source: "left" | "right") => {
      if (syncing.current) return;
      syncing.current = true;

      const sourceEl =
        source === "left" ? leftRef.current : rightRef.current;
      const targetEl =
        source === "left" ? rightRef.current : leftRef.current;
      if (targetEl && sourceEl) {
        targetEl.scrollTop = sourceEl.scrollTop;
      }

      requestAnimationFrame(() => {
        syncing.current = false;
      });
    },
    [],
  );

  if (!result) return null;

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-background">
      {/* Header with summary */}
      <header className="flex items-center justify-between px-md py-sm border-b border-outline-variant/20 bg-surface-container-low/50 flex-shrink-0">
        <div className="flex items-center gap-sm">
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-surface-variant flex items-center justify-center text-on-surface transition-colors"
            title="Kembali ke detail"
          >
            <span className="material-symbols-outlined text-lg">
              arrow_back
            </span>
          </button>
          <div>
            <h2 className="text-body-sm font-bold text-on-surface">
              Side-by-Side Comparison
            </h2>
            <p className="text-meta-xs text-on-surface-variant">
              {formatVersionLabel(result.oldVersion)} &rarr;{" "}
              {formatVersionLabel(result.newVersion)}
            </p>
          </div>
        </div>
      </header>

      <ChangeSummaryBar summary={result.summary} />

      {/* Column headers */}
      <div className="flex border-b border-outline-variant/20 bg-surface-container-low/30 flex-shrink-0">
        <div className="flex-1 px-md py-1 border-r border-outline-variant/20">
          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
            Old &mdash;{" "}
          </span>
          <span className="text-meta-xs text-on-surface/80">
            {formatVersionLabel(result.oldVersion)}
          </span>
          <span className="text-meta-xs text-on-surface-variant/50 ml-xs">
            ({result.oldVersion.paragraphCount} paragraphs)
          </span>
        </div>
        <div className="flex-1 px-md py-1">
          <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
            New &mdash;{" "}
          </span>
          <span className="text-meta-xs text-on-surface/80">
            {formatVersionLabel(result.newVersion)}
          </span>
          <span className="text-meta-xs text-on-surface-variant/50 ml-xs">
            ({result.newVersion.paragraphCount} paragraphs)
          </span>
        </div>
      </div>

      {/* Side-by-side scrollable area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left panel (old) */}
        <div
          ref={leftRef}
          onScroll={() => handleSyncScroll("left")}
          className="flex-1 overflow-y-auto border-r border-outline-variant/20"
        >
          {result.paragraphs.map((para, i) => {
            const style = PARAGRAPH_TYPE_STYLES[para.type];
            return (
              <div
                key={i}
                className={`px-md py-1 border-b border-outline-variant/10 min-h-[2rem] text-body-sm font-serif leading-relaxed text-on-surface/85 ${style.oldBg}`}
              >
                {para.oldContent != null ? (
                  <WordDiffText
                    content={para.oldContent}
                    wordChanges={para.wordChanges}
                    type={para.type}
                    side="old"
                  />
                ) : (
                  <span className="text-on-surface-variant/30 italic">
                    —
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Right panel (new) */}
        <div
          ref={rightRef}
          onScroll={() => handleSyncScroll("right")}
          className="flex-1 overflow-y-auto"
        >
          {result.paragraphs.map((para, i) => {
            const style = PARAGRAPH_TYPE_STYLES[para.type];
            return (
              <div
                key={i}
                className={`px-md py-1 border-b border-outline-variant/10 min-h-[2rem] text-body-sm font-serif leading-relaxed text-on-surface/85 ${style.newBg}`}
              >
                {para.newContent != null ? (
                  <WordDiffText
                    content={para.newContent}
                    wordChanges={para.wordChanges}
                    type={para.type}
                    side="new"
                  />
                ) : (
                  <span className="text-on-surface-variant/30 italic">
                    —
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom navigation */}
      <div className="flex items-center justify-between px-md py-2 border-t border-outline-variant/20 bg-surface-container-low/50 flex-shrink-0">
        <button
          onClick={handlePrevChange}
          disabled={changedIndices.length === 0 || currentChangeIdx === 0}
          className="flex items-center gap-xs px-sm py-1 rounded bg-surface-container hover:bg-surface-container-high disabled:opacity-30 disabled:pointer-events-none text-meta-xs font-semibold text-on-surface transition-colors border border-outline-variant/30"
        >
          <span className="material-symbols-outlined text-sm">
            keyboard_arrow_up
          </span>
          Prev Change
        </button>

        <span className="text-meta-xs text-on-surface-variant/70">
          {changedIndices.length > 0
            ? `Change ${currentChangeIdx + 1} of ${changedIndices.length}`
            : "No changes"}
        </span>

        <button
          onClick={handleNextChange}
          disabled={
            changedIndices.length === 0 ||
            currentChangeIdx >= changedIndices.length - 1
          }
          className="flex items-center gap-xs px-sm py-1 rounded bg-primary/10 hover:bg-primary/20 disabled:opacity-30 disabled:pointer-events-none text-meta-xs font-semibold text-primary transition-colors"
        >
          Next Change
          <span className="material-symbols-outlined text-sm">
            keyboard_arrow_down
          </span>
        </button>
      </div>
    </div>
  );
}
