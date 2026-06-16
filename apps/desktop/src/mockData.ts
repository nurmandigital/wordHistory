import { DocumentInfo } from "./components/documents/DocumentCard";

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
