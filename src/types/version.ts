export interface DiffSummary {
  added: number;
  modified: number;
  removed: number;
}

export interface Version {
  id: string;
  filename: string;
  hash: string;
  createdAt: string;
  note?: string;
  diffSummary?: DiffSummary;
}
