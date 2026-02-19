# Implementation Plan: Piano Roll Overlay

## Objective
Add a "Piano Roll" interface in an overlay to allow visual melody creation over 16 steps, with a pitch range of 2 octaves.

## 1. UI Infrastructure Preparation
- [x] Increase default Canvas size in `index.html` or `CanvasRenderer` if necessary.
- [x] Create a `Modal` container in `src/ui/containers/` to overlay the main interface.
- [x] Add `editingTrackIndex` to `SequencerState` (or local state in `main.ts`) to track which track is being edited.

## 2. PianoRoll Component Development
- [x] Create `src/ui/components/PianoRoll.ts`.
- [x] **Graphical Rendering**:
    - 16 (columns) x 24 (rows/notes) grid.
    - Vertical piano keyboard on the left (notes C1 to B2).
    - Highlight rows corresponding to black keys.
- [x] **Interaction Logic**:
    - `onClick(x, y)`: Calculate the clicked step (x) and pitch (y).
    - Update `track.steps[step].active` and `track.steps[step].pitch`.
- [x] **Animation**:
    - Draw a vertical playhead line synchronized with `state.currentStep`.

## 3. Main Flow Integration
- [x] Add an "EDIT" button to each track row in `main.ts`.
- [x] On "EDIT" click, open the Modal containing the `PianoRoll` for that track.
- [x] Add a "CLOSE" or "OK" button to return to the overview.

## 4. Audio Enhancement
- [x] Create `src/synths/Lead.ts` for a richer melodic sound.
- [x] Update types and `AudioEngine` to include this new synth.

## 5. Validation
- [x] Test creating a simple melody (e.g., C-D-E).
- [x] Verify that Piano Roll changes are reflected in the main view's step buttons (and vice-versa).
- [x] Ensure JSON save/load preserves melodies.
