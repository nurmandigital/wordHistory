export type DocumentStatus =
  | "no_snapshot"
  | "up_to_date"
  | "changes_detected"
  | "missing";

export interface WorkspaceDocument {
  id: string;
  path: string;
  addedAt: string;
  isPinned?: boolean;
  tags?: string[];
}

export interface WorkspaceRegistry {
  documents: WorkspaceDocument[];
}

export interface WorkspaceDocumentWithStatus extends WorkspaceDocument {
  name: string;
  status: DocumentStatus;
  versionCount: number;
  lastUpdated: string | null;
  size: string;
}
