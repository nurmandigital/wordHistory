# Word History Roadmap

## Product Vision

Word History adalah aplikasi desktop yang membantu pengguna menyimpan, membandingkan, dan mengelola riwayat perubahan dokumen Word secara sederhana tanpa perlu memahami Git atau layanan cloud.

Fokus utama:

- Mudah digunakan
- Visual
- Offline
- Aman
- Cocok untuk pengguna non-teknis

Target pengguna:

- Mahasiswa
- Penulis
- Peneliti
- Dosen
- Staf administrasi
- Karyawan kantor

---

# Current Status

Version: v0.2.0

Status: Phase 2 Completed (History Timeline Implemented)

Implemented:

- Save Version (with snapshot messages)
- Restore Version (with automatic .backup creation)
- Duplicate Detection (SHA-256 comparison)
- Compare Versions
- Compare Current Version
- Metadata Management & Auto-recovery validation
- CLI Commands (save, restore, history, compare, compare-versions)
- History Timeline (with [CURRENT] & [LATEST] indicators and diff summaries)
- ESM Architecture

---

# Phase 1 — Engine Stabilization

Target: v0.1.x

Tujuan: Memastikan engine benar-benar stabil sebelum membangun UI.

Tasks:

- [x] Improve error messages
- [x] Better command validation (basic)
- [x] Improve README
- [x] Add sample document workflow
- [ ] Add automated testing (STAB-007)
- [ ] Cleanup technical debt (STAB-008)

Success Criteria: Engine dapat digunakan tanpa bug untuk save, restore, dan compare.

---

# Phase 2 — History Timeline

Target: v0.2.0

Status: Completed / Implemented

Tujuan: Pengguna dapat melihat seluruh riwayat versi dengan mudah.

Features:

- [x] Timeline View (`npm run history`)
- [x] Current Version Indicator (`[CURRENT]` tag)
- [x] Latest Version Indicator (`[LATEST]` tag)
- [x] Version Details (timestamp, note, hash)
- [x] Paragraph-based Diff Summary (added, modified, removed paragraph counts)
- [x] Custom Snapshot Message (note/message argument)
- [x] Sort Version (newest to oldest)

Success Criteria: Pengguna dapat memahami histori dokumen tanpa membuka metadata.json secara manual.

---

# Phase 3 — Visual Diff

Target: v0.3.0

Tujuan: Membuat perubahan dokumen mudah dipahami.

Features:

- Side by Side Comparison
- Added Highlight (Green)
- Removed Highlight (Red)
- Modified Highlight
- Change Summary
- Paragraph Navigation

Success Criteria: Pengguna dapat menemukan perubahan dokumen dalam hitungan detik.

---

# Phase 4 — Desktop Application

Target: v0.4.0

Technology:

- Tauri
- React
- TypeScript

Features:

- Open DOCX
- Save Version Button
- Compare Button
- Restore Button
- Timeline Panel

Success Criteria: Seluruh fitur engine dapat digunakan melalui GUI.

---

# Phase 5 — Productivity Features

Target: v0.5.0

Features:

- Auto Save Version
- Version Notes
- Tags
- Favorite Versions
- Export Comparison Report
- Recent Documents

Success Criteria: Word History menjadi alat produktivitas harian.

---

# Phase 6 — Multi Document Management

Target: v0.6.0

Features:

- Multiple Projects
- Multiple Documents
- Workspace Management
- Document Dashboard

Success Criteria: Satu aplikasi dapat mengelola banyak dokumen sekaligus.

---

# Future Ideas

Belum menjadi prioritas.

- Cloud Sync
- Collaboration
- Branching History
- AI Change Summary
- AI Revision Suggestions
- Office Add-in Integration

---

# Definition of Version 1.0

Word History dianggap siap rilis ketika:

- Desktop UI tersedia
- Timeline tersedia
- Visual Diff tersedia
- Save dan Restore stabil
- Compare stabil
- Dapat digunakan pengguna non-teknis tanpa bantuan terminal

Target: Word History v1.0.0 = Produk siap digunakan mahasiswa dan penulis.
