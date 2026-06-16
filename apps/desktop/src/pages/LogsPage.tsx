import { useState, useMemo } from "react";

export interface LogEntry {
  id: string;
  timestamp: string;
  type: "info" | "success" | "error" | "command";
  message: string;
  details?: string;
}

interface LogsPageProps {
  logs: LogEntry[];
  onClearLogs: () => void;
}

export function LogsPage({ logs, onClearLogs }: LogsPageProps) {
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState<string>("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchesFilter = filter === "all" || log.type === filter;
      const matchesSearch =
        log.message.toLowerCase().includes(search.toLowerCase()) ||
        (log.details &&
          log.details.toLowerCase().includes(search.toLowerCase()));
      return matchesFilter && matchesSearch;
    });
  }, [logs, filter, search]);

  const handleCopyLogs = () => {
    const text = logs
      .map(
        (log) =>
          `[${log.timestamp}] [${log.type.toUpperCase()}] ${log.message}${
            log.details ? `\nDetails: ${log.details}` : ""
          }`,
      )
      .join("\n");
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getTypeStyles = (type: LogEntry["type"]) => {
    switch (type) {
      case "success":
        return {
          text: "text-emerald-400",
          bg: "bg-emerald-950/30",
          badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
        };
      case "error":
        return {
          text: "text-rose-400",
          bg: "bg-rose-950/30",
          badge: "bg-rose-500/10 text-rose-400 border-rose-500/20",
        };
      case "command":
        return {
          text: "text-cyan-400",
          bg: "bg-cyan-950/30",
          badge: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
        };
      default:
        return {
          text: "text-blue-400",
          bg: "bg-blue-950/30",
          badge: "bg-blue-500/10 text-blue-400 border-blue-500/20",
        };
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-background overflow-hidden">
      {/* Header */}
      <div className="p-lg border-b border-outline-variant/20 flex flex-col gap-md sm:flex-row sm:items-center sm:justify-between flex-shrink-0">
        <div>
          <h1 className="text-headline-md font-bold text-on-surface flex items-center gap-sm">
            <span className="material-symbols-outlined text-primary text-3xl">
              terminal
            </span>
            Log Aktivitas
          </h1>
          <p className="text-body-sm text-on-surface-variant mt-xs">
            Pantau dan diagnosis operasi sistem secara real-time.
          </p>
        </div>

        <div className="flex items-center gap-sm">
          <button
            onClick={handleCopyLogs}
            disabled={logs.length === 0}
            className="flex items-center gap-xs px-md py-sm bg-primary/10 hover:bg-primary/20 text-primary disabled:opacity-50 disabled:pointer-events-none rounded-lg text-body-sm font-semibold transition-colors"
          >
            <span className="material-symbols-outlined text-sm">
              {copied ? "check" : "content_copy"}
            </span>
            {copied ? "Tersalin!" : "Salin Semua Log"}
          </button>

          <button
            onClick={onClearLogs}
            disabled={logs.length === 0}
            className="flex items-center gap-xs px-md py-sm bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 disabled:opacity-50 disabled:pointer-events-none rounded-lg text-body-sm font-semibold transition-colors"
          >
            <span className="material-symbols-outlined text-sm">
              delete_sweep
            </span>
            Bersihkan
          </button>
        </div>
      </div>

      {/* Toolbar / Filters */}
      <div className="px-lg py-md border-b border-outline-variant/10 bg-surface-container-low flex flex-col md:flex-row gap-md items-center justify-between flex-shrink-0">
        <div className="flex flex-wrap gap-xs w-full md:w-auto">
          {["all", "command", "success", "error", "info"].map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-md py-xs rounded-full text-meta-xs font-semibold capitalize border transition-all ${
                filter === t
                  ? "bg-primary text-white border-primary"
                  : "bg-surface hover:bg-surface-variant/30 text-on-surface-variant border-outline-variant/30"
              }`}
            >
              {t === "all" ? "Semua" : t === "command" ? "Perintah" : t}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <span className="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kata kunci log..."
            className="w-full pl-lg pr-md py-xs text-body-sm rounded-lg bg-surface border border-outline-variant/30 focus:outline-none focus:border-primary text-on-surface placeholder:text-on-surface-variant/50"
          />
        </div>
      </div>

      {/* Console Log Area */}
      <div className="flex-1 overflow-y-auto bg-neutral-950 p-md font-mono text-xs leading-relaxed custom-scrollbar">
        {filteredLogs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-zinc-500 py-10">
            <span className="material-symbols-outlined text-3xl mb-sm">
              code_off
            </span>
            <p>Tidak ada log yang tercatat untuk filter saat ini.</p>
          </div>
        ) : (
          <div className="space-y-1">
            {filteredLogs.map((log) => {
              const styles = getTypeStyles(log.type);
              const isExpanded = expandedId === log.id;

              return (
                <div
                  key={log.id}
                  className={`group rounded border border-transparent hover:border-zinc-800 transition-colors p-sm ${
                    isExpanded ? "bg-zinc-900/40 border-zinc-800" : ""
                  }`}
                >
                  <div
                    onClick={() =>
                      log.details && setExpandedId(isExpanded ? null : log.id)
                    }
                    className={`flex items-start gap-sm cursor-pointer ${
                      log.details ? "hover:text-zinc-200" : ""
                    }`}
                  >
                    <span className="text-zinc-600 select-none">
                      {log.timestamp}
                    </span>
                    <span
                      className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold border ${styles.badge}`}
                    >
                      {log.type.toUpperCase()}
                    </span>
                    <span className={`flex-1 break-all ${styles.text}`}>
                      {log.message}
                    </span>
                    {log.details && (
                      <span className="material-symbols-outlined text-sm text-zinc-500 group-hover:text-zinc-300 transition-colors">
                        {isExpanded ? "expand_less" : "expand_more"}
                      </span>
                    )}
                  </div>

                  {isExpanded && log.details && (
                    <div className="mt-sm ml-8 pl-sm border-l-2 border-zinc-700 text-zinc-400 bg-zinc-950/80 p-sm rounded whitespace-pre-wrap break-all overflow-x-auto select-all">
                      {log.details}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
