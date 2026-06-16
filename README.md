# Word History

A local Windows desktop application that provides Git-like version history for DOCX documents while remaining simple for non-technical users.

## How It Works

Word History tracks documents locally. Each tracked document has a `.wordhistory` folder created side-by-side with the original file. This folder houses its saved snapshots (compressed as `.docx` files) and version logs.

The application registry is stored globally:

- **Windows**: `%APPDATA%\WordHistory\workspace.json`
- **macOS**: `~/Library/Application Support/WordHistory/workspace.json`
- **Linux**: `~/.config/WordHistory/workspace.json`

---

## Command Line Interface (CLI)

You can run these scripts from the project root:

```bash
# Save current version of a document
npm run save

# View version history logs
npm run history

# Restore a previous version
npm run restore

# Compare two versions (paragraph-level & word-level diffs)
npm run compare-versions

# Print raw DOCX content (development tool)
npm run read

# Print XML structure of DOCX (development tool)
npm run explore
```

---

## Desktop Application

The application UI is built using **React + Vite + Tailwind CSS** and bundled as a desktop application using **Tauri v2**.

### Development

To run the desktop app in development mode, navigate to the `apps/desktop` folder:

```bash
cd apps/desktop

# Option A: Run standalone web preview (runs mock frontend on localhost:5173)
npm run dev

# Option B: Run Tauri desktop application (opens native OS window with backend bridge)
npm run tauri dev
```

### Production Build

To build the desktop application installer and executable:

```bash
cd apps/desktop
npm run tauri build
```

---

## Running Tests

We use **Vitest** for testing the core engine services. Run the following commands from the root directory:

```bash
# Run tests once
npm run test

# Run tests in watch mode
npm run test:watch

# Generate code coverage report
npm run test:coverage
```

## Requirements

- **Node.js** (v18+)
- **Rust** & **Tauri build tools** (required only for building/running Option B desktop native app)
- **Windows** (target platform)
