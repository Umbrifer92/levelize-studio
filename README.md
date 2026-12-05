# Levelize Studio

**A graphical interface for the Levelize audio engine on Linux.**

Levelize Studio is an unofficial graphical interface designed to make [Levelize](https://github.com/FreedomBen/levelize), an audio processing and loudness normalization engine, easier to use.

Built with **Tauri 2, Rust and Vite**, it lets you process audio files without entering commands in a terminal.

The application features a dark, user-friendly interface and supports **English and French**. The interface language is detected automatically from the operating system: French when the system language is French, English otherwise.

![Levelize Studio screenshot](screenshots/levelize-studio.png)

## Features

- **Batch processing:** select and process multiple audio files.
- **Processing profiles:** use the profiles provided by the Levelize engine.
- **Advanced settings:** customize the main processing parameters.
- **Progress tracking:** monitor completed files and overall batch progress, with an animation while a file is being processed.
- **TXT logs:** optionally create a log file for each conversion.
- **Output folder memory:** the application remembers the last output folder selected.
- **Sequential processing:** files are processed individually to ensure reliable progress tracking.

## Compatibility and dependencies

Levelize Studio is currently developed and tested on **Linux Mint 22.3**.

The graphical application and the audio engine are two separate components.

**The Levelize engine must be installed separately.** It is not bundled with the Levelize Studio `.deb` or `.AppImage` packages.

Audio dependencies:

- `levelize`: audio processing engine.
- `lame`: required for MP3 encoding.
- `ffmpeg`: required for AAC/M4A/M4B output.

## Installation

### 1. Install the Levelize engine

Download the Linux version matching your architecture from the official releases:

https://github.com/FreedomBen/levelize/releases

Install the downloaded `.deb` package, for example:

```bash
sudo apt install ./levelize_VERSION-1_amd64.deb
```

The filename depends on the version and architecture.

Alternatively, install the engine using Cargo, if Rust is available:

```bash
cargo install levelize
```

Check the installation:

```bash
levelize --version
levelize --help
```

### 2. Install encoding tools

```bash
sudo apt update
sudo apt install -y lame ffmpeg
```

### 3. Download Levelize Studio

Prebuilt packages are available in the repository's **Releases** section:

https://github.com/Umbrifer92/levelize-studio/releases

Two formats are provided:

- **DEB:** traditional installation on Linux Mint and compatible distributions.
- **AppImage:** portable application, without a traditional installation.

The Levelize engine and encoding tools must still be installed separately.

## Building from source

### 1. System requirements

Linux Mint 22.3 is based on Ubuntu 24.04 LTS. Install the dependencies required by Tauri 2:

```bash
sudo apt update
sudo apt install -y \
  build-essential curl wget file pkg-config \
  libwebkit2gtk-4.1-dev libxdo-dev libssl-dev \
  libayatana-appindicator3-dev librsvg2-dev \
  libgtk-3-dev patchelf
```

Check that WebKitGTK is available:

```bash
pkg-config --modversion webkit2gtk-4.1
```

A version number should be displayed.

### 2. Install Node.js and Rust

Check whether Node.js and npm are already installed:

```bash
node --version
npm --version
```

Use Node.js 20 or a newer version compatible with the project.

If necessary, download Node.js from:

https://nodejs.org/

Install stable Rust using rustup:

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source "$HOME/.cargo/env"
```

Check the installation:

```bash
rustc --version
cargo --version
```

If you also want to build the Levelize engine from source, it requires Rust 1.85 or newer.

### 3. Get the source code

Clone the repository:

```bash
git clone https://github.com/Umbrifer92/levelize-studio.git
cd levelize-studio
```

Install project dependencies:

```bash
npm ci
```

### 4. Run the application in development mode

```bash
npm run tauri dev
```

The Levelize Studio window should open.

The `levelize` engine must be installed and accessible in the application's `PATH`.

### 5. Build the packages

To generate installable packages:

```bash
npm run tauri build
```

The generated files are normally located in:

```text
src-tauri/target/release/bundle/deb/
src-tauri/target/release/bundle/appimage/
```

#### Install the generated DEB package

```bash
sudo apt install ./src-tauri/target/release/bundle/deb/*.deb
```

#### Run the AppImage

```bash
chmod +x src-tauri/target/release/bundle/appimage/*.AppImage
./src-tauri/target/release/bundle/appimage/*.AppImage
```

## Development notes and known limitations

- Levelize Studio is an unofficial graphical interface. It currently uses the Levelize command-line interface rather than its internal Rust API.
- Processing options and default values should remain consistent with the installed engine version.
- Batch processing is sequential: the Levelize engine is invoked once for each file.
- Progress tracking indicates the number of completed files. An animation indicates that the current file is being processed; no artificial intermediate encoding percentage is displayed.
- In advanced mode, the **Create a TXT log for each conversion** option generates a `.log` file alongside the output audio file.
- Logs contain the parameters used, processing duration, status and messages returned by the engine. LUFS and True Peak measurements are included only if provided by the engine.
- Packages are primarily intended for Linux Mint. Compatibility with other distributions may depend on the available system libraries.

## License

Levelize Studio is distributed under the **GNU General Public License v3.0 or later (GPL-3.0-or-later)**.

Copyright © 2026 Michel Jovet.

You are free to use, study, modify and redistribute this software under the terms of the GPL.

The Levelize audio engine is a separate project distributed under the **AGPL-3.0-or-later** license. See its repository for its own licensing terms:

https://github.com/FreedomBen/levelize

See the `LICENSE` file in this repository for the full text of the Levelize Studio license.

## References

- [Levelize project](https://github.com/FreedomBen/levelize)
- [Official Tauri 2 documentation](https://v2.tauri.app/)
- [Tauri 2 build prerequisites](https://v2.tauri.app/start/prerequisites/)
- [Node.js](https://nodejs.org/)
- [Rust](https://www.rust-lang.org/)

---

# Levelize Studio

**Une interface graphique pour le moteur audio Levelize, sous Linux.**

Levelize Studio est une interface graphique non officielle destinée à faciliter l'utilisation de [Levelize](https://github.com/FreedomBen/levelize), un moteur de traitement et de normalisation audio.

Développée avec **Tauri 2, Rust et Vite**, l'application permet de traiter des fichiers audio sans avoir à saisir de commandes dans un terminal.

L'interface propose un environnement sombre, simple et convivial, disponible en **français et en anglais**. La langue est détectée automatiquement à partir de celle du système : français si le système est en français, anglais dans les autres cas.

![Capture d'écran de Levelize Studio](screenshots/levelize-studio.png)

## Fonctionnalités

- **Traitement par lots :** sélection et traitement de plusieurs fichiers audio.
- **Profils de traitement :** utilisation des profils proposés par le moteur Levelize.
- **Réglages avancés :** accès aux principaux paramètres de traitement.
- **Suivi de progression :** indication du nombre de fichiers traités et de l'avancement global, avec une animation pendant le traitement d'un fichier.
- **Journaux TXT :** possibilité de générer un fichier journal pour chaque conversion.
- **Mémorisation du dossier de sortie :** l'application retient le dernier dossier de destination choisi.
- **Traitement séquentiel :** les fichiers sont traités individuellement afin de garantir un suivi fiable.

## Compatibilité et dépendances

Levelize Studio est actuellement développé et testé sous **Linux Mint 22.3**.

L'application graphique et le moteur audio sont deux composants distincts.

**Le moteur Levelize doit être installé séparément.** Il n'est pas inclus dans les paquets `.deb` et `.AppImage` de Levelize Studio.

Dépendances audio :

- `levelize` : moteur de traitement audio.
- `lame` : nécessaire pour l'encodage MP3.
- `ffmpeg` : nécessaire pour la production de fichiers AAC/M4A/M4B.

## Installation

### 1. Installer le moteur Levelize

Télécharger la version Linux correspondant à votre architecture depuis les versions officielles :

https://github.com/FreedomBen/levelize/releases

Installer le paquet `.deb` téléchargé, par exemple :

```bash
sudo apt install ./levelize_VERSION-1_amd64.deb
```

Le nom du fichier dépend de la version et de l'architecture.

Autre possibilité : installer le moteur avec Cargo, si Rust est disponible :

```bash
cargo install levelize
```

Vérifier son installation :

```bash
levelize --version
levelize --help
```

### 2. Installer les outils d'encodage

```bash
sudo apt update
sudo apt install -y lame ffmpeg
```

### 3. Télécharger Levelize Studio

Les versions compilées sont disponibles dans la rubrique **Releases** du dépôt GitHub :

https://github.com/Umbrifer92/levelize-studio/releases

Deux formats sont proposés :

- **DEB :** installation classique sous Linux Mint et distributions compatibles.
- **AppImage :** version portable, sans installation traditionnelle.

Le moteur Levelize et les outils d'encodage restent à installer séparément.

## Compilation depuis les sources

### 1. Prérequis système

Linux Mint 22.3 étant basé sur Ubuntu 24.04 LTS, installer les dépendances nécessaires à Tauri 2 :

```bash
sudo apt update
sudo apt install -y \
  build-essential curl wget file pkg-config \
  libwebkit2gtk-4.1-dev libxdo-dev libssl-dev \
  libayatana-appindicator3-dev librsvg2-dev \
  libgtk-3-dev patchelf
```

Vérifier la présence de WebKitGTK :

```bash
pkg-config --modversion webkit2gtk-4.1
```

Une version doit être affichée.

### 2. Installer Node.js et Rust

Vérifier si Node.js et npm sont déjà disponibles :

```bash
node --version
npm --version
```

Utiliser Node.js 20 ou une version plus récente compatible avec le projet.

Si nécessaire, télécharger Node.js depuis :

https://nodejs.org/

Installer Rust stable avec rustup :

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source "$HOME/.cargo/env"
```

Vérifier l'installation :

```bash
rustc --version
cargo --version
```

Si vous souhaitez également compiler le moteur Levelize depuis ses sources, celui-ci requiert Rust 1.85 ou plus récent.

### 3. Récupérer le code source

Cloner le dépôt :

```bash
git clone https://github.com/Umbrifer92/levelize-studio.git
cd levelize-studio
```

Installer les dépendances du projet :

```bash
npm ci
```

### 4. Lancer l'application en mode développement

```bash
npm run tauri dev
```

La fenêtre Levelize Studio doit s'ouvrir.

Le moteur `levelize` doit être installé et accessible dans le `PATH` de l'application.

### 5. Construire les paquets

Pour générer les versions installables :

```bash
npm run tauri build
```

Les fichiers générés se trouvent normalement dans :

```text
src-tauri/target/release/bundle/deb/
src-tauri/target/release/bundle/appimage/
```

#### Installer le paquet DEB généré

```bash
sudo apt install ./src-tauri/target/release/bundle/deb/*.deb
```

#### Lancer l'AppImage

```bash
chmod +x src-tauri/target/release/bundle/appimage/*.AppImage
./src-tauri/target/release/bundle/appimage/*.AppImage
```

## Notes de développement et limites connues

- Levelize Studio est une interface graphique non officielle. Elle utilise actuellement l'interface en ligne de commande du moteur Levelize et non son API Rust interne.
- Les options de traitement et les valeurs par défaut doivent rester cohérentes avec la version du moteur installée.
- Le traitement par lots est séquentiel : une invocation du moteur Levelize est effectuée pour chaque fichier.
- La progression indique le nombre de fichiers terminés. Une animation signale le traitement du fichier en cours, sans afficher de pourcentage intermédiaire artificiel.
- En mode avancé, l'option **Créer un journal TXT pour chaque conversion** génère un fichier `.log` à côté du fichier audio de sortie.
- Les journaux contiennent les paramètres utilisés, la durée, le statut et les messages retournés par le moteur. Les mesures LUFS et True Peak ne sont présentes que si le moteur les fournit.
- Les paquets sont destinés en priorité à Linux Mint. Leur fonctionnement sur d'autres distributions peut dépendre des bibliothèques système disponibles.

## Licence

Levelize Studio est distribué sous licence **GNU General Public License v3.0 ou ultérieure (GPL-3.0-or-later)**.

Copyright © 2026 Michel Jovet.

Vous êtes libre d'utiliser, d'étudier, de modifier et de redistribuer ce logiciel dans les conditions prévues par la licence GPL.

Le moteur audio Levelize est un projet distinct, distribué sous licence **AGPL-3.0-or-later**. Consultez son dépôt pour connaître ses conditions propres :

https://github.com/FreedomBen/levelize

Consultez le fichier `LICENSE` présent dans ce dépôt pour obtenir le texte intégral de la licence de Levelize Studio.

## Références

- [Projet Levelize](https://github.com/FreedomBen/levelize)
- [Documentation officielle Tauri 2](https://v2.tauri.app/)
- [Prérequis de compilation Tauri 2](https://v2.tauri.app/start/prerequisites/)
- [Node.js](https://nodejs.org/)
- [Rust](https://www.rust-lang.org/)
