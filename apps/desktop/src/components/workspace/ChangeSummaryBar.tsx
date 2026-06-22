interface ChangeSummaryBarProps {
  summary: {
    totalParagraphs: number;
    addedParagraphs: number;
    removedParagraphs: number;
    modifiedParagraphs: number;
    unchangedParagraphs: number;
  };
}

export function ChangeSummaryBar({ summary }: ChangeSummaryBarProps) {
  const items = [
    {
      label: "Added",
      count: summary.addedParagraphs,
      color: "text-emerald-400",
      bg: "bg-emerald-500/15",
      icon: "add_circle",
    },
    {
      label: "Removed",
      count: summary.removedParagraphs,
      color: "text-red-400",
      bg: "bg-red-500/15",
      icon: "remove_circle",
    },
    {
      label: "Modified",
      count: summary.modifiedParagraphs,
      color: "text-amber-400",
      bg: "bg-amber-500/15",
      icon: "edit",
    },
    {
      label: "Unchanged",
      count: summary.unchangedParagraphs,
      color: "text-on-surface-variant",
      bg: "bg-surface-container-high",
      icon: "check",
    },
  ];

  const total = summary.totalParagraphs;

  return (
    <div className="flex items-center gap-sm px-md py-sm bg-surface-container-low border-b border-outline-variant/20 overflow-x-auto flex-shrink-0">
      {items.map((item) => (
        <div
          key={item.label}
          className={`flex items-center gap-xs px-sm py-xs rounded-lg ${item.bg} flex-shrink-0`}
        >
          <span className={`material-symbols-outlined text-sm ${item.color}`}>
            {item.icon}
          </span>
          <span className={`text-meta-xs font-bold ${item.color}`}>
            {item.count}
          </span>
          <span className="text-meta-xs text-on-surface-variant hidden sm:inline">
            {item.label}
          </span>
        </div>
      ))}
      <div className="flex-1" />
      <span className="text-meta-xs text-on-surface-variant/60">
        {total} paragraphs
      </span>
    </div>
  );
}
