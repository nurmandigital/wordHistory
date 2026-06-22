import { DocumentInfo } from "./components/documents/DocumentCard";
import { VersionComparisonResult } from "../../../src/types/comparison";

export interface VersionInfo {
  id?: string;
  isCurrent?: boolean;
  version: string;
  timestamp: string;
  author: string;
  description: string;
  size: string;
  changes: {
    added: string[];
    deleted: string[];
  };
}

export const INITIAL_DOCUMENTS: DocumentInfo[] = [
  {
    id: "1",
    name: "Laporan Keuangan 2026.docx",
    path: "C:\\Users\\rizqi\\Documents\\Laporan Keuangan 2026.docx",
    versionCount: 3,
    lastUpdated: "Hari ini, 20:30",
    size: "1.2 MB",
    status: "up_to_date",
  },
  {
    id: "2",
    name: "Draft Kontrak Kerja.docx",
    path: "C:\\Users\\rizqi\\Documents\\Draft Kontrak Kerja.docx",
    versionCount: 2,
    lastUpdated: "12 Jun 2026, 11:30",
    size: "450 KB",
    status: "up_to_date",
  },
  {
    id: "3",
    name: "Rencana Strategis.docx",
    path: "C:\\Users\\rizqi\\Documents\\Rencana Strategis.docx",
    versionCount: 1,
    lastUpdated: "08 Jun 2026, 10:20",
    size: "2.1 MB",
    status: "up_to_date",
  },
];

export const MOCK_VERSIONS: Record<string, VersionInfo[]> = {
  "1": [
    {
      version: "V3",
      timestamp: "15 Jun 2026, 20:30",
      author: "Budi Santoso (Auditor)",
      description: "Revisi final setelah audit internal kuartal I",
      size: "1.2 MB",
      changes: {
        added: [
          "Menambahkan tabel rincian laba-rugi divisi marketing.",
          "Menambahkan lampiran opini auditor eksternal.",
        ],
        deleted: ["Menghapus estimasi biaya tidak terduga pada lampiran 2."],
      },
    },
    {
      version: "V2",
      timestamp: "14 Jun 2026, 14:15",
      author: "Budi Santoso (Auditor)",
      description: "Penyesuaian neraca saldo & biaya operasional kuartal I",
      size: "1.18 MB",
      changes: {
        added: [
          "Penyesuaian pos piutang ragu-ragu di neraca.",
          "Koreksi klasifikasi biaya operasional kantor cabang.",
        ],
        deleted: ["Menghapus draf kas kecil sementara."],
      },
    },
    {
      version: "V1",
      timestamp: "10 Jun 2026, 09:00",
      author: "Admin Keuangan",
      description: "Draf awal laporan keuangan kuartal I",
      size: "1.15 MB",
      changes: {
        added: [
          "Format dasar laporan keuangan komparatif.",
          "Input data mentah neraca dan laporan laba-rugi.",
        ],
        deleted: [],
      },
    },
  ],
  "2": [
    {
      version: "V2",
      timestamp: "12 Jun 2026, 11:30",
      author: "Legal Team",
      description: "Revisi pasal kerahasiaan (NDA) & hak cipta intelektual",
      size: "450 KB",
      changes: {
        added: [
          "Menambahkan klausul sanksi pelanggaran kerahasiaan data perusahaan.",
          "Klarifikasi kepemilikan hasil kerja selama masa kontrak.",
        ],
        deleted: [
          "Menghapus klausa non-kompetisi pasca-kontrak yang terlalu luas.",
        ],
      },
    },
    {
      version: "V1",
      timestamp: "11 Jun 2026, 15:45",
      author: "HRD Staff",
      description: "Draf awal kontrak kerja karyawan baru",
      size: "442 KB",
      changes: {
        added: [
          "Template standard kontrak kerja PKWT.",
          "Pengisian data kompensasi, jam kerja, dan benefit.",
        ],
        deleted: [],
      },
    },
  ],
  "3": [
    {
      version: "V1",
      timestamp: "08 Jun 2026, 10:20",
      author: "Direktur",
      description:
        "Inisiasi visi misi & pilar utama rencana jangka panjang 2026-2030",
      size: "2.1 MB",
      changes: {
        added: [
          "Formulasi 5 pilar strategis pertumbuhan bisnis.",
          "Analisis SWOT industri dan target pasar utama.",
        ],
        deleted: [],
      },
    },
  ],
};

