import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import { listen } from "@tauri-apps/api/event";
import "./style.css";

const app = document.querySelector("#app");
const state = { files: [], advanced: false, busy: false, profile: "podcast", outputDir: "", force: false, progressUnlisten: null };

app.innerHTML = `
<div class="shell">
  <main class="main">
    <header class="topbar">
      <div class="studio-heading">
        <h1>Levelize Studio</h1>
        <p>Interface graphique non officielle pour Levelize</p>
        <small>Moteur audio créé par <a href="https://github.com/FreedomBen/levelize" target="_blank" rel="noopener noreferrer" class="author-link">FreedomBen</a></small>
      </div>
    </header>

<section class="workspace">
      <div class="section-head">
        <div>
          <span class="step">01</span>
          <div>
            <h3>Fichiers audio</h3>
            <p>Importez un ou plusieurs fichiers à traiter.</p>
          </div>
        </div>
        <button id="add-files" class="btn secondary">＋ Ajouter des fichiers</button>
      </div>

<div id="dropzone" class="dropzone">
        <div class="upload-icon">⇧</div>
        <b>Glissez-déposez vos fichiers ici</b>
        <span>ou utilisez le bouton d'importation · WAV, FLAC, MP3, M4A, M4B, AIFF, OGG</span>
      </div>

      <div id="file-list" class="file-list"></div>

<div class="section-head profile-head">
        <div>
          <span class="step">02</span>
          <div>
            <h3>Profil de traitement</h3>
            <p>Choisissez une destination sonore adaptée à votre contenu.</p>
          </div>
        </div>
        <div class="mode-switch">
          <button id="simple-mode" class="selected">Simple</button>
          <button id="advanced-mode">Avancé</button>
        </div>
      </div>

<div class="profiles">
        <button class="profile selected" data-profile="podcast">
          <span class="profile-icon">◖</span>
          <b>Podcast</b>
          <strong>-16 LUFS</strong>
          <small>Voix et conversations</small>
          <em>-1,5 dBTP</em>
        </button>
        <button class="profile" data-profile="broadcast">
          <span class="profile-icon">⌁</span>
          <b>Broadcast</b>
          <strong>-23 LUFS</strong>
          <small>Diffusion EBU R128</small>
          <em>-1 dBTP</em>
        </button>
        <button class="profile" data-profile="audiobook">
          <span class="profile-icon">▤</span>
          <b>Audiobook</b>
          <strong>-20 LUFS</strong>
          <small>Livres audio · ACX</small>
          <em>-3 dBTP</em>
        </button>
      </div>

<div id="advanced-panel" class="advanced-panel hidden">
        <div class="advanced-title">
          <div>
            <h3>Paramètres avancés</h3>
            <p>Les valeurs personnalisées remplacent celles du profil.</p>
          </div>
          <div class="advanced-options">
            <label class="check">
              <input id="force" type="checkbox">
              Remplacer les fichiers de sortie existants
            </label>
            <label class="check">
              <input id="create-logs" type="checkbox">
              Créer un journal TXT pour chaque conversion
            </label>
          </div>
        </div>

<div class="fields">
          <label>Mode de leveling
            <select id="leveling">
              <option value="gentle">Doux (gentle)</option>
              <option value="normal" selected>Normal</option>
              <option value="aggressive">Énergique (aggressive)</option>
            </select>
          </label>
          <label>Cible LUFS
            <input id="target" type="number" step="0.1" placeholder="Profil automatique">
          </label>
          <label>Plafond True Peak (dBTP)
            <input id="ceiling" type="number" step="0.1" placeholder="Profil automatique">
          </label>
          <label>Gain maximal (dB)
            <input id="boost" type="number" min="0" max="60" step="0.5" value="15">
          </label>
          <label>Atténuation maximale (dB)
            <input id="cut" type="number" min="0" max="60" step="0.5" value="15">
          </label>
        </div>
      </div>

<div class="section-head output-head">
        <div>
          <span class="step">03</span>
          <div>
            <h3>Dossier de destination</h3>
            <p>Les originaux restent inchangés.</p>
          </div>
        </div>
      </div>

<div class="output-row">
        <div class="folder-icon">▰</div>
        <div class="output-path">
          <b>Dossier de sortie</b>
          <span id="output-path">Chargement…</span>
        </div>
        <button id="choose-output" class="btn secondary">Parcourir</button>
      </div>

<div class="run-row">
        <div>
          <b id="queue-count">0 fichier prêt</b>
          <small>Traitement local sur votre machine</small>
        </div>
        <button id="run" class="btn primary" disabled>▶　Lancer le traitement</button>
      </div>

<div id="progress" class="progress-panel hidden">
        <div class="progress-top">
          <b id="progress-title">Préparation du traitement…</b>
          <span id="progress-count">0 / 0</span>
        </div>
        <div class="progress-track">
          <div id="progress-fill" class="progress-fill"></div>
          <div id="progress-activity" class="progress-activity"></div>
        </div>
        <small id="progress-detail">En attente</small>
      </div>

<div id="results" class="results hidden"></div>
    </section>

<footer>
      <span>LEVELIZE STUDIO · Interface non officielle</span>
      <span id="engine-status"><span class="dot"></span> Vérification du moteur…</span>
    </footer>
  </main>
</div>`;

