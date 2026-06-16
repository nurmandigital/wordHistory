import { useMemo, useState } from "react";
import { DocumentInfo } from "../documents/DocumentCard";
import { VersionInfo } from "../../mockData";
import { invoke, isTauri } from "@tauri-apps/api/core";

interface DocumentTimelineViewProps {
  selectedDoc: DocumentInfo;
  setSelectedDocId: (id: string | null) => void;
  versionsList: VersionInfo[];
  selectedVersionIdx: number;
  setSelectedVersionIdx: (idx: number) => void;
  activeDetailTab: "metadata" | "diff";
  setActiveDetailTab: (tab: "metadata" | "diff") => void;
  handleOpenSnapshotDialog: (doc: DocumentInfo) => void;
  handleOpenDocument: (doc: DocumentInfo) => void;
  handleSaveNewVersion: (doc: DocumentInfo) => void;
  refreshDocuments?: () => Promise<void>;
  showToast: (msg: string, type?: "info" | "success") => void;
  addLog?: (
    type: "info" | "success" | "error" | "command",
    message: string,
    details?: string,
  ) => void;
  isLoadingHistory?: boolean;
  reloadHistory?: () => Promise<void>;
}

export function DocumentTimelineView({
  selectedDoc,
  setSelectedDocId,
  versionsList,
  selectedVersionIdx,
  setSelectedVersionIdx,
  activeDetailTab,
  setActiveDetailTab,
  handleOpenSnapshotDialog,
  handleOpenDocument,
  handleSaveNewVersion,
  refreshDocuments,
  showToast,
  addLog,
  isLoadingHistory = false,
  reloadHistory,
}: DocumentTimelineViewProps) {
  const [restoreTargetVersion, setRestoreTargetVersion] =
    useState<VersionInfo | null>(null);
  const [isRestoring, setIsRestoring] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const currentVersion = useMemo(() => {
    return versionsList[selectedVersionIdx] || null;
  }, [versionsList, selectedVersionIdx]);

  const handleRestoreVersion = (version: VersionInfo) => {
    setRestoreTargetVersion(version);
  };

  const executeRestoreVersion = async (version: VersionInfo) => {
    setIsRestoring(true);
    addLog?.(
      "command",
      `Memulai proses restore dokumen "${selectedDoc.name}" ke versi ${version.version}`,
    );
    if (isTauri()) {
      try {
        await invoke("restore_document_version", {
          path: selectedDoc.path,
          versionId: version.id,
        });
        addLog?.(
          "success",
          `Berhasil memanggil Tauri API: restore_document_version`,
        );
        if (refreshDocuments) {
          await refreshDocuments();
        }
        showToast(
          `Dokumen berhasil dikembalikan ke versi terpilih.`,
          "success",
        );
        addLog?.(
          "success",
          `Dokumen "${selectedDoc.name}" berhasil di-restore ke versi ${version.version}`,
        );
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        console.error("Failed to restore version:", err);
        alert(`Gagal mengembalikan versi: ${err}`);
        addLog?.(
          "error",
          `Gagal me-restore dokumen "${selectedDoc.name}" ke versi ${version.version}`,
          errMsg,
        );
      } finally {
        setIsRestoring(false);
        setRestoreTargetVersion(null);
      }
    } else {
      // Simulate delay for loader in standalone/web mode
      await new Promise((resolve) => setTimeout(resolve, 1500));
      alert(`Mengembalikan berkas ke versi ${version.version}...`);
      addLog?.(
        "success",
        `[Standalone] Simulasi restore dokumen "${selectedDoc.name}" ke versi ${version.version}`,
      );
      setIsRestoring(false);
      setRestoreTargetVersion(null);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background text-on-surface relative">
      {/* Top Header */}
      <header className="flex items-center justify-between px-md py-sm border-b border-outline-variant/20 bg-surface-container-low/50">
        <div className="flex items-center gap-md">
          <button
            onClick={() => setSelectedDocId(null)}
            className="w-8 h-8 rounded-full hover:bg-surface-variant flex items-center justify-center text-on-surface transition-colors"
            title="Kembali ke Workspace"
          >
            <span className="material-symbols-outlined text-lg">
              arrow_back
            </span>
          </button>
          <div>
            <div className="flex items-center gap-sm flex-wrap">
              <span className="material-symbols-outlined text-primary text-xl">
                description
              </span>
              <h2 className="text-body-sm font-bold truncate max-w-[300px]">
                {selectedDoc.name}
              </h2>
              {selectedDoc.status === "changes_detected" ? (
                <span className="flex items-center gap-xs text-[10px] font-bold px-sm py-[2px] rounded-full bg-amber-500/20 text-amber-500 border border-amber-500/30 animate-pulse">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                  Changes Detected
                </span>
              ) : (
                <span className="flex items-center gap-xs text-[10px] font-bold px-sm py-[2px] rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  Up to Date
                </span>
              )}
            </div>
            <p className="text-meta-xs text-on-surface-variant truncate max-w-[500px] mt-xs">
              {selectedDoc.path}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-sm">
          {/* Refresh Button */}
          <button
            onClick={async () => {
              setIsRefreshing(true);
              try {
                addLog?.(
                  "command",
                  `Melakukan refresh status dokumen "${selectedDoc.name}"`,
                );
                if (refreshDocuments) {
                  await refreshDocuments();
                }
                if (reloadHistory) {
                  await reloadHistory();
                }
                showToast("Status dokumen berhasil diperbarui!", "success");
              } catch (err) {
                console.error(err);
              } finally {
                setIsRefreshing(false);
              }
            }}
            disabled={isRefreshing}
            className="bg-surface-container hover:bg-surface-container-high text-on-surface px-md py-sm rounded-lg text-meta-xs font-semibold flex items-center gap-xs transition-colors border border-outline-variant/30 disabled:opacity-50"
            title="Refresh status dokumen"
          >
            <span
              className={`material-symbols-outlined text-sm ${isRefreshing ? "animate-spin" : ""}`}
            >
              refresh
            </span>
            Refresh
          </button>

          {selectedDoc.status === "changes_detected" ? (
            <button
              onClick={() => handleOpenSnapshotDialog(selectedDoc)}
              className="bg-primary hover:bg-primary/90 text-white px-md py-sm rounded-lg text-meta-xs font-semibold flex items-center gap-xs transition-colors animate-pulse shadow-lg shadow-primary/20"
            >
              <span className="material-symbols-outlined text-sm font-bold">
                add_task
              </span>
              Buat Snapshot
            </button>
          ) : (
            <button
              onClick={() => handleOpenDocument(selectedDoc)}
              className="bg-surface-container hover:bg-surface-container-high text-on-surface px-md py-sm rounded-lg text-meta-xs font-semibold flex items-center gap-xs transition-colors border border-outline-variant/30"
            >
              <span className="material-symbols-outlined text-sm">
                open_in_new
              </span>
              Open Document
            </button>
          )}

          <button
            onClick={() => handleSaveNewVersion(selectedDoc)}
            className="bg-surface-container hover:bg-surface-container-high text-on-surface-variant px-md py-sm rounded-lg text-meta-xs font-semibold flex items-center gap-xs transition-colors border border-outline-variant/20"
            title="Unggah file versi baru secara manual"
          >
            <span className="material-symbols-outlined text-sm">upload</span>
            Unggah Manual
          </button>
        </div>
      </header>

      {/* Timeline Panel & Editor Panels */}
      {isLoadingHistory ? (
        <div className="flex-1 flex flex-col items-center justify-center p-lg text-center bg-background">
          <span className="material-symbols-outlined text-[48px] text-primary animate-spin mb-md">
            progress_activity
          </span>
          <h3 className="text-body-sm font-bold text-on-surface">
            Memuat Riwayat Versi...
          </h3>
          <p className="text-meta-xs text-on-surface-variant max-w-[320px] mt-xs">
            Sedang membaca metadata dan menganalisis perbedaan paragraf berkas
            Word.
          </p>
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden">
          {/* Left panel: Timeline of versions */}
          <aside className="w-[300px] border-r border-outline-variant/30 flex flex-col bg-surface-container-low/20 overflow-y-auto">
            <div className="p-md border-b border-outline-variant/20">
              <h3 className="text-meta-xs font-bold text-on-surface-variant uppercase tracking-wider">
                Timeline Versi ({versionsList.length})
              </h3>
            </div>
            <div className="flex-1 p-md space-y-md">
              {versionsList.map((ver, idx) => {
                const isActive = selectedVersionIdx === idx;
                return (
                  <div
                    key={ver.version}
                    onClick={() => {
                      setSelectedVersionIdx(idx);
                      setActiveDetailTab("metadata");
                    }}
                    className={`p-md rounded-xl border transition-all cursor-pointer ${
                      isActive
                        ? "bg-primary-container/20 border-primary text-on-surface"
                        : "bg-surface-container border-outline-variant/20 hover:border-outline-variant/60 text-on-surface-variant"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-xs">
                        <span
                          className={`text-code-label px-xs py-[2px] rounded ${isActive ? "bg-primary/30 text-primary" : "bg-surface-variant text-on-surface-variant"}`}
                        >
                          {ver.version}
                        </span>
                        {ver.isCurrent && (
                          <span className="text-[10px] font-bold px-xs py-[2px] rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            CURRENT
                          </span>
                        )}
                      </div>
                      <span className="text-meta-xs opacity-80">
                        {ver.timestamp}
                      </span>
                    </div>
                    <p className="text-body-sm font-semibold mt-sm line-clamp-2">
                      {ver.description}
                    </p>
                    <p className="text-meta-xs mt-xs flex items-center gap-xs opacity-75">
                      <span className="material-symbols-outlined text-xs">
                        person
                      </span>
                      {ver.author}
                    </p>
                  </div>
                );
              })}
              {versionsList.length === 0 && (
                <div className="text-center py-lg text-on-surface-variant/70 italic text-meta-xs">
                  Belum ada snapshot untuk berkas ini.
                </div>
              )}
            </div>
          </aside>

          {/* Right panel: Version Details & Changes */}
          <main className="flex-1 flex flex-col overflow-hidden bg-surface-container-lowest/20">
            {/* Detail Tabs */}
            <div className="flex border-b border-outline-variant/20 bg-surface-container-low/10">
              <button
                onClick={() => setActiveDetailTab("metadata")}
                className={`px-md py-sm text-meta-xs font-semibold border-b-2 transition-colors ${
                  activeDetailTab === "metadata"
                    ? "border-primary text-primary"
                    : "border-transparent text-on-surface-variant hover:text-on-surface"
                }`}
              >
                Metadata & Info
              </button>
              <button
                onClick={() => setActiveDetailTab("diff")}
                className={`px-md py-sm text-meta-xs font-semibold border-b-2 transition-colors ${
                  activeDetailTab === "diff"
                    ? "border-primary text-primary"
                    : "border-transparent text-on-surface-variant hover:text-on-surface"
                }`}
              >
                Perbandingan Konten
              </button>
            </div>

            {/* Tab contents */}
            <div className="flex-1 p-md overflow-y-auto">
              {currentVersion ? (
                activeDetailTab === "metadata" ? (
                  <div className="space-y-lg max-w-[800px]">
                    <div className="bg-surface-container rounded-xl p-md border border-outline-variant/20 space-y-md">
                      <h3 className="text-body-sm font-bold text-primary flex items-center gap-xs">
                        <span className="material-symbols-outlined">info</span>
                        Informasi Metadata Versi {currentVersion.version}
                      </h3>
                      <div className="grid grid-cols-2 gap-md text-body-sm">
                        <div>
                          <p className="text-meta-xs text-on-surface-variant">
                            Nama Dokumen
                          </p>
                          <p className="font-medium">{selectedDoc.name}</p>
                        </div>
                        <div>
                          <p className="text-meta-xs text-on-surface-variant">
                            Waktu Penyimpanan
                          </p>
                          <p className="font-medium">
                            {currentVersion.timestamp}
                          </p>
                        </div>
                        <div>
                          <p className="text-meta-xs text-on-surface-variant">
                            Penulis / Pembuat
                          </p>
                          <p className="font-medium">{currentVersion.author}</p>
                        </div>
                        <div>
                          <p className="text-meta-xs text-on-surface-variant">
                            Ukuran File
                          </p>
                          <p className="font-medium">{currentVersion.size}</p>
                        </div>
                        <div className="col-span-2">
                          <p className="text-meta-xs text-on-surface-variant">
                            Catatan Versi (Commit Message)
                          </p>
                          <p className="font-medium bg-surface-container-high/40 p-sm rounded border border-outline-variant/10 mt-xs italic">
                            "{currentVersion.description}"
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-surface-container rounded-xl p-md border border-outline-variant/20">
                      <h3 className="text-body-sm font-bold text-on-surface mb-md">
                        Statistik Versi Berkas
                      </h3>
                      <div className="grid grid-cols-3 gap-sm text-center">
                        <div className="p-sm bg-surface-container-high/30 rounded">
                          <p className="text-lg font-bold text-primary truncate">
                            {currentVersion.size}
                          </p>
                          <p className="text-meta-xs text-on-surface-variant">
                            Ukuran Berkas
                          </p>
                        </div>
                        <div className="p-sm bg-surface-container-high/30 rounded">
                          <p className="text-lg font-bold text-primary truncate">
                            {currentVersion.version}
                          </p>
                          <p className="text-meta-xs text-on-surface-variant">
                            Nomor Versi
                          </p>
                        </div>
                        <div className="p-sm bg-surface-container-high/30 rounded">
                          <p className="text-lg font-bold text-primary truncate">
                            {versionsList.length}
                          </p>
                          <p className="text-meta-xs text-on-surface-variant">
                            Total Riwayat
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-sm pt-sm">
                      <button
                        onClick={() => handleRestoreVersion(currentVersion)}
                        className="bg-primary-container hover:bg-primary-container/90 text-on-primary-container px-md py-sm rounded-lg text-meta-xs font-semibold transition-colors flex items-center gap-xs"
                      >
                        <span className="material-symbols-outlined text-sm">
                          settings_backup_restore
                        </span>
                        Kembalikan ke Versi Ini
                      </button>
                      <button
                        onClick={() => {
                          addLog?.(
                            "command",
                            `Mengekspor berkas versi ${currentVersion.version} untuk dokumen "${selectedDoc.name}"`,
                          );
                          alert(
                            `Mengekspor berkas versi ${currentVersion.version}...`,
                          );
                        }}
                        className="border border-outline-variant hover:bg-surface-variant/40 px-md py-sm rounded-lg text-meta-xs font-semibold transition-colors flex items-center gap-xs"
                      >
                        <span className="material-symbols-outlined text-sm">
                          download
                        </span>
                        Ekspor Versi
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-lg max-w-[800px]">
                    <div className="bg-surface-container rounded-xl p-md border border-outline-variant/20">
                      <h3 className="text-body-sm font-bold text-on-surface mb-sm flex items-center gap-xs">
                        <span className="material-symbols-outlined text-secondary">
                          diff
                        </span>
                        Perubahan di Versi {currentVersion.version}
                      </h3>
                      <p className="text-meta-xs text-on-surface-variant mb-md">
                        Dibandingkan dengan versi sebelumnya.
                      </p>

                      <div className="space-y-md">
                        {/* Added Changes */}
                        <div>
                          <div className="flex items-center gap-xs text-meta-xs text-secondary font-bold mb-xs">
                            <span className="material-symbols-outlined text-sm">
                              add_circle
                            </span>
                            <span>
                              Ditambahkan ({currentVersion.changes.added.length}
                              )
                            </span>
                          </div>
                          {currentVersion.changes.added.length > 0 ? (
                            <ul className="bg-secondary/5 border border-secondary/20 rounded-lg p-sm space-y-xs">
                              {currentVersion.changes.added.map(
                                (addText, idx) => (
                                  <li
                                    key={idx}
                                    className="text-body-sm text-secondary flex items-start gap-xs"
                                  >
                                    <span className="font-bold select-none">
                                      +
                                    </span>
                                    <span>{addText}</span>
                                  </li>
                                ),
                              )}
                            </ul>
                          ) : (
                            <p className="text-meta-xs text-on-surface-variant/75 italic p-xs">
                              Tidak ada penambahan teks.
                            </p>
                          )}
                        </div>

                        {/* Deleted Changes */}
                        <div>
                          <div className="flex items-center gap-xs text-meta-xs text-error font-bold mb-xs">
                            <span className="material-symbols-outlined text-sm">
                              remove_circle
                            </span>
                            <span>
                              Dihapus ({currentVersion.changes.deleted.length})
                            </span>
                          </div>
                          {currentVersion.changes.deleted.length > 0 ? (
                            <ul className="bg-error/5 border border-error/20 rounded-lg p-sm space-y-xs">
                              {currentVersion.changes.deleted.map(
                                (delText, idx) => (
                                  <li
                                    key={idx}
                                    className="text-body-sm text-error flex items-start gap-xs"
                                  >
                                    <span className="font-bold select-none">
                                      -
                                    </span>
                                    <span>{delText}</span>
                                  </li>
                                ),
                              )}
                            </ul>
                          ) : (
                            <p className="text-meta-xs text-on-surface-variant/75 italic p-xs">
                              Tidak ada penghapusan teks.
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Content Diff Simulator Visualizer */}
                    <div className="bg-surface-container rounded-xl p-md border border-outline-variant/20">
                      <h3 className="text-body-sm font-bold text-on-surface mb-sm">
                        Visualizer Dokumen (Sederhana)
                      </h3>
                      <div className="p-md bg-background rounded-lg border border-outline-variant/15 text-body-sm font-serif leading-relaxed text-on-surface/90 space-y-sm max-h-[300px] overflow-y-auto">
                        <p className="font-bold text-center text-on-surface/50 border-b border-outline-variant/10 pb-xs mb-md">
                          PRATINJAU DOKUMEN - VERSI {currentVersion.version}
                        </p>
                        <p>
                          Dokumen ini berisi draf laporan kerja yang diaudit
                          secara berkala untuk keperluan transparansi laporan
                          keuangan.
                        </p>
                        {currentVersion.changes.added.map((addText, idx) => (
                          <p
                            key={idx}
                            className="bg-secondary/10 border-l-2 border-secondary pl-xs text-on-surface"
                          >
                            {addText}
                          </p>
                        ))}
                        <p>
                          Kami berkomitmen untuk terus meningkatkan kualitas
                          audit internal guna menyajikan akurasi data yang
                          optimal.
                        </p>
                      </div>
                    </div>
                  </div>
                )
              ) : (
                <div className="text-center py-lg text-on-surface-variant">
                  Pilih versi untuk melihat detail perubahan.
                </div>
              )}
            </div>
          </main>
        </div>
      )}
      {restoreTargetVersion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-md">
          <div className="bg-surface-container rounded-xl border border-outline-variant/30 w-full max-w-[400px] shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200 relative">
            {isRestoring && (
              <div className="absolute inset-0 bg-background/80 z-50 flex flex-col items-center justify-center space-y-md">
                <div className="loader"></div>
                <p className="text-body-sm font-semibold text-on-surface text-center px-md animate-pulse">
                  Sedang mengembalikan dokumen ke versi terpilih...
                </p>
              </div>
            )}

            <header className="px-md py-sm border-b border-outline-variant/20 flex items-center justify-between bg-surface-container-high/50">
              <h3 className="text-body-sm font-bold text-on-surface flex items-center gap-xs">
                <span className="material-symbols-outlined text-primary text-xl font-bold">
                  settings_backup_restore
                </span>
                Restore Version
              </h3>
              <button
                type="button"
                disabled={isRestoring}
                onClick={() => setRestoreTargetVersion(null)}
                className="w-8 h-8 rounded-full hover:bg-surface-variant flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors disabled:opacity-50"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </header>

            <div className="p-md space-y-md">
              <p className="text-body-sm text-on-surface font-medium leading-relaxed">
                Anda akan mengembalikan dokumen ke versi ini.
                <br />
                Perubahan yang belum disimpan sebagai snapshot dapat hilang.
              </p>
            </div>

            <footer className="flex items-center justify-end gap-sm border-t border-outline-variant/10 p-md bg-surface-container-high/20">
              <button
                type="button"
                disabled={isRestoring}
                onClick={() => setRestoreTargetVersion(null)}
                className="hover:bg-surface-variant text-on-surface-variant hover:text-on-surface px-md py-sm rounded-lg text-meta-xs font-semibold transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isRestoring}
                onClick={async () => {
                  const target = restoreTargetVersion;
                  if (target) {
                    await executeRestoreVersion(target);
                  }
                }}
                className="bg-primary hover:bg-primary/90 text-white px-md py-sm rounded-lg text-meta-xs font-semibold transition-colors flex items-center gap-xs shadow-lg shadow-primary/20 disabled:opacity-50"
              >
                Restore
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
