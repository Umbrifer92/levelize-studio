# Levelize Studio — Linux Mint 22.3

GUI non officielle pour le moteur audio `levelize`, construite avec Tauri 2, Rust et Vite.

## 1. Prérequis système

Linux Mint 22.3 est basé sur Ubuntu 24.04 LTS. Dans un terminal :

```bash
sudo apt update
sudo apt install -y \
  build-essential curl wget file pkg-config \
  libwebkit2gtk-4.1-dev libxdo-dev libssl-dev \
  libayatana-appindicator3-dev librsvg2-dev \
  libgtk-3-dev patchelf
```

Vérifier WebKitGTK :

```bash
pkg-config --modversion webkit2gtk-4.1
```

La commande doit afficher une version.

## 2. Installer Node.js et Rust

Vérifier d'abord si Node.js est déjà disponible :

```bash
node --version
npm --version
```

Utiliser Node.js 20 LTS ou plus récent. Si Node n'est pas installé, installer une version LTS depuis https://nodejs.org/ ou via un gestionnaire de versions tel que fnm.

Installer Rust stable avec rustup :

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source "$HOME/.cargo/env"
rustc --version
cargo --version
```

Levelize requiert Rust 1.85 ou plus récent si vous choisissez de le compiler depuis ses sources.

## 3. Installer le moteur Levelize

La GUI ne remplace pas le moteur audio : elle l'appelle localement.

Option recommandée : télécharger le paquet `.deb` Linux adapté à l'architecture depuis les Releases officielles :
https://github.com/FreedomBen/levelize/releases

Puis installer le paquet téléchargé, par exemple :

```bash
sudo apt install ./levelize_VERSION-1_amd64.deb
```

Le nom exact dépend de la version et de l'architecture téléchargées.

Alternative, si Rust est installé :

```bash
cargo install levelize
```

Vérifier :

```bash
levelize --version
levelize --help
```

Pour encoder en MP3, installer également `lame`. Pour produire des fichiers AAC/M4A/M4B, installer `ffmpeg` :

```bash
sudo apt install -y lame ffmpeg
```

## 4. Préparer et lancer Levelize Studio

Extraire l'archive, puis entrer dans le dossier du projet :

```bash
cd levelize-studio
npm install
npm run tauri dev
```

La fenêtre Levelize Studio doit s'ouvrir. Le moteur `levelize` doit être accessible dans le `PATH` de l'application.

## 5. Construire un paquet installable

```bash
npm run tauri build
```

Les artefacts se trouvent normalement dans :

```text
src-tauri/target/release/bundle/deb/
src-tauri/target/release/bundle/appimage/
```

Installer le paquet Debian généré :

```bash
sudo apt install ./src-tauri/target/release/bundle/deb/*.deb
```

L'AppImage peut être lancée après lui avoir donné le droit d'exécution :

```bash
chmod +x src-tauri/target/release/bundle/appimage/*.AppImage
./src-tauri/target/release/bundle/appimage/*.AppImage
```

## Notes de développement et limites connues

- L'application est un prototype initial : elle utilise l'interface CLI de Levelize, pas encore son API Rust interne.
- Le README officiel confirme les options `--profile`, `--target`, `--ceiling`, `--leveling`, `--max-boost`, `--max-cut`, `--force` et `-o`. Les profils et valeurs par défaut doivent rester alignés sur la version installée.
- Le traitement par lots est séquentiel, avec une invocation Levelize par fichier. La barre indique exactement le nombre de fichiers terminés ; pendant un fichier, une animation signale le travail sans inventer un pourcentage intra-fichier.
- En mode avancé, l'option « Créer un journal TXT pour chaque conversion » génère un fichier `.log` à côté du fichier audio de sortie. Il contient les paramètres, la durée, le statut et les sorties/messages retournés par Levelize. Les mesures LUFS/True Peak ne sont présentes que si le moteur les écrit dans ses sorties ; elles ne sont pas calculées artificiellement par l'interface.
- Le prototype doit être compilé et testé sur la machine cible. Je ne peux pas certifier un paquet Linux sans exécution réelle sur Linux Mint.
- Pour un usage distribué, respecter la licence AGPL-3.0-or-later du moteur Levelize et fournir les informations/licences requises.

## Références

- Levelize : https://github.com/FreedomBen/levelize
- Prérequis Tauri 2 : https://v2.tauri.app/start/prerequisites/
- Configuration Tauri : https://v2.tauri.app/reference/config/
