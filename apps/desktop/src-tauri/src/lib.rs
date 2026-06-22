use std::process::Command;

fn run_cli_bridge(args: Vec<&str>) -> Result<String, String> {
    let project_dir = "d:\\01_Coding\\www\\wordHistory";
    let bridge_script = format!("{}\\src\\commands\\workspace-bridge.ts", project_dir);

    #[cfg(target_os = "windows")]
    let mut cmd = Command::new("cmd");
    #[cfg(target_os = "windows")]
    {
        cmd.args(["/C", "npx", "tsx", &bridge_script]);
        use std::os::windows::process::CommandExt;
        cmd.creation_flags(0x08000000); // CREATE_NO_WINDOW
    }

    #[cfg(not(target_os = "windows"))]
    let mut cmd = Command::new("npx");
    #[cfg(not(target_os = "windows"))]
    {
        cmd.args(["tsx", &bridge_script]);
    }

    for arg in &args {
        cmd.arg(arg);
    }

    let output = cmd.current_dir(project_dir).output();

    match output {
        Ok(out) => {
            let stdout = String::from_utf8_lossy(&out.stdout).to_string();
            let stderr = String::from_utf8_lossy(&out.stderr).to_string();

            if out.status.success() {
                Ok(stdout.trim().to_string())
            } else {
                Err(format!("CLI Error: {}\n{}", stdout, stderr))
            }
        }
        Err(e) => Err(format!("Failed to execute process: {}", e)),
    }
}

#[tauri::command]
fn get_workspace_documents() -> Result<serde_json::Value, String> {
    let output = run_cli_bridge(vec!["list"])?;
    serde_json::from_str(&output).map_err(|e| format!("Failed to parse JSON: {}", e))
}

#[tauri::command]
fn add_workspace_document(path: String) -> Result<serde_json::Value, String> {
    let output = run_cli_bridge(vec!["add", &path])?;
    serde_json::from_str(&output).map_err(|e| format!("Failed to parse JSON: {}", e))
}

#[tauri::command]
fn remove_workspace_document(id: String) -> Result<serde_json::Value, String> {
    let output = run_cli_bridge(vec!["remove", &id])?;
    serde_json::from_str(&output).map_err(|e| format!("Failed to parse JSON: {}", e))
}

#[tauri::command]
fn relink_workspace_document(id: String, new_path: String) -> Result<serde_json::Value, String> {
    let output = run_cli_bridge(vec!["relink", &id, &new_path])?;
    serde_json::from_str(&output).map_err(|e| format!("Failed to parse JSON: {}", e))
}

#[tauri::command]
fn get_document_history(id: String) -> Result<serde_json::Value, String> {
    let output = run_cli_bridge(vec!["history", &id])?;
    serde_json::from_str(&output).map_err(|e| format!("Failed to parse JSON: {}", e))
}

#[tauri::command]
fn save_document_version(path: String, note: String) -> Result<serde_json::Value, String> {
    let output = run_cli_bridge(vec!["save", &path, &note])?;
    serde_json::from_str(&output).map_err(|e| format!("Failed to parse JSON: {}", e))
}

#[tauri::command]
fn restore_document_version(path: String, version_id: String) -> Result<serde_json::Value, String> {
    let output = run_cli_bridge(vec!["restore", &path, &version_id])?;
    serde_json::from_str(&output).map_err(|e| format!("Failed to parse JSON: {}", e))
}

#[tauri::command]
fn select_document_file() -> Result<Option<String>, String> {
    let file = rfd::FileDialog::new()
        .add_filter("Word Document", &["docx"])
        .pick_file();

    match file {
        Some(path_buf) => {
            let path_str = path_buf.to_string_lossy().into_owned();
            Ok(Some(path_str))
        }
        None => Ok(None),
    }
}

#[tauri::command]
fn open_document(path: String) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        let status = Command::new("cmd")
            .args(["/C", "start", "", &path])
            .status()
            .map_err(|e| format!("Failed to open document: {}", e))?;
        if status.success() {
            Ok(())
        } else {
            Err("Failed to open document".to_string())
        }
    }
    #[cfg(target_os = "macos")]
    {
        let status = Command::new("open")
            .arg(&path)
            .status()
            .map_err(|e| format!("Failed to open document: {}", e))?;
        if status.success() {
            Ok(())
        } else {
            Err("Failed to open document".to_string())
        }
    }
    #[cfg(not(any(target_os = "windows", target_os = "macos")))]
    {
        let status = Command::new("xdg-open")
            .arg(&path)
            .status()
            .map_err(|e| format!("Failed to open document: {}", e))?;
        if status.success() {
            Ok(())
        } else {
            Err("Failed to open document".to_string())
        }
    }
}

#[tauri::command]
fn compare_document_versions(path: String, version_id1: String, version_id2: String) -> Result<serde_json::Value, String> {
    let output = run_cli_bridge(vec!["compare", &path, &version_id1, &version_id2])?;
    serde_json::from_str(&output).map_err(|e| format!("Failed to parse JSON: {}", e))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            get_workspace_documents,
            add_workspace_document,
            remove_workspace_document,
            relink_workspace_document,
            get_document_history,
            save_document_version,
            restore_document_version,
            select_document_file,
            open_document,
            compare_document_versions
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