export const MOCK_COMPARISON_RESULT: VersionComparisonResult = {
  documentName: "Laporan Keuangan 2026.docx",
  oldVersion: {
    id: "V2",
    filename: "V2.docx",
    hash: "abc123",
    createdAt: "2026-06-14T14:15:00.000Z",
    note: "Penyesuaian neraca saldo & biaya operasional kuartal I",
    paragraphCount: 6,
  },
  newVersion: {
    id: "V3",
    filename: "V3.docx",
    hash: "def456",
    createdAt: "2026-06-15T20:30:00.000Z",
    note: "Revisi final setelah audit internal kuartal I",
    paragraphCount: 8,
  },
  paragraphs: [
    {
      index: 0,
      type: "unchanged",
      oldContent: "Laporan Keuangan Kuartal I Tahun 2026",
      newContent: "Laporan Keuangan Kuartal I Tahun 2026",
    },
    {
      index: 1,
      type: "modified",
      oldContent:
        "Berdasarkan hasil audit internal yang dilakukan pada bulan Mei 2026, terdapat beberapa penyesuaian yang perlu dilakukan.",
      newContent:
        "Berdasarkan hasil audit internal dan eksternal yang dilakukan pada bulan Mei-Juni 2026, terdapat beberapa penyesuaian signifikan yang perlu dilakukan.",
      wordChanges: [
        { type: "unchanged", value: "Berdasarkan hasil audit internal ", position: 0 },
        { type: "added", value: "dan eksternal ", position: 0 },
        { type: "unchanged", value: "yang dilakukan pada bulan Mei", position: 0 },
        { type: "added", value: "-Juni ", position: 0 },
        { type: "unchanged", value: "2026, terdapat beberapa penyesuaian ", position: 0 },
        { type: "added", value: "signifikan ", position: 0 },
        { type: "unchanged", value: "yang perlu dilakukan.", position: 0 },
      ],
    },
    {
      index: 2,
      type: "added",
      oldContent: null,
      newContent:
        "Menambahkan tabel rincian laba-rugi divisi marketing untuk periode Januari-Maret 2026.",
    },
    {
      index: 3,
      type: "added",
      oldContent: null,
      newContent:
        "Melampirkan opini auditor eksternal dari Kantor Akuntan Publik Terdaftar.",
    },
    {
      index: 4,
      type: "unchanged",
      oldContent: "Neraca saldo per 31 Maret 2026 menunjukkan posisi keuangan yang sehat.",
      newContent: "Neraca saldo per 31 Maret 2026 menunjukkan posisi keuangan yang sehat.",
    },
    {
      index: 5,
      type: "removed",
      oldContent:
        "Estimasi biaya tidak terduga pada lampiran 2 telah dihapus karena tidak relevan dengan kondisi aktual.",
      newContent: null,
    },
    {
      index: 6,
      type: "modified",
      oldContent: "Total aset perusahaan tercatat sebesar Rp 45,2 miliar.",
      newContent: "Total aset perusahaan tercatat sebesar Rp 47,8 miliar setelah penyesuaian.",
      wordChanges: [
        { type: "unchanged", value: "Total aset perusahaan tercatat sebesar Rp ", position: 0 },
        { type: "removed", value: "45,2", position: 0 },
        { type: "added", value: "47,8", position: 0 },
        { type: "unchanged", value: " miliar.", position: 0 },
        { type: "added", value: " setelah penyesuaian.", position: 0 },
      ],
    },
    {
      index: 7,
      type: "unchanged",
      oldContent: "Laporan ini telah disetujui oleh Direktur Keuangan.",
      newContent: "Laporan ini telah disetujui oleh Direktur Keuangan.",
    },
  ],
  summary: {
    totalParagraphs: 8,
    addedParagraphs: 2,
    removedParagraphs: 1,
    modifiedParagraphs: 2,
    unchangedParagraphs: 3,
  },
  comparedAt: "2026-06-22T12:00:00.000Z",
};