const language = (navigator.language || "en").toLowerCase().startsWith("fr")
  ? "fr"
  : "en";

const translations = {
  "Interface graphique non officielle pour Levelize": "Unofficial graphical interface for Levelize",
  "Moteur audio créé par ": "Audio engine created by",
  "● Mode local": "● Local mode",
  "Fichiers audio": "Audio files",
  "Importez un ou plusieurs fichiers à traiter.": "Import one or more files to process.",
  "＋ Ajouter des fichiers": "＋ Add files",
  "Glissez-déposez vos fichiers ici": "Drag and drop your files here",
  "ou utilisez le bouton d'importation · WAV, FLAC, MP3, M4A, M4B, AIFF, OGG": "or use the import button · WAV, FLAC, MP3, M4A, M4B, AIFF, OGG",
  "Profil de traitement": "Processing profile",
  "Choisissez une destination sonore adaptée à votre contenu.": "Choose a sound target suited to your content.",
  "Simple": "Simple",
  "Avancé": "Advanced",
  "Voix et conversations": "Voices and conversations",
  "Diffusion EBU R128": "EBU R128 broadcasting",
  "Livres audio · ACX": "Audiobooks · ACX",
  "Paramètres avancés": "Advanced settings",
  "Les valeurs personnalisées remplacent celles du profil.": "Custom values override the profile settings.",
  "Remplacer les fichiers de sortie existants": "Overwrite existing output files",
  "Créer un journal TXT pour chaque conversion": "Create a TXT log for each conversion",
  "Mode de leveling": "Leveling mode",
  "Doux (gentle)": "Gentle",
  "Énergique (aggressive)": "Aggressive",
  "Profil automatique": "Automatic profile",
  "Gain maximal (dB)": "Maximum gain (dB)",
  "Atténuation maximale (dB)": "Maximum reduction (dB)",
  "Dossier de destination": "Destination folder",
  "Les originaux restent inchangés.": "Original files remain unchanged.",
  "Dossier de sortie": "Output folder",
  "Chargement…": "Loading…",
  "Parcourir": "Browse",
  "0 fichier prêt": "0 files ready",
  "Traitement local sur votre machine": "Local processing on your computer",
  "▶　Lancer le traitement": "▶　Start processing",
  "Préparation du traitement…": "Preparing processing…",
  "En attente": "Waiting",
  "LEVELIZE STUDIO · Interface non officielle": "LEVELIZE STUDIO · Unofficial interface",
  "Vérification du moteur…": "Checking engine…",
  "Retirer": "Remove"
};

function translateStaticUI() {
  if (language !== "en") return;

  const walker = document.createTreeWalker(app, NodeFilter.SHOW_TEXT);
  let node;

  while ((node = walker.nextNode())) {
    const original = node.nodeValue;
    const trimmed = original.trim();

    if (translations[trimmed]) {
      node.nodeValue = original.replace(trimmed, translations[trimmed]);
    }
  }

  app.querySelectorAll("[placeholder], [title]").forEach(element => {
    for (const attribute of ["placeholder", "title"]) {
      const value = element.getAttribute(attribute);
      if (value && translations[value]) {
        element.setAttribute(attribute, translations[value]);
      }
    }
  });
}

