# Project Overview: FL-90s-CANVAS

FL-90s-CANVAS is a retro-styled digital audio workstation (DAW) and sequencer implemented using TypeScript and the HTML5 Canvas API. It aims to replicate the aesthetics and feel of 90s audio software (like early Fruity Loops) with a modern, component-based architecture.

## 🚀 Main Technologies
- **Language:** TypeScript (Strict Mode)
- **Build Tool:** Vite
- **Rendering:** HTML5 Canvas API (2D Context)
- **Audio:** Web Audio API (Native Nodes & Custom Synthesis)
- **Architecture:** Retained Mode UI with a custom component tree (`UIElement`, `StackPanel`, etc.)

## 🏗️ Architecture
The project is structured into several key modules:
- **AudioEngine:** Orchestrates instruments and effects. It uses a **Web Worker (TimerWorker)** for rhythmic precision and **Audio Worklets** for high-performance melodic synthesis (Lead, Bass808). It utilizes an event queue to synchronize visual step updates with the Web Audio context time, ensuring zero-latency feedback.
- **CanvasRenderer:** A lightweight wrapper that scales and delegates the rendering process to the UI component tree.
- **UI Engine (`src/ui/`):** A custom component-based framework providing layout containers (`StackPanel`, `Panel`) and interactive elements (`Button`, `Knob`, `Slider`, `StepButton`). It uses position caching and selective tree reconstruction for maximum performance.
- **Dispatcher:** A central event bus handling all application logic via `UIActions`, ensuring total decoupling between view and business logic.
- **Background Engine:** A CSS-based demoscene-style animated gradient system using `@property` for high-performance rotation and color pulsing.
- **State Management:** Centralized `SequencerState` synchronized with the UI and Audio engines.

## 🛠️ Developer Mandates (Strict)
### 1. App Dispatcher (`src/main.ts`)
- ALL application logic (state updates, audio commands, I/O) must reside in the `root.onChildAction` switch statement.
- Components must be "dumb": they only `emit` actions and read state via reactive getters.
- `rebuildUI()` should only be called for structural changes (modals, track count, pattern switch).

### 2. Multi-Threading & Performance
- **Timing**: Use the `TimerWorker` via `AudioEngine` for rhythmic scheduling. Never use `setTimeout` or `requestAnimationFrame` for timing.
- **Synthesis**: Heavy melodic synthesis (Lead, Bass808) must stay in **Audio Worklets** (`src/audio/processors/`).
- **UI Caching**: `UIElement` caches absolute positions. If a parent moves, call `markDirty()` to invalidate the cache recursively.
- **Reactive Getters**: Use `() => value` for component properties (labels, active state) to allow visual updates without re-instantiating the UI tree.

## 🛠️ Building and Running
### Development
```bash
npm run dev
```
### Build for Production
```bash
npm run build
```
### Preview Production Build
```bash
npm run preview
```

## ⚠️ UI Architecture & State Persistence
The project uses a `rebuildUI()` function that clears and re-instantiates the entire UI tree on interaction. 
**CRITICAL:** Any interactive state (dragging, drawing, pending changes) **MUST** be stored in the global `SequencerState` or a persistent local variable in `main.ts`. 
Internal private properties in UI components (like `isDragging` or `isDrawing`) will be **LOST** as soon as `rebuildUI()` is called.

- **Dragging:** Store coordinates in `state.modalPos`.
- **Drawing:** Store pending notes in `state.drawingNote`.
- **Feedback:** Call `rebuildUI()` during `mousemove` if visual feedback is needed for an ongoing interaction.

## 📐 Development Conventions
- **Path Aliases:** Use `@/`, `@types`, `@synths`, `@ui`, and `@constants`.
- **Barrel Rolls:** Folders like `ui/` and `synths/` use `index.ts` files. Prefer importing from the folder alias (e.g., `import { Button } from '@ui'`) rather than deep paths.
- **UI Components:** New UI elements should extend `UIElement`, be exported in their respective `index.ts`, and implement `render()`, `onClick()`, or `onWheel()` as needed.
- **Layout:** Use `StackPanel` for automatic alignment. Avoid manual coordinate calculations in `main.ts`.
- **Typing:** Strict typing is required. Avoid `any` at all costs (use `unknown` or explicit interfaces).
- **Persistence:** Project data is saved to `localStorage` and can be exported/imported as JSON. Update `loadProjectData` and `getProjectData` when changing data structures.
- **Event Flow:** Mouse events are dispatched through the root element using `dispatchClick` and `dispatchWheel`.

## 📂 Key Directories
- `src/ui/`: Custom UI framework components and layout logic.
- `src/synths/`: Web Audio synthesis logic for each instrument.
- `src/types/`: Centralized TypeScript interfaces and types.
- `plans/`: Implementation plans for major features and refactorings.
