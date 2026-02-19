# Implementation Plan - Engine & Performance Optimizations

## 1. 🔍 Analysis & Context
*   **Objective:** Stabilize audio playback and UI responsiveness by offloading heavy tasks from the main thread, reducing garbage collection pressure, and decoupling UI from business logic.
*   **Current Issue:** Mixing heavy Canvas rendering and real-time audio synthesis on the same thread causes audible glitches. The massive use of individual callbacks for UI interaction leads to high memory allocation (closures) and tight coupling.
*   **Affected Files:** `src/AudioEngine.ts`, `src/main.ts`, `src/ui/UIElement.ts`, `src/ui/components/*.ts`.
*   **Key Dependencies:** Web Workers API, Event-Driven Architecture.
*   **Risks/Unknowns:** Complexity of managing global event bubbling without a framework; potential for event storms if not throttled.

## 2. 📋 Checklist
- [x] Step 1: Implement Web Worker-based Clock/Scheduler <!-- id: 1 -->
- [x] Step 2: Refactor UI Interaction to Event-Driven Action System <!-- id: 2 -->
- [>] Step 3: Optimize UI Rebuilds with Dirty Flags/Partial Updates <!-- id: 3 -->
- [ ] Step 4: Implement Voice Pooling for Synthesizers <!-- id: 4 -->
- [ ] Step 5: Migrate heavy Synthesis to Audio Worklets (Optional/Pro) <!-- id: 5 -->
- [ ] Step 6: OffscreenCanvas for Background Rendering <!-- id: 6 -->
- [ ] Verification <!-- id: 7 -->

## 3. 📝 Step-by-Step Implementation Details

### Step 1: Web Worker-based Clock/Scheduler [x]
*   **Goal:** Ensure rhythmic precision even when the main thread is busy.
*   **Action:** 
    *   Create a simple Web Worker that sends a "tick" message every ~25ms.
    *   Update `AudioEngine.ts` to use this worker's messages instead of `window.setTimeout`.
*   **Verification:** Measure the variance of the audio scheduler timing under main thread load.

### Step 2: Event-Driven Action System [x]
*   **Goal:** Decouple UI components from the state and reduce closure allocations in `rebuildUI`.
*   **Action:** 
    *   Add `emit(action, data)` to `UIElement` with bubbling support.
    *   Define a central `AppDispatcher` in `main.ts` to handle global actions (e.g., `SET_STEP`, `JUMP_TRANSPORT`, `CHANGE_VOLUME`).
    *   Refactor components (LED, Button, StepButton) to emit actions instead of executing callbacks.
*   **Verification:** Verify that interactions still work while removing 90% of callback definitions in `rebuildUI`.

### Step 3: Optimize UI Rebuilds [>]
*   **Goal:** Reduce CPU and GC pressure from constant UI tree destruction.
*   **Action:** 
    *   Use the new Action System to identify which part of the state changed.
    *   Implement "Dirty Flags" in `UIElement` to skip rendering of unchanged components.
    *   Avoid full re-instantiation of the UI tree if the structural layout is identical.
*   **Verification:** Profile `rebuildUI()` execution time and heap allocation.

### Step 4: Implement Voice Pooling [ ]
*   **Goal:** Reduce Garbage Collector pauses by reusing AudioNodes.
*   **Action:** 
    *   Refactor `LeadSynth` and `Bass808Synth` to maintain a pool of active/inactive voices.
    *   Instead of `new OscillatorNode()`, grab one from the pool and reset its parameters.
*   **Verification:** Monitor memory usage and GC activity in Chrome DevTools.

### Step 5: Audio Worklets Migration [ ]
*   **Goal:** Dedicated high-priority audio thread.
*   **Action:** 
    *   Move the sawtooth/filter logic of the LeadSynth into an `AudioWorkletProcessor`.
*   **Verification:** Zero-glitch performance even under extreme UI stress.

### Step 6: OffscreenCanvas [ ]
*   **Goal:** Move rendering away from the UI thread.
*   **Action:** 
    *   Pass the canvas control to a worker for background rendering if supported.
*   **Verification:** Smoother interaction frame rates.

## 4. 🧪 Testing Strategy
*   **Stress Test**: Run a high-BPM complex pattern while rapidly dragging a modal window.
*   **Audio Profiling**: Use the Web Audio DevTools to check for buffer under-runs.

## 5. ✅ Success Criteria
*   Elimination of audible pops and cracks during UI interaction.
*   Significant reduction in garbage collection frequency.
*   Cleaner separation between UI View and App Logic.
