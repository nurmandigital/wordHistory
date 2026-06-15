# Word History Backlog

## Milestone v0.1.1 - Engine Stabilization

Status: In Progress (STAB-007 and STAB-008 remaining)

Goal: Memastikan Word History Engine stabil sebelum masuk ke Tauri Desktop.

### Tasks Summary

- [x] STAB-001: Metadata Validation
- [x] STAB-002: Corrupted Metadata Handling with Auto-recovery backup
- [x] STAB-003: Graceful check for missing version files in versions/
- [x] STAB-004: Current version tracking in metadata.json on restore
- [x] STAB-005: User-friendly CLI error messages instead of raw stack traces
- [x] STAB-006: CLI Command argument validation
- [ ] STAB-007: Automated testing (save, restore, compare)
- [ ] STAB-008: Code cleanup and unused files removal

---

## Milestone v0.2.0 - History Timeline

Status: Completed

Goal: Menyediakan tampilan riwayat versi (timeline) yang lengkap dan informatif bagi pengguna.

### Tasks Summary

- [x] TIMELINE-001: History CLI command (`npm run history`)
- [x] TIMELINE-002: Indikator [CURRENT] untuk versi aktif dan [LATEST] untuk versi terbaru
- [x] TIMELINE-003: Menampilkan rincian versi (timestamp, catatan snapshot, hash, dan diffSummary)
- [x] TIMELINE-004: Pengurutan entri timeline dari yang terbaru ke terlama
- [x] TIMELINE-005: Dukungan catatan kustom (note/message) pada penyimpanan versi baru

---

## Detailed Tasks

### STAB-001: Metadata Validation

- **Status**: Completed
- **Description**: Validasi struktur `metadata.json` sebelum digunakan.
- **Cases**: File kosong, JSON rusak, properti `versions` atau `document` tidak ada.
- **Expected**: Menampilkan error yang jelas tanpa crash.

### STAB-002: Corrupted Metadata Handling

- **Status**: Completed
- **Description**: Tangani metadata yang tidak valid dan buat backup otomatis.
- **Expected**: Menampilkan error "File metadata rusak" dan menyarankan recovery manual atau otomatis.

### STAB-003: Missing Version File

- **Status**: Completed
- **Description**: Cek keberadaan file di `.wordhistory/versions/` sebelum melakukan restore atau compare.
- **Expected**: Tampilkan error user-friendly jika file fisik versi hilang.
- **Implementation**: `src/utils/version-validator.ts` — `validateVersionFile()` checks file existence, readability, and DOCX integrity via mammoth. Called in `restoreVersion()` (hard fail before backup/overwrite) and `compareVersions()` (hard fail for both version paths).

### STAB-004: Current Version Tracking

- **Status**: Completed
- **Description**: Mengetahui versi mana yang sedang aktif setelah proses restore.
- **Expected**: Menyimpan objek `currentVersion` dengan `versionId` dan `restoredAt` di metadata.

### STAB-005: Friendly Error Messages

- **Status**: Completed
- **Description**: Semua command menampilkan pesan yang mudah dipahami user, bukan raw stack trace.
- **Implementation**: All 6 commands (`save`, `restore`, `history`, `compare-versions`, `read`, `explore`) use consistent `❌ Error: <message>` format with `process.exit(1)`. `MetadataValidationError` handled with structured output including location, backup path, and recovery hint.

### STAB-006: Command Validation

- **Status**: Completed
- **Description**: Validasi kelengkapan argument command sebelum diproses (misal: memunculkan petunjuk penggunaan).
- **Implementation**: All 6 commands have: `--help` flag support, extra argument rejection (display usage + exit(1)), `trim()` on all string arguments, `fs.existsSync()` file existence check for `read` and `explore` commands.

### STAB-007: Automated Testing

- **Status**: Open
- **Description**: Menambahkan unit test otomatis untuk `saveVersion`, `restoreVersion`, dan `compareVersions`.

### STAB-008: Code Cleanup

- **Status**: Open
- **Description**: Audit file prototype dan helper yang tidak digunakan di codebase.

---

### TIMELINE-001: History CLI Command

- **Status**: Completed
- **Description**: Menyediakan command `history` untuk menampilkan seluruh riwayat versi dokumen.
- **Expected**: Command `npm run history` berjalan dan menampilkan versi.

### TIMELINE-002: Active and Latest Version Indicators

- **Status**: Completed
- **Description**: Memberi tanda visual `[CURRENT]` pada versi aktif dan `[LATEST]` pada versi terbaru di timeline.

### TIMELINE-003: Version Details & Diff Summary

- **Status**: Completed
- **Description**: Menampilkan data detail versi termasuk timestamp, hash, pesan (note), dan ringkasan perbedaan paragraf (diff summary: added, modified, removed).

### TIMELINE-004: Descending Sort Order

- **Status**: Completed
- **Description**: Mengurutkan timeline entri dari yang paling baru disimpan ke yang paling lama.

### TIMELINE-005: Custom Snapshot Messages

- **Status**: Completed
- **Description**: Mendukung input catatan kustom pada saat melakukan save version (misal: `npm run save -- "Edit bab 1"`).

---

## Exit Criteria

Milestone dianggap selesai jika:

- Save, restore, dan compare stabil.
- Validasi metadata berjalan dengan backup otomatis.
- Error handling ramah pengguna.
- Tampilan timeline informatif dan terurut.
- Tidak ada bug kritis terbuka.
