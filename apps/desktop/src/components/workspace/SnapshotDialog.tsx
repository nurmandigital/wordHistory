import React from "react";
import { DocumentInfo } from "../documents/DocumentCard";

interface SnapshotDialogProps {
  snapshotDoc: DocumentInfo;
  snapshotAuthor: string;
  setSnapshotAuthor: (val: string) => void;
  snapshotDesc: string;
  setSnapshotDesc: (val: string) => void;
  snapshotAdded: string;
  setSnapshotAdded: (val: string) => void;
  snapshotDeleted: string;
  setSnapshotDeleted: (val: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function SnapshotDialog({
  snapshotDoc,
  snapshotAuthor,
  setSnapshotAuthor,
  snapshotDesc,
  setSnapshotDesc,
  snapshotAdded,
  setSnapshotAdded,
  snapshotDeleted,
  setSnapshotDeleted,
  onClose,
  onSubmit,
}: SnapshotDialogProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-md">
      <div className="bg-surface-container rounded-xl border border-outline-variant/30 w-full max-w-[500px] shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        <header className="px-md py-sm border-b border-outline-variant/20 flex items-center justify-between bg-surface-container-high/50">
          <h3 className="text-body-sm font-bold text-on-surface flex items-center gap-xs">
            <span className="material-symbols-outlined text-primary text-xl font-bold">
              add_task
            </span>
            Buat Snapshot Versi Baru
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-surface-variant flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </header>

        <form onSubmit={onSubmit} className="p-md space-y-md flex-1">
          <div>
            <label className="block text-meta-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-xs">
              File Dokumen
            </label>
            <p className="text-body-sm font-medium bg-background/50 p-sm rounded border border-outline-variant/10 text-on-surface-variant truncate">
              {snapshotDoc.name}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-sm">
            <div>
              <label className="block text-meta-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-xs">
                Penulis
              </label>
              <input
                type="text"
                required
                value={snapshotAuthor}
                onChange={(e) => setSnapshotAuthor(e.target.value)}
                className="w-full bg-background border border-outline-variant/30 rounded-lg px-sm py-sm text-body-sm focus:outline-none focus:border-primary text-on-surface"
              />
            </div>
            <div>
              <label className="block text-meta-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-xs">
                Ukuran File
              </label>
              <p className="text-body-sm font-medium bg-background/50 p-sm rounded border border-outline-variant/10 text-on-surface-variant h-[38px] flex items-center">
                {snapshotDoc.size}
              </p>
            </div>
          </div>

          <div>
            <label className="block text-meta-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-xs">
              Catatan Perubahan (Commit Message) *
            </label>
            <textarea
              required
              rows={2}
              placeholder="Tulis ringkasan singkat perubahan pada versi ini..."
              value={snapshotDesc}
              onChange={(e) => setSnapshotDesc(e.target.value)}
              className="w-full bg-background border border-outline-variant/30 rounded-lg px-sm py-sm text-body-sm focus:outline-none focus:border-primary text-on-surface resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-sm">
            <div>
              <label className="block text-meta-xs font-semibold text-secondary uppercase tracking-wider mb-xs flex items-center gap-xs">
                <span className="material-symbols-outlined text-xs">
                  add_circle
                </span>
                Penambahan
              </label>
              <textarea
                rows={3}
                placeholder="Satu poin per baris (opsional)..."
                value={snapshotAdded}
                onChange={(e) => setSnapshotAdded(e.target.value)}
                className="w-full bg-background border border-outline-variant/30 rounded-lg px-sm py-sm text-meta-xs focus:outline-none focus:border-primary text-on-surface resize-none"
              />
            </div>
            <div>
              <label className="block text-meta-xs font-semibold text-error uppercase tracking-wider mb-xs flex items-center gap-xs">
                <span className="material-symbols-outlined text-xs">
                  remove_circle
                </span>
                Penghapusan
              </label>
              <textarea
                rows={3}
                placeholder="Satu poin per baris (opsional)..."
                value={snapshotDeleted}
                onChange={(e) => setSnapshotDeleted(e.target.value)}
                className="w-full bg-background border border-outline-variant/30 rounded-lg px-sm py-sm text-meta-xs focus:outline-none focus:border-primary text-on-surface resize-none"
              />
            </div>
          </div>

          <footer className="flex items-center justify-end gap-sm border-t border-outline-variant/10 pt-md mt-md">
            <button
              type="button"
              onClick={onClose}
              className="hover:bg-surface-variant text-on-surface-variant hover:text-on-surface px-md py-sm rounded-lg text-meta-xs font-semibold transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-md py-sm rounded-lg text-meta-xs font-semibold transition-colors flex items-center gap-xs"
            >
              <span className="material-symbols-outlined text-sm font-bold">
                save
              </span>
              Simpan Snapshot
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
