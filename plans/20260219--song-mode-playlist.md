# Implementation Plan: Song Mode (Playlist)

## 1. 🔍 Analysis & Context
*   **Objective:** Implement a "Song Mode" that allows chaining patterns in a specific sequence (Playlist).
*   **Affected Files:** `src/types/index.ts`, `src/AudioEngine.ts`, `src/main.ts`.
*   **Key Dependencies:** `SequencerState`, `AudioEngine` scheduler.
*   **Risks/Unknowns:** Ensuring gapless transitions between patterns at step 0. UI space for the playlist editor.

## 2. 📋 Checklist
- [x] Step 1: Update Data Model (Playlist state) <!-- id: 1 -->
- [x] Step 2: Implement Song Mode Logic in AudioEngine <!-- id: 2 -->
- [x] Step 3: Create Playlist UI Component or Section <!-- id: 3 -->
- [x] Step 4: Add Playlist Persistence (Save/Load) <!-- id: 4 -->
- [x] Verification <!-- id: 5 -->

## 3. 📝 Step-by-Step Implementation Details

### 🚀 Execution Rules
1. **Interactive Flow**: Execute ONLY ONE step at a time.
2. **Atomic Updates**: Before and after each step, you MUST use `replace` to update the checklist in section 2 and the status in section 3.
3. **Status Vocabulary**: Use `[x]` (Done), `[>]` (In Progress), `[-]` (Skipped/N.A.), `[!]` (Failed/Blocked).
4. **User Confirmation**: After updating the file, stop and wait for explicit user confirmation before proceeding to the next step.
5. **No Stealth Actions**: NEVER execute code or modify files without having first updated the plan to reflect that you are about to do so.

### Step 1: Update Data Model [x]
*   **Goal:** Add playlist-related properties to the state.
*   **Action:** 
    *   Add `playlist: number[]`, `playlistPointer: number`, and `isPlaylistMode: boolean` to `SequencerState` in `src/types/index.ts`.
    *   Initialize these in `main.ts` (default: empty playlist, PAT mode).

### Step 2: Implement Song Mode Logic in AudioEngine [x]
*   **Goal:** Automatically switch patterns at the end of a 16-step loop.
*   **Action:** 
    *   Modify `AudioEngine._internalNextStep()` to check for `isPlaylistMode`.
    *   If active and step wraps to 0, increment `playlistPointer`, loop it if necessary, and update `state.currentPatternIndex`.
    *   Ensure `rebuildUI()` is called on pattern switch for visual feedback.

### Step 3: Create Playlist UI [x]
*   **Goal:** Provide an interface to manage the sequence of patterns.
*   **Action:** 
    *   Add a toggle button "SONG / PAT" in the main toolbar.
    *   Add a "PLAYLIST" row below the Pattern selection.
    *   Implement an "ADD" button to push the current pattern to the playlist.
    *   Implement a "CLR" button to empty the playlist.
    *   Display the sequence as a row of small indicators, highlighting the active one.

### Step 4: Add Playlist Persistence [x]
*   **Goal:** Save the playlist sequence to localStorage.
*   **Action:** Update `getProjectData` and `loadProjectData` in `main.ts` to include playlist data.

## 4. 🧪 Testing Strategy
*   **Manual**: Create a playlist `[1, 2, 1, 3]`. Verify it switches correctly every 16 steps.
*   **Visual**: Ensure the current playlist position is highlighted and the UI updates to show the correct pattern.

## 5. ✅ Success Criteria
*   Seamless, rhythmic transitions between different patterns in Song mode.
*   Playlist survives page refresh.
*   User can easily switch back to Pattern mode to loop a single sequence.
