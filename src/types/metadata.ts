import { Version } from "./version.js";

export interface CurrentVersion {
  versionId: string | null;
  restoredAt?: string;
}

export interface Metadata {
  document: string;
  currentVersion: CurrentVersion;
  versions: Version[];
}
