import { useState, useMemo, useEffect, useCallback } from "react";
import { DocumentInfo } from "../components/documents/DocumentCard";
import { VersionInfo, MOCK_VERSIONS, MOCK_COMPARISON_RESULT } from "../mockData";
import { VersionComparisonResult } from "../../../../src/types/comparison";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { WorkspaceGridView } from "../components/workspace/WorkspaceGridView";
import { DocumentTimelineView } from "../components/workspace/DocumentTimelineView";
import { SnapshotDialog } from "../components/workspace/SnapshotDialog";
import { ComparisonView } from "../components/workspace/ComparisonView";

interface WorkspacePageProps {
  documents: DocumentInfo[];
  setDocuments: React.Dispatch<React.SetStateAction<DocumentInfo[]>>;
  refreshDocuments?: () => Promise<void>;
  selectedDocId: string | null;
  setSelectedDocId: (id: string | null) => void;
  addLog?: (
    type: "info" | "success" | "error" | "command",
    message: string,
    details?: string,
  ) => void;
}

export function WorkspacePage({
  documents,
  setDocuments,
  refreshDocuments,
  selectedDocId,
  setSelectedDocId,
  addLog,
}: WorkspacePageProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"updated" | "name">("updated");
  const [selectedVersionIdx, setSelectedVersionIdx] = useState<number>(0);
  const [activeDetailTab, setActiveDetailTab] = useState<"metadata" | "diff">(
    "metadata",
  );

  const [versions, setVersions] =
    useState<Record<string, VersionInfo[]>>(MOCK_VERSIONS);
  const [toast, setToast] = useState<{
    message: string;
    type: "info" | "success";
  } | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const [compareResult, setCompareResult] =
    useState<VersionComparisonResult | null>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [compareTargetVersionId, setCompareTargetVersionId] =
    useState<string>("current");
  const [showComparisonView, setShowComparisonView] = useState(false);

  const loadHistoryForDoc = useCallback(
    async (docId: string) => {
      if (!docId) return;
      setIsLoadingHistory(true);
      if (isTauri()) {
        try {
          addLog?.(
            "command",
            `Memanggil Tauri API: get_document_history (ID: ${docId})`,
          );
          const history = await invoke<{ versions: VersionInfo[] }>(
            "get_document_history",
            {
              id: docId,
            },
          );
          setVersions((prev) => ({
            ...prev,
            [docId]: history.versions || [],
          }));
          addLog?.(
            "success",
            `Berhasil memuat ${history.versions?.length || 0} riwayat versi untuk dokumen`,
          );
        } catch (err) {
          const errMsg = err instanceof Error ? err.message : String(err);
          console.error("Failed to load history:", err);
          showToast(`Gagal memuat riwayat versi: ${err}`, "info");
          addLog?.("error", "Gagal memuat riwayat versi dokumen", errMsg);
        } finally {
          setIsLoadingHistory(false);
        }
      } else {
        // Simulate loading delay for standalone/web mode
        await new Promise((resolve) => setTimeout(resolve, 800));
        setIsLoadingHistory(false);
      }
    },
    [addLog],
  );

  // Dynamic history fetching from Tauri backend
  useEffect(() => {
    if (selectedDocId) {
      loadHistoryForDoc(selectedDocId);
    }
    // Reset selected version index to 0 when document changes
    setSelectedVersionIdx(0);
  }, [selectedDocId, loadHistoryForDoc]);

  // Snapshot dialog form states
  const [snapshotDoc, setSnapshotDoc] = useState<DocumentInfo | null>(null);
  const [snapshotAuthor, setSnapshotAuthor] = useState("Lokal User");
  const [snapshotDesc, setSnapshotDesc] = useState("");
  const [snapshotAdded, setSnapshotAdded] = useState("");
  const [snapshotDeleted, setSnapshotDeleted] = useState("");

  const selectedDoc = useMemo(() => {
    return documents.find((doc) => doc.id === selectedDocId) || null;
  }, [documents, selectedDocId]);

  const versionsList = useMemo(() => {
    if (!selectedDocId) return [];
    return versions[selectedDocId] || [];
  }, [selectedDocId, versions]);

  const showToast = (message: string, type: "info" | "success" = "info") => {
    setToast({ message, type });
    addLog?.(
      type === "success" ? "success" : "info",
      `[Notifikasi] ${message}`,
    );
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 4000);
  };

  const handleCompareVersions = async (versionId: string) => {
    if (!selectedDoc) return;

    const targetId = compareTargetVersionId;
    setIsComparing(true);
    addLog?.(
      "command",
      `Membandingkan versi ${versionId} dengan ${targetId} untuk "${selectedDoc.name}"`,
    );

    if (isTauri()) {
      try {
        const result = await invoke<VersionComparisonResult>(
          "compare_document_versions",
          {
            path: selectedDoc.path,
            versionId1: versionId,
            versionId2: targetId,
          },
        );
        setCompareResult(result);
        setShowComparisonView(true);
        addLog?.("success", "Perbandingan versi berhasil dimuat");
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        console.error("Failed to compare versions:", err);
        alert(`Gagal membandingkan versi: ${err}`);
        addLog?.("error", "Gagal membandingkan versi dokumen", errMsg);
      } finally {
        setIsComparing(false);
      }
    } else {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setCompareResult(MOCK_COMPARISON_RESULT);
      setShowComparisonView(true);
      addLog?.("success", "[Standalone] Perbandingan versi berhasil dimuat");
      setIsComparing(false);
    }
  };

  const handleCloseComparison = () => {
    setShowComparisonView(false);
    setCompareResult(null);
  };

  const handleOpenDocument = async (doc: DocumentInfo) => {
    addLog?.(
      "command",
      `Mencoba membuka dokumen di Word: "${doc.name}"`,
      `Path: ${doc.path}`,
    );
    if (isTauri()) {
      try {
        await invoke("open_document", { path: doc.path });
        showToast(
          `Membuka "${doc.name}". Silakan edit dan simpan perubahan pada dokumen tersebut, lalu refresh/kembali ke aplikasi untuk mendeteksi perubahan.`,
          "info",
        );
        addLog?.(
          "success",
          `Dokumen "${doc.name}" berhasil dibuka menggunakan default editor OS`,
        );
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        console.error("Failed to open document:", err);
        showToast(`Gagal membuka berkas: ${err}`, "info");
        addLog?.("error", `Gagal membuka berkas "${doc.name}"`, errMsg);
      }
    } else {
      showToast(
        `Membuka dokumen "${doc.name}". Silakan edit dan simpan, lalu kembali ke Word History untuk mendeteksi perubahan.`,
        "info",
      );
      addLog?.("info", `[Standalone] Simulasi membuka dokumen "${doc.name}"`);
    }
  };

  const handleOpenSnapshotDialog = (doc: DocumentInfo) => {
    setSnapshotDoc(doc);
    setSnapshotAuthor("Lokal User");
    setSnapshotDesc("");
    setSnapshotAdded("");
    setSnapshotDeleted("");
  };

  const handleCloseSnapshotDialog = () => {
    setSnapshotDoc(null);
  };

  const handleSaveSnapshot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!snapshotDoc) return;

    addLog?.(
      "command",
      `Menyimpan snapshot versi baru untuk "${snapshotDoc.name}"`,
      `Catatan: ${snapshotDesc || "-"}`,
    );
    if (isTauri()) {
      try {
        await invoke("save_document_version", {
          path: snapshotDoc.path,
          note: snapshotDesc,
        });

        addLog?.(
          "success",
          `Berhasil memanggil Tauri API: save_document_version`,
        );

        if (refreshDocuments) {
          await refreshDocuments();
        }

        addLog?.(
          "command",
          `Memanggil Tauri API: get_document_history (ID: ${snapshotDoc.id})`,
        );
        // Reload history of the active document
        const history = await invoke<{ versions: VersionInfo[] }>(
          "get_document_history",
          {
            id: snapshotDoc.id,
          },
        );
        setVersions((prev) => ({
          ...prev,
          [snapshotDoc.id]: history.versions || [],
        }));
        addLog?.(
          "success",
          `Berhasil memuat ulang ${history.versions?.length || 0} riwayat versi setelah membuat snapshot`,
        );

        showToast(
          `Snapshot berhasil dibuat untuk "${snapshotDoc.name}"!`,
          "success",
        );
        addLog?.(
          "success",
          `Snapshot baru untuk "${snapshotDoc.name}" siap dan termuat di timeline`,
        );
        handleCloseSnapshotDialog();
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        console.error("Failed to save snapshot:", err);
        alert(`Gagal membuat snapshot: ${err}`);
        addLog?.(
          "error",
          `Gagal membuat snapshot untuk "${snapshotDoc.name}"`,
          errMsg,
        );
      }
    } else {
      const nextVerCount = snapshotDoc.versionCount + 1;
      const addedLines = snapshotAdded
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l.length > 0);
      const deletedLines = snapshotDeleted
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l.length > 0);

      const newVersion: VersionInfo = {
        version: `V${nextVerCount}`,
        timestamp: "Hari ini, baru saja",
        author: snapshotAuthor.trim() || "Lokal User",
        description: snapshotDesc.trim() || `Pembaruan versi ${nextVerCount}`,
        size: snapshotDoc.size,
        changes: {
          added:
            addedLines.length > 0
              ? addedLines
              : ["Melakukan pengeditan konten dokumen."],
          deleted: deletedLines,
        },
      };

      setVersions((prev) => {
        const existing = prev[snapshotDoc.id] || [];
        return {
          ...prev,
          [snapshotDoc.id]: [newVersion, ...existing],
        };
      });

      setDocuments((prev) =>
        prev.map((d) =>
          d.id === snapshotDoc.id
            ? {
                ...d,
                versionCount: nextVerCount,
                lastUpdated: "Hari ini, baru saja",
                status: "up_to_date",
              }
            : d,
        ),
      );

      showToast(
        `Snapshot ${newVersion.version} berhasil dibuat untuk "${snapshotDoc.name}"!`,
        "success",
      );
      addLog?.(
        "success",
        `[Standalone] Berhasil membuat snapshot versi ${newVersion.version} secara lokal`,
      );
      handleCloseSnapshotDialog();
    }
  };

  const handleAddDocumentTauri = async () => {
    addLog?.(
      "command",
      "Membuka dialog file explorer untuk memilih file .docx",
    );
    try {
      const path = await invoke<string | null>("select_document_file");
      if (!path) {
        addLog?.("info", "Pemilihan dokumen dibatalkan oleh pengguna");
        return;
      }

      addLog?.("info", `File terpilih: "${path}"`);

      const isExist = documents.some(
        (doc) => doc.path.toLowerCase() === path.toLowerCase(),
      );
      if (isExist) {
        alert("Dokumen ini sudah ada di workspace.");
        addLog?.("error", "Gagal menambahkan dokumen: File sudah terdaftar");
        return;
      }

      await invoke("add_workspace_document", { path });
      addLog?.(
        "success",
        `Berhasil memanggil Tauri API: add_workspace_document`,
      );
      if (refreshDocuments) {
        await refreshDocuments();
      }
      showToast("Dokumen berhasil ditambahkan ke workspace!", "success");
      addLog?.(
        "success",
        `Dokumen "${path}" berhasil ditambahkan ke pemantauan workspace`,
      );
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error("Failed to add document:", err);
      alert(`Gagal menambahkan dokumen: ${err}`);
      addLog?.("error", "Gagal menambahkan dokumen ke workspace", errMsg);
    }
  };

  const handleRemoveDocument = async (doc: DocumentInfo) => {
    addLog?.(
      "command",
      `Mencoba menghapus pemantauan dokumen "${doc.name}"`,
      `ID: ${doc.id}`,
    );
    if (isTauri()) {
      try {
        await invoke("remove_workspace_document", { id: doc.id });
        addLog?.(
          "success",
          `Berhasil memanggil Tauri API: remove_workspace_document`,
        );
        if (refreshDocuments) {
          await refreshDocuments();
        }
        showToast(`Berhenti memantau dokumen "${doc.name}"`, "success");
        addLog?.(
          "success",
          `Dokumen "${doc.name}" berhasil dihapus dari workspace registry`,
        );
        if (selectedDocId === doc.id) {
          setSelectedDocId(null);
        }
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        console.error("Failed to remove document:", err);
        alert(`Gagal menghapus dokumen: ${err}`);
        addLog?.(
          "error",
          `Gagal menghapus dokumen "${doc.name}" dari workspace`,
          errMsg,
        );
      }
    } else {
      setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
      showToast(`Berhenti memantau dokumen "${doc.name}"`, "success");
      addLog?.(
        "success",
        `[Standalone] Berhenti memantau dokumen "${doc.name}"`,
      );
      if (selectedDocId === doc.id) {
        setSelectedDocId(null);
      }
    }
  };

  const handleRelinkDocument = async (doc: DocumentInfo) => {
    addLog?.(
      "command",
      `Mencoba menghubungkan ulang (relink) dokumen "${doc.name}"`,
    );
    if (isTauri()) {
      try {
        const newPath = await invoke<string | null>("select_document_file");
        if (!newPath) {
          addLog?.("info", "Relink dibatalkan oleh pengguna");
          return;
        }

        addLog?.("info", `File relink terpilih: "${newPath}"`);

        await invoke("relink_workspace_document", {
          id: doc.id,
          newPath,
        });
        addLog?.(
          "success",
          `Berhasil memanggil Tauri API: relink_workspace_document`,
        );
        if (refreshDocuments) {
          await refreshDocuments();
        }
        showToast(
          `Dokumen "${doc.name}" berhasil dihubungkan ulang!`,
          "success",
        );
        addLog?.(
          "success",
          `Dokumen "${doc.name}" berhasil dihubungkan ulang ke "${newPath}"`,
        );
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        console.error("Failed to relink document:", err);
        alert(`Gagal menghubungkan ulang dokumen: ${err}`);
        addLog?.(
          "error",
          `Gagal menghubungkan ulang dokumen "${doc.name}"`,
          errMsg,
        );
      }
    } else {
      alert("Relink hanya didukung pada aplikasi desktop.");
      addLog?.(
        "info",
        "Relink hanya didukung pada aplikasi desktop (Standalone)",
      );
    }
  };

  const handleAddDocument = async (file: File) => {
    addLog?.("command", `Menerima file drag & drop: "${file.name}"`);
    if (isTauri()) {
      const path = (file as any).path;
      if (!path) {
        addLog?.(
          "info",
          "Path berkas tidak ditemukan pada drag & drop, memicu file picker",
        );
        handleAddDocumentTauri();
        return;
      }
      const isExist = documents.some(
        (doc) => doc.path.toLowerCase() === path.toLowerCase(),
      );
      if (isExist) {
        alert("Dokumen ini sudah ada di workspace.");
        addLog?.(
          "error",
          `Gagal menambahkan dokumen: file "${path}" sudah ada di workspace`,
        );
        return;
      }
      try {
        await invoke("add_workspace_document", { path });
        addLog?.(
          "success",
          `Berhasil memanggil Tauri API: add_workspace_document`,
        );
        if (refreshDocuments) {
          await refreshDocuments();
        }
        showToast("Dokumen berhasil ditambahkan ke workspace!", "success");
        addLog?.(
          "success",
          `Dokumen "${file.name}" berhasil ditambahkan ke workspace`,
        );
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        console.error("Failed to add document:", err);
        alert(`Gagal menambahkan dokumen: ${err}`);
        addLog?.("error", `Gagal menambahkan dokumen "${file.name}"`, errMsg);
      }
    } else {
      const isExist = documents.some(
        (doc) => doc.name.toLowerCase() === file.name.toLowerCase(),
      );
      if (isExist) {
        alert("Dokumen dengan nama ini sudah ada di workspace.");
        addLog?.(
          "error",
          `Gagal menambahkan dokumen: file "${file.name}" sudah ada`,
        );
        return;
      }

      const newDoc: DocumentInfo = {
        id: String(documents.length + 1),
        name: file.name,
        path: `C:\\Users\\rizqi\\Documents\\${file.name}`,
        versionCount: 1,
        lastUpdated: "Baru saja",
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
        status: "up_to_date",
      };

      setVersions((prev) => ({
        ...prev,
        [newDoc.id]: [
          {
            version: "V1",
            timestamp: "Hari ini, baru saja",
            author: "Lokal User",
            description: "Versi awal dokumen yang diunggah",
            size: newDoc.size,
            changes: {
              added: ["Menambahkan seluruh isi dokumen awal."],
              deleted: [],
            },
          },
        ],
      }));

      setDocuments([newDoc, ...documents]);
      addLog?.(
        "success",
        `[Standalone] Dokumen "${file.name}" berhasil disimulasikan`,
      );
    }
  };

  const handleSaveNewVersion = (doc: DocumentInfo) => {
    addLog?.(
      "command",
      `Membuka dialog unggah file manual untuk dokumen "${doc.name}"`,
    );
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = ".docx";
    fileInput.onchange = (e) => {
      const target = e.target as HTMLInputElement;
      if (target.files && target.files[0]) {
        const file = target.files[0];
        const nextVerCount = doc.versionCount + 1;
        const fileSizeStr = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;

        const newVersion: VersionInfo = {
          version: `V${nextVerCount}`,
          timestamp: "Hari ini, baru saja",
          author: "Lokal User",
          description: `Unggah manual versi ${nextVerCount} dari file ${file.name}`,
          size: fileSizeStr,
          changes: {
            added: ["Mengunggah file dokumen baru secara manual."],
            deleted: [],
          },
        };

        setVersions((prev) => {
          const existing = prev[doc.id] || [];
          return {
            ...prev,
            [doc.id]: [newVersion, ...existing],
          };
        });

        setDocuments((prev) =>
          prev.map((d) =>
            d.id === doc.id
              ? {
                  ...d,
                  versionCount: nextVerCount,
                  lastUpdated: "Hari ini, baru saja",
                  size: fileSizeStr,
                  status: "up_to_date",
                }
              : d,
          ),
        );
        showToast(
          `Versi baru ${newVersion.version} berhasil disimpan secara manual!`,
          "success",
        );
        addLog?.(
          "success",
          `[Standalone] Versi ${newVersion.version} berhasil diunggah manual dari file "${file.name}"`,
        );
      } else {
        addLog?.("info", "Unggah versi manual dibatalkan");
      }
    };
    fileInput.click();
  };

  if (selectedDoc) {
    if (showComparisonView && compareResult) {
      return (
        <div className="flex-1 flex flex-col overflow-hidden bg-background">
          <ComparisonView
            result={compareResult}
            onClose={handleCloseComparison}
          />
          {toast && (
            <div
              className={`fixed bottom-lg right-lg z-50 flex items-center gap-sm px-md py-sm rounded-lg shadow-lg text-body-sm border transition-all duration-300 transform translate-y-0 ${
                toast.type === "success"
                  ? "bg-green-600 text-white font-medium border-green-500"
                  : "bg-surface-container-high text-on-surface border-primary/20"
              }`}
            >
              <span className="material-symbols-outlined text-md">
                {toast.type === "success" ? "check_circle" : "info"}
              </span>
              <span>{toast.message}</span>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="flex-1 flex flex-col overflow-hidden bg-background">
        <DocumentTimelineView
          selectedDoc={selectedDoc}
          setSelectedDocId={setSelectedDocId}
          versionsList={versionsList}
          selectedVersionIdx={selectedVersionIdx}
          setSelectedVersionIdx={setSelectedVersionIdx}
          activeDetailTab={activeDetailTab}
          setActiveDetailTab={setActiveDetailTab}
          handleOpenSnapshotDialog={handleOpenSnapshotDialog}
          handleOpenDocument={handleOpenDocument}
          handleSaveNewVersion={handleSaveNewVersion}
          refreshDocuments={refreshDocuments}
          showToast={showToast}
          addLog={addLog}
          isLoadingHistory={isLoadingHistory}
          reloadHistory={() => loadHistoryForDoc(selectedDoc.id)}
          compareTargetVersionId={compareTargetVersionId}
          setCompareTargetVersionId={setCompareTargetVersionId}
          onCompareVersions={handleCompareVersions}
          isComparing={isComparing}
        />

        {toast && (
          <div
            className={`fixed bottom-lg right-lg z-50 flex items-center gap-sm px-md py-sm rounded-lg shadow-lg text-body-sm border transition-all duration-300 transform translate-y-0 ${
              toast.type === "success"
                ? "bg-green-600 text-white font-medium border-green-500"
                : "bg-surface-container-high text-on-surface border-primary/20"
            }`}
          >
            <span className="material-symbols-outlined text-md">
              {toast.type === "success" ? "check_circle" : "info"}
            </span>
            <span>{toast.message}</span>
          </div>
        )}

        {snapshotDoc && (
          <SnapshotDialog
            snapshotDoc={snapshotDoc}
            snapshotAuthor={snapshotAuthor}
            setSnapshotAuthor={setSnapshotAuthor}
            snapshotDesc={snapshotDesc}
            setSnapshotDesc={setSnapshotDesc}
            snapshotAdded={snapshotAdded}
            setSnapshotAdded={setSnapshotAdded}
            snapshotDeleted={snapshotDeleted}
            setSnapshotDeleted={setSnapshotDeleted}
            onClose={handleCloseSnapshotDialog}
            onSubmit={handleSaveSnapshot}
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-background">
      <WorkspaceGridView
        documents={documents}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        sortBy={sortBy}
        setSortBy={setSortBy}
        onSelectDoc={setSelectedDocId}
        onRemoveDoc={handleRemoveDocument}
        onOpenDocument={handleOpenDocument}
        onCreateSnapshot={handleOpenSnapshotDialog}
        onRelinkDoc={handleRelinkDocument}
        onAddDocument={handleAddDocument}
        onAddDocumentTauri={handleAddDocumentTauri}
        refreshDocuments={refreshDocuments}
        showToast={showToast}
        addLog={addLog}
      />

      {toast && (
        <div
          className={`fixed bottom-lg right-lg z-50 flex items-center gap-sm px-md py-sm rounded-lg shadow-lg text-body-sm border transition-all duration-300 transform translate-y-0 ${
            toast.type === "success"
              ? "bg-green-600 text-white font-medium border-green-500"
              : "bg-surface-container-high text-on-surface border-primary/20"
          }`}
        >
          <span className="material-symbols-outlined text-md">
            {toast.type === "success" ? "check_circle" : "info"}
          </span>
          <span>{toast.message}</span>
        </div>
      )}

      {snapshotDoc && (
        <SnapshotDialog
          snapshotDoc={snapshotDoc}
          snapshotAuthor={snapshotAuthor}
          setSnapshotAuthor={setSnapshotAuthor}
          snapshotDesc={snapshotDesc}
          setSnapshotDesc={setSnapshotDesc}
          snapshotAdded={snapshotAdded}
          setSnapshotAdded={setSnapshotAdded}
          snapshotDeleted={snapshotDeleted}
          setSnapshotDeleted={setSnapshotDeleted}
          onClose={handleCloseSnapshotDialog}
          onSubmit={handleSaveSnapshot}
        />
      )}
    </div>
  );
}
