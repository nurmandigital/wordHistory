import { WordChange } from "../../../../../src/types/comparison";

interface WordDiffTextProps {
  content: string;
  wordChanges?: WordChange[];
  type: "added" | "removed" | "unchanged" | "modified";
  side: "old" | "new";
}

export function WordDiffText({
  content,
  wordChanges,
  type,
  side,
}: WordDiffTextProps) {
  if (type === "added") {
    if (side === "old") {
      return <span className="text-on-surface-variant/30 italic">(kosong)</span>;
    }
    return (
      <span className="bg-emerald-500/15 text-emerald-300 border-l-2 border-emerald-500 pl-2 pr-1 py-0.5 rounded-r">
        {content}
      </span>
    );
  }

  if (type === "removed") {
    if (side === "new") {
      return <span className="text-on-surface-variant/30 italic">(dihapus)</span>;
    }
    return (
      <span className="bg-red-500/15 text-red-300 line-through border-l-2 border-red-500 pl-2 pr-1 py-0.5 rounded-r">
        {content}
      </span>
    );
  }

  if (type === "unchanged") {
    return <span>{content}</span>;
  }

  if (!wordChanges || wordChanges.length === 0) {
    return <span>{content}</span>;
  }

  if (side === "old") {
    return (
      <span className="bg-amber-500/10 border-l-2 border-amber-500 pl-2 pr-1 py-0.5 rounded-r">
        {wordChanges.map((wc, i) => {
          if (wc.type === "removed") {
            return (
              <span
                key={i}
                className="bg-red-500/25 text-red-300 line-through px-0.5 rounded"
              >
                {wc.value}
              </span>
            );
          }
          if (wc.type === "unchanged") {
            return <span key={i}>{wc.value}</span>;
          }
          return null;
        })}
      </span>
    );
  }

  return (
    <span className="bg-amber-500/10 border-l-2 border-amber-500 pl-2 pr-1 py-0.5 rounded-r">
      {wordChanges.map((wc, i) => {
        if (wc.type === "added") {
          return (
            <span
              key={i}
              className="bg-emerald-500/25 text-emerald-300 px-0.5 rounded"
            >
              {wc.value}
            </span>
          );
        }
        if (wc.type === "unchanged") {
          return <span key={i}>{wc.value}</span>;
        }
        return null;
      })}
    </span>
  );
}
