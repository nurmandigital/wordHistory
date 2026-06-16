import { useState, useEffect, useCallback } from "react";
import { MainLayout } from "./layouts/MainLayout";
import { NavigationSidebar } from "./components/ui/NavigationSidebar";
import { WorkspacePage } from "./pages/WorkspacePage";
import { DocumentInfo } from "./components/documents/DocumentCard";
import { INITIAL_DOCUMENTS } from "./mockData";
import { invoke, isTauri } from "@tauri-apps/api/core";
import { LogsPage, LogEntry } from "./pages/LogsPage";
import "./App.css";

function App() {
  const [activeTab, setActiveTab] = useState("documents");
  const [documents, setDocuments] = useState<DocumentInfo[]>(INITIAL_DOCUMENTS);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [devMode, setDevMode] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  const addLog = useCallback(
    (type: LogEntry["type"], message: string, details?: string) => {
      const now = new Date();
      const timestamp = now.toTimeString().split(" ")[0];
      const newEntry: LogEntry = {
        id: Math.random().toString(36).substring(2, 9),
        timestamp,
        type,
        message,
        details,
      };
      setLogs((prev) => [newEntry, ...prev]);
    },
    [],
  );

  useEffect(() => {
    const originalAlert = window.alert;
    const originalConfirm = window.confirm;

    window.alert = (message?: any) => {
      const msgStr = String(message);
      const isError =
        msgStr.toLowerCase().includes("gagal") ||
        msgStr.toLowerCase().includes("error") ||
        msgStr.toLowerCase().includes("failed");
      addLog(isError ? "error" : "info", `[Alert] ${msgStr}`);
      originalAlert(message);
    };

    window.confirm = (message?: string) => {
      const result = originalConfirm(message);
      addLog("info", `[Confirm] ${message} -> ${result ? "OK" : "Cancel"}`);
      return result;
    };

    return () => {
      window.alert = originalAlert;
      window.confirm = originalConfirm;
    };
  }, [addLog]);

  const fetchDocs = async () => {
    if (isTauri()) {
      try {
        addLog("command", "Memanggil Tauri API: get_workspace_documents");
        const docs = await invoke<DocumentInfo[]>("get_workspace_documents");
        setDocuments(docs);
        addLog(
          "success",
          `Berhasil memuat ${docs.length} dokumen dari workspace`,
        );
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        console.error("Failed to load workspace documents:", err);
        addLog("error", "Gagal memuat dokumen workspace", errMsg);
      }
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  const handleMockChangeSelectedStatus = (
    status: "up_to_date" | "changes_detected",
  ) => {
    if (!selectedDocId) {
      alert(
        "Silakan pilih/buka timeline dokumen terlebih dahulu lewat sidebar atau klik 'Buka Timeline' pada kartu dokumen untuk mensimulasikan perubahan.",
      );
      addLog(
        "error",
        "Simulasi gagal: Tidak ada dokumen terpilih untuk diubah statusnya",
      );
      return;
    }
    const docName =
      documents.find((doc) => doc.id === selectedDocId)?.name || selectedDocId;
    setDocuments((prev) =>
      prev.map((doc) => (doc.id === selectedDocId ? { ...doc, status } : doc)),
    );
    addLog(
      "success",
      `[Simulasi] Mengubah status dokumen "${docName}" menjadi ${status.toUpperCase()}`,
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case "documents":
        return (
          <WorkspacePage
            documents={documents}
            setDocuments={setDocuments}
            refreshDocuments={fetchDocs}
            selectedDocId={selectedDocId}
            setSelectedDocId={setSelectedDocId}
            addLog={addLog}
          />
        );
      case "logs":
        return <LogsPage logs={logs} onClearLogs={() => setLogs([])} />;
      case "stats":
        return (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-lg bg-background">
            <span className="material-symbols-outlined text-primary text-5xl mb-md">
              analytics
            </span>
            <h1 className="text-headline-md font-bold text-on-surface">
              Statistik & Laporan
            </h1>
            <p className="text-body-sm text-on-surface-variant max-w-[400px] mt-xs">
              Fitur analisis statistik perubahan dokumen dan grafik frekuensi
              versi sedang dikembangkan.
            </p>
          </div>
        );
      case "settings":
        return (
          <div className="flex-1 p-lg bg-background overflow-y-auto">
            <h1 className="text-headline-md font-bold text-on-surface mb-md">
              Pengaturan Aplikasi
            </h1>
            <div className="bg-surface-container rounded-xl p-md border border-outline-variant/20 max-w-[600px] space-y-md">
              <div>
                <h3 className="text-body-sm font-bold text-primary">
                  Konfigurasi Database Versi
                </h3>
                <p className="text-meta-xs text-on-surface-variant mt-xs">
                  Penyimpanan metadata menggunakan local SQLite database.
                </p>
              </div>
              <div className="border-t border-outline-variant/20 pt-md">
                <p className="text-body-sm font-semibold">
                  Folder Workspace Default
                </p>
                <code className="block text-code-label bg-background p-sm rounded border border-outline-variant/10 mt-xs">
                  C:\Users\rizqi\Documents
                </code>
              </div>
              <div className="border-t border-outline-variant/20 pt-md">
                <p className="text-body-sm font-semibold">Tipe File Didukung</p>
                <p className="text-meta-xs text-on-surface-variant">
                  Microsoft Word Documents (.docx)
                </p>
              </div>
            </div>
          </div>
        );
      default:
        return (
          <WorkspacePage
            documents={documents}
            setDocuments={setDocuments}
            refreshDocuments={fetchDocs}
            selectedDocId={selectedDocId}
            setSelectedDocId={setSelectedDocId}
          />
        );
    }
  };

  return (
    <MainLayout
      sidebar={
        <NavigationSidebar
          activeTab={activeTab}
          onTabChange={(tab) => setActiveTab(tab)}
          documents={documents}
          selectedDocId={selectedDocId}
          onSelectDocument={setSelectedDocId}
          devMode={devMode}
          onToggleDevMode={() => setDevMode(!devMode)}
          onMockChangeSelectedStatus={handleMockChangeSelectedStatus}
        />
      }
    >
      {renderContent()}
    </MainLayout>
  );
}

export default App;
