use serde::{Deserialize, Serialize};
use std::{
    path::{Path, PathBuf},
    process::Command,
    time::Instant,
};
use tauri::{AppHandle, Emitter};

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct BatchRequest {
    files: Vec<String>,
    output_dir: String,
    profile: String,
    leveling: String,
    max_boost: f32,
    max_cut: f32,
    target: Option<f32>,
    ceiling: Option<f32>,
    force: bool,
    create_logs: bool,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct FileResult {
    input: String,
    output: Option<String>,
    log_path: Option<String>,
    success: bool,
    message: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct BatchResult {
    results: Vec<FileResult>,
    success_count: usize,
    error_count: usize,
}

#[derive(Clone, Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct BatchProgress {
    current: usize,
    total: usize,
    completed: usize,
    file: String,
    status: String,
}

fn safe_output_name(input: &Path) -> String {
    let stem = input.file_stem().and_then(|s| s.to_str()).unwrap_or("audio");
    let ext = input.extension().and_then(|s| s.to_str()).unwrap_or("wav");
    format!("{stem}.leveled.{ext}")
}

fn write_log(path: &Path, input: &Path, output: &Path, profile: &str, leveling: &str,
             max_boost: f32, max_cut: f32, target: Option<f32>, ceiling: Option<f32>,
             success: bool, duration_ms: u128, exit_code: Option<i32>, stdout: &str, stderr: &str,
             launch_error: Option<&str>) -> Result<(), String> {
    let mut text = String::new();
    text.push_str("LEVELIZE STUDIO — JOURNAL DE CONVERSION\n");
    text.push_str("========================================\n\n");
    text.push_str(&format!("Date : {}\n", chrono_like_timestamp()));
    text.push_str(&format!("Source : {}\n", input.display()));
    text.push_str(&format!("Destination : {}\n", output.display()));
    text.push_str(&format!("Profil : {profile}\nMode de leveling : {leveling}\n"));
    text.push_str(&format!("Gain maximal : {max_boost} dB\nAtténuation maximale : {max_cut} dB\n"));
    text.push_str(&format!("Cible LUFS personnalisée : {}\n", target.map(|v| format!("{v} LUFS")).unwrap_or_else(|| "valeur du profil".into())));
    text.push_str(&format!("Plafond True Peak personnalisé : {}\n", ceiling.map(|v| format!("{v} dBTP")).unwrap_or_else(|| "valeur du profil".into())));
    text.push_str(&format!("Durée : {:.2} secondes\n", duration_ms as f64 / 1000.0));
    text.push_str(&format!("Code de sortie : {}\n", exit_code.map(|v| v.to_string()).unwrap_or_else(|| "indisponible".into())));
    text.push_str(&format!("Résultat : {}\n", if success { "SUCCÈS" } else { "ÉCHEC" }));
    if let Some(error) = launch_error { text.push_str(&format!("\nErreur de lancement :\n{error}\n")); }
    if !stdout.trim().is_empty() { text.push_str(&format!("\nSORTIE STANDARD\n----------------\n{}\n", stdout.trim())); }
    if !stderr.trim().is_empty() { text.push_str(&format!("\nMESSAGES / ERREURS\n------------------\n{}\n", stderr.trim())); }
    std::fs::write(path, text).map_err(|e| format!("Impossible d'écrire le journal {} : {e}", path.display()))
}

// Timestamp local au format lisible, sans ajouter de dépendance au projet.
fn chrono_like_timestamp() -> String {
    let output = Command::new("date").arg("+%Y-%m-%d %H:%M:%S %z").output();
    output.ok().filter(|o| o.status.success())
        .map(|o| String::from_utf8_lossy(&o.stdout).trim().to_string())
        .unwrap_or_else(|| "date indisponible".into())
}

#[tauri::command]
fn check_levelize() -> Result<String, String> {
    let output = Command::new("levelize").arg("--help").output()
        .map_err(|e| format!("Impossible de lancer levelize : {e}. Vérifiez qu'il est installé et présent dans PATH."))?;
    if output.status.success() || !output.stdout.is_empty() || !output.stderr.is_empty() {
        Ok("Levelize est accessible.".to_string())
    } else {
        Err("Le binaire levelize n'a pas répondu correctement.".to_string())
    }
}

fn process_batch_blocking(app: AppHandle, request: BatchRequest) -> Result<BatchResult, String> {
    if request.files.is_empty() { return Err("Ajoutez au moins un fichier audio.".into()); }
    let out_dir = PathBuf::from(&request.output_dir);
    std::fs::create_dir_all(&out_dir).map_err(|e| format!("Impossible de créer le dossier de sortie : {e}"))?;
    let total = request.files.len();
    let mut results = Vec::new();

    for (index, file) in request.files.iter().enumerate() {
        let input = PathBuf::from(file);
        let display_name = input.file_name().and_then(|s| s.to_str()).unwrap_or(file).to_string();
        let _ = app.emit("batch-progress", BatchProgress { current: index + 1, total, completed: index, file: display_name.clone(), status: "En cours".into() });

        if !input.is_file() {
            results.push(FileResult { input: file.clone(), output: None, log_path: None, success: false, message: "Fichier introuvable ou inaccessible.".into() });
            let _ = app.emit("batch-progress", BatchProgress { current: index + 1, total, completed: index + 1, file: display_name, status: "Échec".into() });
            continue;
        }

        let output_path = out_dir.join(safe_output_name(&input));
        if output_path.exists() && !request.force {
            results.push(FileResult { input: input.display().to_string(), output: Some(output_path.display().to_string()), log_path: None, success: false, message: "Le fichier de sortie existe déjà (activez le remplacement dans les options avancées).".into() });
            let _ = app.emit("batch-progress", BatchProgress { current: index + 1, total, completed: index + 1, file: display_name, status: "Ignoré".into() });
            continue;
        }

        let log_path = output_path.with_extension("log");
        let started = Instant::now();
        let mut cmd = Command::new("levelize");
        cmd.arg("--profile").arg(&request.profile)
            .arg("--leveling").arg(&request.leveling)
            .arg("--max-boost").arg(request.max_boost.to_string())
            .arg("--max-cut").arg(request.max_cut.to_string());
        if let Some(target) = request.target { cmd.arg("--target").arg(target.to_string()); }
        if let Some(ceiling) = request.ceiling { cmd.arg("--ceiling").arg(ceiling.to_string()); }
        if request.force { cmd.arg("--force"); }
        cmd.arg(&input).arg("-o").arg(&output_path);

        let (success, message, stdout, stderr, exit_code, launch_error) = match cmd.output() {
            Ok(output) => {
                let stdout = String::from_utf8_lossy(&output.stdout).trim().to_string();
                let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();
                let success = output.status.success();
                let message = if success {
                    if !stdout.is_empty() { stdout.clone() } else if !stderr.is_empty() { stderr.clone() } else { "Traitement terminé.".into() }
                } else if !stderr.is_empty() { stderr.clone() } else if !stdout.is_empty() { stdout.clone() } else { format!("Levelize s'est terminé avec le code {:?}.", output.status.code()) };
                (success, message, stdout, stderr, output.status.code(), None)
            }
            Err(e) => {
                let error = format!("Erreur de lancement de Levelize : {e}");
                (false, error.clone(), String::new(), String::new(), None, Some(error))
            }
        };
        let duration_ms = started.elapsed().as_millis();
        let mut log_warning = None;
        let written_log = if request.create_logs {
            match write_log(&log_path, &input, &output_path, &request.profile, &request.leveling,
                request.max_boost, request.max_cut, request.target, request.ceiling,
                success, duration_ms, exit_code, &stdout, &stderr, launch_error.as_deref()) {
                Ok(()) => Some(log_path.display().to_string()),
                Err(e) => { log_warning = Some(e); None }
            }
        } else { None };
        let final_message = if let Some(warning) = log_warning {
            format!("{message}\nAttention : le journal n'a pas pu être créé : {warning}")
        } else { message };
        results.push(FileResult { input: input.display().to_string(), output: if success { Some(output_path.display().to_string()) } else { None }, log_path: written_log, success, message: final_message });
        let _ = app.emit("batch-progress", BatchProgress { current: index + 1, total, completed: index + 1, file: display_name, status: if success { "Terminé".into() } else { "Échec".into() } });
    }

    let success_count = results.iter().filter(|r| r.success).count();
    let error_count = results.len() - success_count;
    Ok(BatchResult { results, success_count, error_count })
}

#[tauri::command]
async fn process_batch(app: AppHandle, request: BatchRequest) -> Result<BatchResult, String> {
    tauri::async_runtime::spawn_blocking(move || {
        process_batch_blocking(app, request)
    })
    .await
    .map_err(|e| format!("Erreur du traitement en arrière-plan : {e}"))?
}

#[tauri::command]
fn default_output_dir() -> String {
    std::env::var_os("HOME").map(PathBuf::from).unwrap_or_else(|| PathBuf::from("."))
        .join("Levelize").to_string_lossy().to_string()
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![check_levelize, process_batch, default_output_dir])
        .run(tauri::generate_context!())
        .expect("erreur lors du lancement de Levelize Studio");
}
