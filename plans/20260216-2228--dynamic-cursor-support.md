# Implementation Plan - Dynamic Cursor Support

## 1. 🔍 Analysis & Context
*   **Objective:** Change the mouse cursor to 'pointer' only when hovering over interactive UI elements, improving UX and feedback.
*   **Affected Files:** `src/ui/UIElement.ts`, `src/ui/components/*.ts`, `src/main.ts`.
*   **Key Dependencies:** Component-based UI Tree.
*   **Risks/Unknowns:** Frequent hit-testing on every mouse move; needs to be highly efficient to avoid frame drops.

## 2. 📋 Checklist
- [x] Step 1: Add `interactive` property to `UIElement` <!-- id: 1 -->
- [x] Step 2: Enable `interactive` flag on components <!-- id: 2 -->
- [x] Step 3: Implement recursive `findElementAt` logic <!-- id: 3 -->
- [x] Step 4: Add `mousemove` dispatcher in `main.ts` <!-- id: 4 -->
- [x] Verification <!-- id: 5 -->

## 3. 📝 Step-by-Step Implementation Details

### 🚀 Execution Rules
1. **Interactive Flow**: Execute ONLY ONE step at a time.
2. **Atomic Updates**: Before and after each step, you MUST use `replace` to update the checklist in section 2 and the status in section 3.
3. **Status Vocabulary**: Use `[x]` (Done), `[>]` (In Progress), `[-]` (Skipped/N.A.), `[!]` (Failed/Blocked).
4. **User Confirmation**: After updating the file, stop and wait for explicit user confirmation before proceeding to the next step.
5. **No Stealth Actions**: NEVER execute code or modify files without having first updated the plan to reflect that you are about to do so.

### Step 1: Add `interactive` property to `UIElement` [x]
*   **Goal:** Allow elements to declare if they respond to user input.
*   **Action:**
    *   Modify `src/ui/UIElement.ts`: Add `public interactive: boolean = false`.
*   **Verification:** Types compile.

### Step 2: Enable `interactive` flag on components [x]
*   **Goal:** Mark buttons, knobs, and sliders as interactive.
*   **Action:**
    *   Update constructors in `Button.ts`, `Knob.ts`, `Slider.ts`, `StepButton.ts`, `LED.ts`.
*   **Verification:** Check if property is set to true on instantiation.

### Step 3: Implement recursive `findElementAt` logic [x]
*   **Goal:** Find the element under the cursor efficiently.
*   **Action:**
    *   Modify `src/ui/UIElement.ts`: Add `findElementAt(absX, absY): UIElement | null`.
*   **Verification:** Test logic with a few nested elements.

### Step 4: Add `mousemove` dispatcher in `main.ts` [x]
*   **Goal:** Switch the CSS cursor.
*   **Action:**
    *   Modify `src/main.ts`: Add `mousemove` event listener on canvas.
    *   Call `root.findElementAt()` and update `canvas.style.cursor`.
*   **Verification:** Visual check of cursor change.

## 4. 🧪 Testing Strategy
*   Manual Verification: Hover over buttons, knobs, and empty areas. Verify cursor changes to hand/pointer and back to default.

## 5. ✅ Success Criteria
*   Cursor is 'pointer' only on clickable/turnable elements.
*   No performance impact on rendering.
