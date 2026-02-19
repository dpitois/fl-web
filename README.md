# FL-90s-CANVAS

A retro-styled, 90s-inspired step sequencer and drum machine built with TypeScript, the HTML5 Canvas API, and the Web Audio API. Experience the nostalgic workflow of early DAWs with a modern, high-performance engine.

## 🏗️ Multi-Threaded Architecture

The application ensures audio stability and UI responsiveness by distributing tasks across three distinct threads:

```mermaid
graph TD
    subgraph "Main Thread (UI)"
        State[Sequencer State]
        UI[UI Component Tree]
        Disp[App Dispatcher]
        State --> UI
        UI -- "Emits UIAction" --> Disp
        Disp -- "Updates" --> State
    end

    subgraph "Web Worker (Timing)"
        Timer[High-Precision Timer]
    end

    subgraph "Audio Thread (Worklets)"
        LeadProc[Lead Processor]
        BassProc[Bass808 Processor]
    end

    Timer -- "postMessage('tick')" --> Disp
    Disp -- "audio.scheduler()" --> AudioEngine
    AudioEngine -- "node.port.postMessage" --> LeadProc
    AudioEngine -- "node.port.postMessage" --> BassProc
```

### Thread Details
- **Main Thread**: Handles UI layout, user interactions via a central Action Dispatcher, and Canvas rendering.
- **Web Worker (Timer)**: A dedicated background thread for the metronome, ensuring rhythmic precision regardless of UI load.
- **Audio Worklets**: Real-time thread synthesis for melodic instruments (Lead, 808 Bass), calculating raw PCM samples for glitch-free performance.

## ✨ Features

- **Retro Aesthetic:** Pixelated UI rendering with a subtle, animated demoscene-style background.
- **Precision Timing:** Rock-solid audio scheduling with visual synchronization (no UI lag).
- **Custom Synthesis:** Built-in synthesis for 7 instruments including 808 Bass and Lead Synth.
- **Polyphonic Piano Roll:** Melodic editor with variable note durations and drag-to-draw interaction.
- **Song Mode (Playlist):** Chain patterns into a sequence for full track arrangements.
- **Action-Driven Architecture:** Clean decoupling between view and logic, ready for Undo/Redo.
- **Dynamic UI Framework:** Custom-built retained-mode UI engine with position caching and reactive components.
- **Project Management:** Save your work to local storage, or export/import patterns as JSON files.
- **Real-time Control:** Adjust volume, cutoff, and distortion for each track on the fly.
- **Retro Skins:** Cycle through WIN95, MONOKAI, and NORDIC themes.

## 🕹️ User Guide

### 1. Basic Controls
- **PLAY / STOP:** Toggle the sequencer playback (Shortcut: `Space`).
- **TEMPO:** Adjust the BPM using the knob next to the tempo display.
- **MASTER:** Control the global output volume.

### 2. Creating Patterns
- **Step Grid:** Click any button in the 16-step grid to toggle a note.
- **Pitch/Note:** Use the **Mouse Wheel** over an active step button to change its pitch (displayed on the button).
- **Tracks:** Each track has its own synthesis engine (Kick, Snare, HiHat, Bass). You can change the instrument type by clicking the instrument label (e.g., `[KICK]`).

### 3. Sound Shaping
Each track features dedicated controls:
- **VOL (Volume):** Control the track's loudness.
- **CUT (Cutoff):** Adjust the low-pass filter frequency.
- **DST (Distortion):** Add grit and saturation to the sound.
- **MUTE:** Toggle the small square next to the knobs to silence a track.

### 4. Pattern Management
- **PAGES (1-8):** Switch between 8 different patterns. Each pattern can have its own sequence.
- **COPY / PASTE:** Copy the current pattern's steps and settings to another page.
- **GENRE / PRESETS:** Click the `GENRE` button to cycle through pre-defined drum patterns and styles.

### 5. Saving & Exporting
- **SAV:** Manual save to browser local storage.
- **EXP:** Export your entire project as a `.json` file.
- **IMP:** Import a previously exported project file.
- **SKIN:** Cycle through available UI themes (WIN95, MONOKAI, NORDIC).

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or yarn

### Installation
```bash
# Clone the repository
git clone <repository-url>

# Install dependencies
npm install

# Start development server
npm run dev
```

### Production Build
```bash
npm run build
npm run preview
```

## 📜 License
This project is licensed under the MIT License - see the LICENSE file for details.
