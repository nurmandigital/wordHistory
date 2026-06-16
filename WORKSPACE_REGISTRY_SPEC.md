# Workspace Registry Specification

This document defines the architecture and design of the Workspace Registry for Word History.

---

## 1. Workspace Registry Specification

The Workspace Registry acts as a local database containing a list of document paths monitored by the Word History application. It is stored as a JSON file in the application's user data directory (e.g., `AppData/Roaming/WordHistory/workspace.json` on Windows).

Key attributes of the registry:

- **Registry Location**: Defaults to `AppData/Roaming/WordHistory/workspace.json`. For local development or CLI usage, it can also fall back to the project root directory or be configured via environment variables.
- **Documents Tracking**: Documents are tracked by their absolute paths. The system does not move the user's files; the original `.docx` file remains in its user-defined folder, alongside its hidden `.wordhistory/` repository containing snapshots.
- **Dynamic Status Checking**: Document status is resolved dynamically upon reading/listing workspace documents.

---

## 2. State Machine Diagram (Text Format)

```
                       +------------------+
                       |   Not Tracked    | (File exists, but not in workspace.json)
                       +--------+---------+
                                |
                                | Action: ADD_TO_WORKSPACE
                                v
                       +------------------+
                       |     Tracked      | (Registered, initial status resolved)
                       +--------+---------+
                                |
                                | Resolve Status
                                v
                 +--------------+--------------+
                 |                             |
                 v                             v
       +------------------+          +------------------+
  +--->|    Up to Date    |<-------->| Changes Detected |
  |    +--------+---------+          +--------+---------+
  |             |                             |
  |             | File moved/deleted          | File moved/deleted
  |             v                             v
  |    +------------------+          +------------------+
  |    |     Missing      |          |     Missing      |
  |    +--------+---------+          +--------+---------+
  |             |                             |
  |             | Action: RELINK              | Action: RELINK
  +-------------+-----------------------------+
```

### State Transitions:

1. **Not Tracked -> Tracked**: User drags/adds a `.docx` file. It gets written to `workspace.json`.
2. **Tracked -> Up to Date**: The current file's SHA-256 hash matches the hash recorded in the latest snapshot version within the `.wordhistory/metadata.json` folder.
3. **Tracked -> Changes Detected**: The current file's SHA-256 hash does not match the latest snapshot's hash, indicating modifications have been made.
4. **Tracked/Up to Date/Changes Detected -> Missing**: The file path in `workspace.json` no longer exists on disk (due to rename, deletion, or move outside the application).
5. **Missing -> Up to Date / Changes Detected**: User performs a `RELINK` action, pointing the workspace entry to the new location of the `.docx` file.

---

## 3. Proposed JSON Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "WorkspaceConfig",
  "type": "object",
  "properties": {
    "documents": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "description": "Unique UUID for the document in the workspace registry."
          },
          "path": {
            "type": "string",
            "description": "Absolute path to the Word (.docx) document."
          },
          "name": {
            "type": "string",
            "description": "Cached base name of the document."
          },
          "addedAt": {
            "type": "string",
            "format": "date-time",
            "description": "Timestamp when the document was added to the workspace."
          }
        },
        "required": ["id", "path", "name", "addedAt"]
      }
    }
  },
  "required": ["documents"]
}
```

### Need for Document UUID

Yes, a **Document UUID** is necessary because:

- **Stable References**: Using paths as identifiers fails when paths change (e.g. file is renamed or moved).
- **Relinking Logic**: When a file is moved, the backend needs a stable ID to update the new path without losing the document's link, history configuration, and metadata registry.
- **Frontend Keys**: React relies on unique stable keys to manage lists and render elements smoothly without full component remounts.

---

## 4. Service Responsibilities

The `WorkspaceService` handles the following operations:

1. **List Documents**: Reads `workspace.json`, checks the existence of each file, resolves the dynamic status, and returns the compiled list of documents with metadata.
2. **Add Document**: Adds a file path, checks for duplicates, creates a UUID, and persists changes.
3. **Remove Document**: Removes the document entry from the registry (leaving the actual file and its history folder `.wordhistory` untouched).
4. **Relink Document**: Links an existing UUID to a new file path (used to fix missing status or handle file moves).
5. **Resolve Document Status**: Computes the dynamic lifecycle state (`up_to_date`, `changes_detected`, `missing`) by checking disk existence and hashing the document contents against the latest snapshot.

---

## 5. Edge Case Analysis

| Edge Case           | Description                                                          | Mitigation Strategy                                                                                                                                                    |
| ------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **File Rename**     | User renames `skripsi.docx` to `skripsi-final.docx` outside the app. | The path is broken. The document status transitions to `missing`. The app displays a "Broken Path" warning with a "Relink" option to reconnect it to the renamed file. |
| **File Move**       | User moves `skripsi.docx` to another folder on the machine.          | Handled identically to rename: status becomes `missing`. The user can click "Relink" and pick the file in its new location.                                            |
| **File Delete**     | User permanently deletes the document from the disk.                 | Status is resolved as `missing`. The user can safely "Remove" it from the workspace registry, or re-create/restore the file to the path to make it tracked again.      |
| **Duplicate Paths** | User tries to add a file that is already registered.                 | The service validates the absolute path before adding, preventing duplicate workspace registry entries.                                                                |
| **Folder Move**     | The entire parent directory is moved, breaking multiple paths.       | Registry tracks each separately. The app warns user and allows independent relinking.                                                                                  |
| **JSON Corruption** | The `workspace.json` file gets corrupted or deleted.                 | The service detects invalid JSON, logs the error, backs up the corrupted file, and initializes a clean, empty workspace registry structure.                            |
