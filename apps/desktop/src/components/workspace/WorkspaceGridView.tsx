import { useMemo, useState } from "react";
import { DocumentCard, DocumentInfo } from "../documents/DocumentCard";
import { DropzoneCanvas } from "../documents/DropzoneCanvas";

interface WorkspaceGridViewProps {
  documents: DocumentInfo[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortBy: "updated" | "name";
  setSortBy: (sortBy: "updated" | "name") => void;
  onSelectDoc: (id: string) => void;
  onRemoveDoc: (doc: DocumentInfo) => void;
  onOpenDocument: (doc: DocumentInfo) => void;
  onCreateSnapshot: (doc: DocumentInfo) => void;
  onRelinkDoc: (doc: DocumentInfo) => void;
  onAddDocument: (file: File) => Promise<void>;
  onAddDocumentTauri: () => Promise<void>;
  refreshDocuments?: () => Promise<void>;
  showToast: (msg: string, type?: "info" | "success") => void;
  addLog?: (
    type: "info" | "success" | "error" | "command",
    message: string,
    details?: string,
  ) => void;
}

export function WorkspaceGridView({
  documents,
  searchQuery,
  setSearchQuery,
  sortBy,
  setSortBy,
  onSelectDoc,
  onRemoveDoc,
  onOpenDocument,
  onCreateSnapshot,
  onRelinkDoc,
  onAddDocument,
  onAddDocumentTauri,
  refreshDocuments,
  showToast,
  addLog,
}: WorkspaceGridViewProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filter and sort logic
  const filteredAndSortedDocs = useMemo(() => {
    return documents
      .filter((doc) => {
        const query = searchQuery.toLowerCase();
        return (
          doc.name.toLowerCase().includes(query) ||
          doc.path.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => {
        if (sortBy === "name") {
          return a.name.localeCompare(b.name);
        } else {
          // Sort by lastUpdated string comparison
          return b.lastUpdated.localeCompare(a.lastUpdated);
        }
      });
  }, [documents, searchQuery, sortBy]);

  return (
    <div className="p-lg space-y-lg">
      {/* Header Section */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-md">
        <div>
          <h1 className="text-display-md font-bold text-on-surface">
            Dokumen Dipantau
          </h1>
          <p className="text-body-sm text-on-surface-variant mt-xs">
            Kelola riwayat versi dokumen Word Anda dengan aman secara lokal.
            Seret & lepas file Word baru ke sini untuk mulai memantau.
          </p>
        </div>

        <div className="flex items-center gap-sm">
          {/* Refresh Button */}
          <button
            onClick={async () => {
              addLog?.(
                "command",
                "Memperbarui status seluruh dokumen workspace...",
              );
              if (refreshDocuments) {
                setIsRefreshing(true);
                try {
                  await refreshDocuments();
                  showToast("Daftar dokumen berhasil diperbarui!", "success");
                } finally {
                  setIsRefreshing(false);
                }
              }
            }}
            disabled={isRefreshing}
            className="bg-surface-container hover:bg-surface-container-high text-on-surface px-md py-sm rounded-lg text-meta-xs font-semibold flex items-center gap-xs transition-colors border border-outline-variant/30 disabled:opacity-50"
            title="Perbarui status dokumen"
          >
            <span
              className={`material-symbols-outlined text-sm ${isRefreshing ? "animate-spin" : ""}`}
            >
              refresh
            </span>
            Refresh Status
          </button>
        </div>
      </header>

      {/* Filter and Search Bar */}
      <section className="flex flex-col sm:flex-row items-center gap-sm bg-surface-container-low p-sm rounded-xl border border-outline-variant/25">
        <div className="relative flex-1 w-full">
          <span className="material-symbols-outlined absolute left-sm top-1/2 -translate-y-1/2 text-on-surface-variant">
            search
          </span>
          <input
            type="text"
            placeholder="Cari dokumen berdasarkan nama atau folder..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-background border border-outline-variant/30 rounded-lg pl-lg pr-sm py-sm text-body-sm text-on-surface focus:outline-none focus:border-primary transition-colors"
          />
        </div>
        <div className="flex items-center gap-xs w-full sm:w-auto justify-end">
          <label className="text-meta-xs text-on-surface-variant font-medium whitespace-nowrap">
            Urutkan:
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "updated" | "name")}
            className="bg-background border border-outline-variant/30 rounded-lg px-sm py-sm text-body-sm text-on-surface focus:outline-none focus:border-primary transition-colors cursor-pointer"
          >
            <option value="updated">Terakhir Diperbarui</option>
            <option value="name">Nama (A-Z)</option>
          </select>
        </div>
      </section>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-md">
        {/* Dropzone Canvas always first */}
        <DropzoneCanvas
          onFileSelect={onAddDocument}
          onTauriSelect={onAddDocumentTauri}
        />

        {filteredAndSortedDocs.map((doc) => (
          <DocumentCard
            key={doc.id}
            document={doc}
            onOpenTimeline={() => onSelectDoc(doc.id)}
            onRemoveDocument={() => onRemoveDoc(doc)}
            onOpenDocument={() => onOpenDocument(doc)}
            onCreateSnapshot={() => onCreateSnapshot(doc)}
            onRelinkDocument={() => onRelinkDoc(doc)}
          />
        ))}
      </div>

      {filteredAndSortedDocs.length === 0 && (
        <div className="flex flex-col items-center justify-center py-[60px] bg-surface-container-lowest/10 rounded-2xl border-2 border-dashed border-outline-variant/30 text-center px-md">
          <span className="material-symbols-outlined text-[48px] text-on-surface-variant/40 mb-md">
            draft
          </span>
          <h3 className="text-body-sm font-bold text-on-surface">
            {searchQuery
              ? "Tidak ada hasil pencarian"
              : "Belum ada dokumen dipantau"}
          </h3>
          <p className="text-meta-xs text-on-surface-variant max-w-[360px] mt-xs">
            {searchQuery
              ? "Coba ubah kata kunci pencarian Anda untuk menemukan dokumen."
              : "Seret & lepas berkas Word (.docx) Anda atau klik dropzone di atas untuk mulai memantau berkas."}
          </p>
        </div>
      )}
    </div>
  );
}
