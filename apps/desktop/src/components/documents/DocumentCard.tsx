export interface DocumentInfo {
  id: string;
  name: string;
  path: string;
  versionCount: number;
  lastUpdated: string;
  size: string;
  status: "no_snapshot" | "up_to_date" | "changes_detected" | "missing";
}

interface DocumentCardProps {
  document: DocumentInfo;
  onOpenTimeline: (doc: DocumentInfo) => void;
  onOpenDocument: (doc: DocumentInfo) => void;
  onCreateSnapshot: (doc: DocumentInfo) => void;
  onRemoveDocument?: (doc: DocumentInfo) => void;
  onRelinkDocument?: (doc: DocumentInfo) => void;
}

export function DocumentCard({
  document,
  onOpenTimeline,
  onOpenDocument,
  onCreateSnapshot,
  onRemoveDocument,
  onRelinkDocument,
}: DocumentCardProps) {
  const isChanged = document.status === "changes_detected";
  const isMissing = document.status === "missing";
  const isNoSnapshot = document.status === "no_snapshot";

  return (
    <div
      className={`bg-surface-container hover:bg-surface-container-high border rounded-xl p-md transition-all flex flex-col justify-between h-[180px] group relative ${
        isMissing
          ? "border-red-500/50 shadow-md shadow-red-500/5"
          : isChanged
            ? "border-amber-500/50 shadow-md shadow-amber-500/5"
            : "border-outline-variant/30"
      }`}
    >
      {/* Remove button (trash) in top-right */}
      {onRemoveDocument && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (
              confirm(
                `Apakah Anda yakin ingin berhenti memantau dokumen "${document.name}"?`,
              )
            ) {
              onRemoveDocument(document);
            }
          }}
          className="absolute top-2 right-2 w-6 h-6 rounded-full bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all z-10"
          title="Berhenti Pantau"
        >
          <span className="material-symbols-outlined text-xs">delete</span>
        </button>
      )}
      <div>
        <div className="flex items-start gap-md">
          {/* File icon (DOCX style) */}
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
            <span className="material-symbols-outlined text-2xl font-bold">
              description
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-xs">
              <h3
                className="text-body-sm font-semibold text-on-surface truncate group-hover:text-primary transition-colors flex-1"
                title={document.name}
              >
                {document.name}
              </h3>
              {/* Status Badge */}
              <span
                className={`flex items-center gap-xs text-[10px] font-medium px-xs py-[2px] rounded-full flex-shrink-0 ${
                  isMissing
                    ? "bg-red-500/20 text-red-400 border border-red-500/30"
                    : isChanged
                      ? "bg-amber-500/20 text-amber-500 border border-amber-500/30"
                      : isNoSnapshot
                        ? "bg-slate-500/20 text-slate-400 border border-slate-500/30"
                        : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                }`}
              >
                <span
                  className={`w-[6px] h-[6px] rounded-full ${
                    isMissing
                      ? "bg-red-400"
                      : isChanged
                        ? "bg-amber-500 animate-pulse"
                        : isNoSnapshot
                          ? "bg-slate-400"
                          : "bg-emerald-400"
                  }`}
                ></span>
                {isMissing
                  ? "Missing"
                  : isChanged
                    ? "Changes Detected"
                    : isNoSnapshot
                      ? "No Snapshot Yet"
                      : "Up To Date"}
              </span>
            </div>
            <p
              className="text-meta-xs text-on-surface-variant mt-xs truncate"
              title={document.path}
            >
              {document.path}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-md mt-sm text-meta-xs text-on-surface-variant">
          <div className="flex items-center gap-xs">
            <span className="material-symbols-outlined text-sm">history</span>
            <span>{document.versionCount} versi</span>
          </div>
          <div className="flex items-center gap-xs">
            <span className="material-symbols-outlined text-sm">schedule</span>
            <span>{document.lastUpdated}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-xs mt-sm border-t border-outline-variant/20 pt-sm">
        {isMissing ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRelinkDocument?.(document);
            }}
            className="w-full text-center py-xs px-sm rounded bg-red-500 hover:bg-red-600 text-white text-meta-xs font-bold transition-colors flex items-center justify-center gap-xs shadow-sm"
          >
            <span className="material-symbols-outlined text-sm font-bold">
              link
            </span>
            Relink File
          </button>
        ) : isNoSnapshot ? (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCreateSnapshot(document);
              }}
              className="w-full text-center py-xs px-sm rounded bg-primary hover:bg-primary/90 text-white text-meta-xs font-bold transition-colors flex items-center justify-center gap-xs shadow-sm"
            >
              <span className="material-symbols-outlined text-sm font-bold">
                photo_camera
              </span>
              Create First Snapshot
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenDocument(document);
              }}
              className="w-full text-center py-xs px-sm rounded bg-surface-variant hover:bg-surface-container-highest text-on-surface text-meta-xs font-semibold transition-colors flex items-center justify-center gap-xs"
            >
              <span className="material-symbols-outlined text-sm">
                open_in_new
              </span>
              Open Document
            </button>
          </>
        ) : isChanged ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onCreateSnapshot(document);
            }}
            className="w-full text-center py-xs px-sm rounded bg-amber-500 hover:bg-amber-600 text-slate-950 text-meta-xs font-bold transition-colors flex items-center justify-center gap-xs shadow-sm"
          >
            <span className="material-symbols-outlined text-sm font-bold">
              photo_camera
            </span>
            Create Snapshot
          </button>
        ) : (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenDocument(document);
            }}
            className="w-full text-center py-xs px-sm rounded bg-surface-variant hover:bg-surface-container-highest text-on-surface text-meta-xs font-semibold transition-colors flex items-center justify-center gap-xs"
          >
            <span className="material-symbols-outlined text-sm">
              open_in_new
            </span>
            Open Document
          </button>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpenTimeline(document);
          }}
          className="w-full text-center py-xs px-sm rounded bg-primary/10 hover:bg-primary/20 text-primary text-meta-xs font-semibold transition-colors flex items-center justify-center gap-xs"
        >
          <span className="material-symbols-outlined text-xs">timeline</span>
          View History
        </button>
      </div>
    </div>
  );
}
