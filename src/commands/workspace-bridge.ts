import {
  getDocumentsWithStatus,
  addDocument,
  removeDocument,
  relinkDocument,
  getDocumentHistory,
} from "../services/workspace.service.js";
import { saveVersion, restoreVersion } from "../services/version.service.js";
import { compareVersions } from "../services/compare.service.js";

async function main() {
  const args = process.argv.slice(2);
  const action = args[0];

  try {
    switch (action) {
      case "list": {
        const docs = await getDocumentsWithStatus();
        console.log(JSON.stringify(docs));
        break;
      }
      case "add": {
        const docPath = args[1];
        if (!docPath) throw new Error("Path dokumen harus disediakan");
        const doc = await addDocument(docPath);
        console.log(JSON.stringify(doc));
        break;
      }
      case "remove": {
        const id = args[1];
        if (!id) throw new Error("ID dokumen harus disediakan");
        await removeDocument(id);
        console.log(JSON.stringify({ success: true }));
        break;
      }
      case "relink": {
        const id = args[1];
        const newPath = args[2];
        if (!id || !newPath) {
          throw new Error("ID dan path baru harus disediakan");
        }
        const doc = await relinkDocument(id, newPath);
        console.log(JSON.stringify(doc));
        break;
      }
      case "history": {
        const id = args[1];
        if (!id) throw new Error("ID dokumen harus disediakan");
        const history = await getDocumentHistory(id);
        console.log(JSON.stringify(history));
        break;
      }
      case "save": {
        const docPath = args[1];
        const note = args[2];
        if (!docPath) throw new Error("Path dokumen harus disediakan");
        const versionId = await saveVersion(docPath, note);
        console.log(JSON.stringify({ success: true, versionId }));
        break;
      }
      case "restore": {
        const docPath = args[1];
        const versionId = args[2];
        if (!docPath || !versionId) {
          throw new Error("Path dokumen dan ID versi harus disediakan");
        }
        await restoreVersion(docPath, versionId);
        console.log(JSON.stringify({ success: true }));
        break;
      }
      case "compare": {
        const docPath = args[1];
        const versionId1 = args[2];
        const versionId2 = args[3];
        if (!docPath || !versionId1 || !versionId2) {
          throw new Error(
            "Path dokumen, versionId1, dan versionId2 harus disediakan",
          );
        }
        const result = await compareVersions(docPath, versionId1, versionId2);
        console.log(JSON.stringify(result));
        break;
      }
      default:
        throw new Error(`Aksi tidak dikenal: ${action}`);
    }
  } catch (error: any) {
    console.error(JSON.stringify({ error: error.message }));
    process.exit(1);
  }
}

main();
