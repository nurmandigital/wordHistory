import { DocumentInfo } from "../documents/DocumentCard";

interface NavigationSidebarProps {
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  documents: DocumentInfo[];
  selectedDocId: string | null;
  onSelectDocument: (docId: string | null) => void;
  devMode: boolean;
  onToggleDevMode: () => void;
  onMockChangeSelectedStatus: (
    status: "up_to_date" | "changes_detected",
  ) => void;
}

export function NavigationSidebar({
  activeTab = "documents",
  onTabChange,
  documents = [],
  selectedDocId = null,
  onSelectDocument,
  devMode,
  onToggleDevMode,
  onMockChangeSelectedStatus,
}: NavigationSidebarProps) {
  const menuItems = [
    { id: "documents", label: "Dokumen", icon: "description" },
    { id: "stats", label: "Statistik & Laporan", icon: "analytics" },
    { id: "logs", label: "Log Aktivitas", icon: "terminal" },
    { id: "settings", label: "Pengaturan", icon: "settings" },
  ];

  return (
    <div className="flex flex-col h-full bg-surface-container-low text-on-surface">
      {/* Brand header */}
      <div className="flex items-center gap-sm px-md py-md border-b border-outline-variant/20">
        <span className="material-symbols-outlined text-primary text-2xl font-bold">
          history
        </span>
        <span className="text-title-sm font-bold text-on-surface tracking-tight">
          wordHistory
        </span>
      </div>

      {/* Navigation list */}
      <nav className="px-sm py-sm space-y-xs">
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange?.(item.id)}
              className={`w-full flex items-center gap-md px-md py-sm rounded-lg transition-colors text-left ${
                isActive
                  ? "bg-primary-container/20 text-primary font-semibold"
                  : "text-on-surface-variant hover:bg-surface-variant/40 hover:text-on-surface"
              }`}
            >
              <span
                className={`material-symbols-outlined ${isActive ? "fill" : ""}`}
              >
                {item.icon}
              </span>
              <span className="text-body-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Workspace Documents List in Sidebar */}
      <div className="flex-1 px-sm py-sm flex flex-col min-h-0 border-t border-outline-variant/10">
        <h4 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider px-md mb-xs opacity-75">
          Daftar Dokumen
        </h4>
        <div className="flex-1 overflow-y-auto space-y-[2px] max-h-[350px] pr-[2px] custom-scrollbar">
          {documents.map((doc) => {
            const isSelected = selectedDocId === doc.id;
            const isChanged = doc.status === "changes_detected";
            return (
              <button
                key={doc.id}
                onClick={() => onSelectDocument?.(doc.id)}
                className={`w-full flex items-center justify-between gap-sm px-md py-xs rounded-lg transition-all text-left ${
                  isSelected
                    ? "bg-primary/15 text-primary font-bold border-l-4 border-primary pl-[8px]"
                    : "text-on-surface-variant hover:bg-surface-variant/30 hover:text-on-surface"
                }`}
              >
                <div className="flex items-center gap-sm min-w-0">
                  <span
                    className={`material-symbols-outlined text-sm flex-shrink-0 ${isSelected ? "text-primary" : "text-on-surface-variant/65"}`}
                  >
                    description
                  </span>
                  <span className="text-meta-xs truncate" title={doc.name}>
                    {doc.name}
                  </span>
                </div>
                {/* Active Indicator or Change Dot */}
                <div className="flex items-center gap-xs flex-shrink-0">
                  {isChanged ? (
                    <span
                      className="w-[8px] h-[8px] rounded-full bg-amber-500 animate-pulse"
                      title="Perubahan Terdeteksi"
                    ></span>
                  ) : (
                    <span
                      className="w-[8px] h-[8px] rounded-full bg-emerald-400"
                      title="Up to Date"
                    ></span>
                  )}
                </div>
              </button>
            );
          })}
          {documents.length === 0 && (
            <p className="text-[10px] text-on-surface-variant/60 px-md py-sm italic">
              Tidak ada dokumen
            </p>
          )}
        </div>
      </div>

      {/* Developer Mode Simulator in Footer */}
      <div className="p-md border-t border-outline-variant/20 bg-surface-container-lowest/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-sm">
            <span className="material-symbols-outlined text-sm text-primary">
              terminal
            </span>
            <span className="text-meta-xs font-semibold text-on-surface-variant">
              Dev Simulation
            </span>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={devMode}
              onChange={onToggleDevMode}
              className="sr-only peer"
            />
            <div className="w-7 h-4 bg-surface-variant peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-on-surface after:border-outline-variant after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-primary"></div>
          </label>
        </div>

        {devMode && (
          <div className="mt-sm space-y-xs pt-xs border-t border-outline-variant/10">
            <button
              onClick={() => onMockChangeSelectedStatus("changes_detected")}
              className="w-full text-left px-sm py-[4px] rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 text-meta-xs font-semibold transition-colors flex items-center gap-xs"
            >
              <span className="material-symbols-outlined text-xs">
                edit_document
              </span>
              Simulasi Edit Word (Ubah Hash)
            </button>
            <button
              onClick={() => onMockChangeSelectedStatus("up_to_date")}
              className="w-full text-left px-sm py-[4px] rounded bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 text-meta-xs font-semibold transition-colors flex items-center gap-xs"
            >
              <span className="material-symbols-outlined text-xs">
                check_circle
              </span>
              Reset Status (Up to Date)
            </button>
          </div>
        )}
      </div>

      {/* Footer / System Status */}
      <div className="p-md border-t border-outline-variant/20 bg-surface-container-lowest/50">
        <div className="flex items-center gap-md">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
            WH
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-body-sm font-medium truncate">Lokal User</p>
            <p className="text-meta-xs text-on-surface-variant truncate">
              Mode Standalone
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
