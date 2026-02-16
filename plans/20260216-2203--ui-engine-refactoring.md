# Implementation Plan - UI Engine Refactoring

## 1. 🔍 Analysis & Context
*   **Objective:** Refactor the UI from Immediate Mode (IMGUI) to a Component-based Retained Mode to improve maintainability and decouple layout from event logic.
*   **Affected Files:** `src/CanvasRenderer.ts`, `src/main.ts`, `src/types/index.ts`.
*   **Key Dependencies:** Internal state management (SequencerState).
*   **Risks/Unknowns:** Potential performance hit if the component tree is too deep; complexity of migrating the dynamic grid while maintaining 60fps.

## 2. 📋 Checklist
- [x] Step 1: Define UI Core Infrastructure <!-- id: 1 -->
- [x] Step 2: Implement Graphics Service & Theme Abstraction <!-- id: 2 -->
- [x] Step 3: Create Layout Components (Containers) <!-- id: 3 -->
- [x] Step 4: Implement Basic UI Components (Button, Knob, Slider) <!-- id: 4 -->
- [x] Step 5: Build Event Dispatcher Logic <!-- id: 5 -->
- [x] Step 6: Migrate Toolbar and Patterns to Component Tree <!-- id: 6 -->
- [>] Step 7: Fix Rendering & Layout Alignment <!-- id: 8 -->
- [ ] Verification <!-- id: 7 -->

## 3. 📝 Step-by-Step Implementation Details

### 🚀 Execution Rules
1. **Interactive Flow**: Execute ONLY ONE step at a time.
2. **Atomic Updates**: Before and after each step, you MUST use `replace` to update the checklist in section 2 and the status in section 3.
3. **Status Vocabulary**: Use `[x]` (Done), `[>]` (In Progress), `[-]` (Skipped/N.A.), `[!]` (Failed/Blocked).
4. **User Confirmation**: After updating the file, stop and wait for explicit user confirmation before proceeding to the next step.
5. **No Stealth Actions**: NEVER execute code or modify files without having first updated the plan to reflect that you are about to do so.

### Step 1: Define UI Core Infrastructure [x]
*   **Goal:** Establish the base classes for the Retained Mode UI.
*   **Action:**
    *   Create `src/ui/UIElement.ts`: Abstract class with `x, y, width, height`, `children`, and abstract `render(ctx)` and `isHit(x, y)`.
    *   Update `src/types/index.ts`: Add necessary UI interfaces (Point, Rect, MouseEvent).
*   **Verification:** Ensure types compile.

### Step 2: Implement Graphics Service & Theme Abstraction [x]
*   **Goal:** Centralize "Win95" styling logic away from the Renderer.
*   **Action:**
    *   Create `src/ui/Graphics.ts`: Static utility class containing `drawBevelRect`, `drawKnob`, `drawSlider`.
    *   It should accept a `Theme` object for all operations.
*   **Verification:** Verify primitives render correctly when called manually.

### Step 3: Create Layout Components (Containers) [x]
*   **Goal:** Automate positioning of children.
*   **Action:**
    *   Create `src/ui/containers/StackPanel.ts`: Arranges children vertically or horizontally.
    *   Implement `arrange()` logic to calculate absolute coordinates from relative offsets.
*   **Verification:** Visual test with nested rectangles.

### Step 4: Implement Basic UI Components [x]
*   **Goal:** Create reusable building blocks.
*   **Action:**
    *   `src/ui/components/Button.ts`, `src/ui/components/Knob.ts`, `src/ui/components/Slider.ts`.
    *   Each component binds to a specific property of the state or uses callbacks.
*   **Verification:** Components render their internal state correctly.

### Step 5: Build Event Dispatcher Logic [x]
*   **Goal:** Replace the manual coordinate checks in `main.ts`.
*   **Action:**
    *   Add `dispatchClick(x, y)` to `UIElement`.
    *   Implement recursive search in the tree to find the clicked element.
*   **Verification:** Console logs on component clicks.

### Step 6: Migrate Toolbar and Patterns [x]
*   **Goal:** Final orchestration.
*   **Action:**
    *   Reconstruct the entire app UI as a single Root component in `main.ts`.
    *   Update `CanvasRenderer.render()` to simply call `root.render()`.
*   **Verification:** Full app functionality check (Patterns, Copy/Paste, Mute, Knobs).

### Step 7: Fix Rendering & Layout Alignment [>]
*   **Goal:** Resolve translation bug and pixel-perfect desynchronization.
*   **Action:**
    *   Modify `src/ui/containers/StackPanel.ts`: Remove `ctx.translate` to avoid double-translation.
    *   Modify `src/main.ts`: 
        *   Update Toolbar spacer to push buttons to the right correctly.
        *   Align Track controls using fixed widths summing to `GRID_CONFIG.labelWidth`.
*   **Verification:** Visual check of the grid and toolbar.

## 4. 🧪 Testing Strategy
*   Unit Tests: Test the `StackPanel` arrange logic (coordinates calculation).
*   Integration Tests: Verify that changing a value in the `state` triggers a visual update in the corresponding component.
*   Manual Verification: Click every button, turn every knob, and resize the window.

## 5. ✅ Success Criteria
*   Zero `any` types in the new UI logic.
*   No manual coordinate calculations (e.g., `x >= 270 && x <= 350`) in `main.ts`.
*   Layout remains responsive and scales correctly.
