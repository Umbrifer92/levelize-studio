# Levelize Studio

**Une interface graphique pour le moteur audio Levelize, sous Linux.**

Levelize Studio est une interface graphique non officielle destinée à faciliter l'utilisation de [`levelize`](https://github.com/FreedomBen/levelize), un moteur de traitement et de normalisation audio.

Développée avec **Tauri 2, Rust et Vite**, l'application permet de traiter des fichiers audio sans avoir à saisir les commandes dans un terminal.

L'interface est en français et propose un environnement sombre, simple et convivial.

![Capture d'écran de Levelize Studio](screenshots/levelize-studio.png)

## Fonctionnalités

- **Traitement par lots** : sélection et traitement de plusieurs fichiers audio.
- **Profils de traitement** : utilisation des profils proposés par le moteur Levelize.
- **Réglages avancés** : accès aux principaux paramètres de traitement.
- **Suivi de progression** : indication du nombre de fichiers traités et de l'avancement global.
- **Journaux TXT** : possibilité de générer un fichier journal pour chaque conversion.
- **Traitement séquentiel** : les fichiers sont traités individuellement afin de garantir un suivi fiable.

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

Les versions compilées seront disponibles dans la rubrique **Releases** du dépôt GitHub :

https://github.com/Umbrifer92/levelize-studio/releases

Deux formats sont prévus :

- **DEB** : installation classique sous Linux Mint et distributions compatibles.
- **AppImage** : application portable, sans installation traditionnelle.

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
- En mode avancé, l'option « Créer un journal TXT pour chaque conversion » génère un fichier `.log` à côté du fichier audio de sortie.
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