translateStaticUI();

const $ = (s) => document.querySelector(s);
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
state.progressUnlisten = await listen("batch-progress", ({ payload }) => {
  const percent = payload.total ? Math.round(payload.completed / payload.total * 100) : 0;
  $("#progress-fill").style.width = `${percent}%`;
  $("#progress-count").textContent = `${payload.completed} / ${payload.total}`;

  const status = language === "en"
    ? (payload.status === "En cours" ? "In progress" : payload.status)
    : payload.status;

  $("#progress-title").textContent = language === "en"
    ? `File ${payload.current}/${payload.total} · ${status}`
    : `Fichier ${payload.current}/${payload.total} · ${status}`;

  $("#progress-detail").textContent = payload.file;
});
function renderFiles() {
   $("#file-list").innerHTML = state.files.map((f,i)=>`<div class="file-row"><div class="file-type">♫</div><div class="file-meta"><b>${escapeHtml(f.split("/").pop())}</b><small>${escapeHtml(f)}</small></div><button class="remove" data-index="${i}" title="${language === "en" ? "Remove" : "Retirer"}">×</button></div>`).join("");

  const count = state.files.length;

  $("#queue-count").textContent = language === "en"
    ? `${count} file${count === 1 ? "" : "s"} ready`
    : `${count} fichier${count > 1 ? "s" : ""} prêt${count > 1 ? "s" : ""}`;

  $("#run").disabled = !state.files.length || state.busy;

  document.querySelectorAll(".remove").forEach(b=>b.addEventListener("click",()=>{
    state.files.splice(Number(b.dataset.index),1);
    renderFiles();
  }));
}
function addFiles(paths) {
  const valid = paths.filter(p => /\.(wav|flac|mp3|m4a|m4b|aiff|aif|ogg|aac)$/i.test(p));
  state.files = [...new Set([...state.files,...valid])];
  renderFiles();
}
async function pickFiles() {
  const selected = await open({
    multiple: true,
    title: language === "en" ? "Select audio files" : "Choisir des fichiers audio",
    filters: [{
      name: language === "en" ? "Audio files" : "Fichiers audio",
      extensions: ["wav", "flac", "mp3", "m4a", "m4b", "aiff", "aif", "ogg", "aac"]
    }]
  });

  if (selected) addFiles(Array.isArray(selected) ? selected : [selected]);
}
$("#add-files").addEventListener("click",pickFiles);
$("#dropzone").addEventListener("click",pickFiles);
$("#dropzone").addEventListener("dragover",e=>{e.preventDefault();$("#dropzone").classList.add("dragover");});
$("#dropzone").addEventListener("dragleave",()=>$("#dropzone").classList.remove("dragover"));
$("#dropzone").addEventListener("drop",e=>{e.preventDefault();$("#dropzone").classList.remove("dragover");addFiles([...e.dataTransfer.files].map(f=>f.path).filter(Boolean));});
try {
  await getCurrentWebview().onDragDropEvent(event=>{
    if(event.payload.type==="over") $("#dropzone").classList.add("dragover");
    if(event.payload.type==="leave") $("#dropzone").classList.remove("dragover");
    if(event.payload.type==="drop") { $("#dropzone").classList.remove("dragover"); addFiles(event.payload.paths); }
  });
} catch(e) { console.warn("Événements de glisser-déposer natifs indisponibles",e); }

document.querySelectorAll(".profile").forEach(b=>b.addEventListener("click",()=>{
  state.profile=b.dataset.profile;
  document.querySelectorAll(".profile").forEach(x=>x.classList.toggle("selected",x===b));
}));
$("#simple-mode").addEventListener("click",()=>setAdvanced(false));
$("#advanced-mode").addEventListener("click",()=>setAdvanced(true));
function setAdvanced(v){state.advanced=v;$("#advanced-panel").classList.toggle("hidden",!v);$("#simple-mode").classList.toggle("selected",!v);$("#advanced-mode").classList.toggle("selected",v);}
$("#force").addEventListener("change",e=>state.force=e.target.checked);
$("#choose-output").addEventListener("click",async()=>{
  const path=await open({directory:true,multiple:false,title:"Choisir le dossier de sortie"});
  if(path){
    state.outputDir=path;
    $("#output-path").textContent=path;
    try {
      localStorage.setItem("levelize-studio-output-dir", path);
    } catch(e) {
      console.warn("Impossible de mémoriser le dossier de sortie", e);
    }
  }
});
$("#run").addEventListener("click",async()=>{
  if(state.busy||!state.files.length)return;
  state.busy = true;
renderFiles();
$("#run").textContent = language === "en"
  ? "Processing…"
  : "Traitement en cours…";
  $("#results").classList.add("hidden");$("#progress").classList.remove("hidden");
  $("#progress-fill").style.width="0%";$("#progress-count").textContent=`0 / ${state.files.length}`;
  $("#progress-title").textContent="Préparation du traitement…";$("#progress-detail").textContent="Initialisation de Levelize";
  $("#progress-activity").classList.add("active");
  const target=$("#target").value.trim(), ceiling=$("#ceiling").value.trim();
  try{
    const result=await invoke("process_batch",{request:{
      files:state.files,outputDir:state.outputDir,profile:state.profile,
      leveling:$("#leveling").value,maxBoost:Number($("#boost").value),maxCut:Number($("#cut").value),
      target:target===""?null:Number(target),ceiling:ceiling===""?null:Number(ceiling),force:state.force,
      createLogs:$("#create-logs").checked
    }});
    $("#progress-fill").style.width="100%";$("#progress-count").textContent=`${result.results.length} / ${result.results.length}`;
    $("#progress-title").textContent = language === "en"
  ? "Processing completed"
  : "Traitement terminé";$("#progress-activity").classList.remove("active");
    $("#progress-detail").textContent = language === "en"
  ? `${result.successCount} successful · ${result.errorCount} error(s)`
  : `${result.successCount} réussite(s) · ${result.errorCount} erreur(s)`;
    const successLabel = language === "en" ? "successful" : "réussi(s)";
    const errorLabel = language === "en" ? "error(s)" : "erreur(s)";
    const outputLabel = language === "en" ? "Output: " : "Sortie : ";
    const logLabel = language === "en" ? "Log: " : "Journal : ";

    $("#results").innerHTML =
      `<div class="result-head"><div><h3>${language === "en" ? "Processing results" : "Résultat du traitement"}</h3><p>${result.successCount} ${successLabel} · ${result.errorCount} ${errorLabel}</p></div><span class="result-count">${result.successCount}/${result.results.length}</span></div>` +
      result.results.map(r =>
        `<div class="result-row"><span class="result-status ${r.success ? "ok" : "bad"}">${r.success ? "✓" : "!"}</span><div><b>${escapeHtml(r.input.split("/").pop())}</b><small>${escapeHtml(r.message)}</small>${r.output ? `<small class="outpath">${outputLabel}${escapeHtml(r.output)}</small>` : ""}${r.logPath ? `<small class="logpath">${logLabel}${escapeHtml(r.logPath)}</small>` : ""}</div></div>`
      ).join("");
    $("#results").classList.remove("hidden");
}catch(e){
  $("#progress-activity").classList.remove("active");

  $("#progress-title").textContent = language === "en"
    ? "Processing failed"
    : "Le traitement a rencontré une erreur";

  $("#progress-detail").textContent = String(e);
  $("#results").innerHTML = `<div class="error">${escapeHtml(e)}</div>`;
  $("#results").classList.remove("hidden");
}
finally {
  state.busy = false;
  renderFiles();
  $("#run").textContent = language === "en"
    ? "▶　Start processing"
    : "▶　Lancer le traitement";
}
});
try {
  const savedOutputDir = localStorage.getItem("levelize-studio-output-dir");

  if (savedOutputDir) {
    state.outputDir = savedOutputDir;
  } else {
    state.outputDir = await invoke("default_output_dir");
  }

  $("#output-path").textContent = state.outputDir;

  await invoke("check_levelize");
  $("#engine-status").textContent = language === "en"
    ? "Levelize engine detected"
    : "Moteur Levelize détecté";
} catch(e) {
  $("#engine-status").textContent = language === "en"
    ? "Levelize engine not detected"
    : "Moteur non détecté";
  $("#engine-status").title = String(e);
}

renderFiles();
