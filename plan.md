# MVP Plan: Algorithm Game Website (Vue 3 + Naive UI + HTML Canvas)

## 0) Outcome Definition (What “Done” Means)

### MVP Product
Build and deploy a single-page website that lets users play with a grid-based algorithm “game”:
- **Game concept**: *Pathfinding Playground* — the user draws walls on a grid and runs a pathfinding algorithm to find a route from Start to Goal.
- **Rendering**: the grid, walls, and animation are rendered in **HTML Canvas**.
- **UI**: controls, layout, dialogs, and stats are built with **Naive UI**.

### MVP User Stories
- As a user, I can set **Start** and **Goal** positions.
- As a user, I can **draw/erase walls** by clicking/dragging.
- As a user, I can choose an algorithm (**BFS** and **A\*** in MVP).
- As a user, I can **Run / Pause / Step / Reset** the simulation.
- As a user, I can control **speed** and see **stats** (visited nodes, path length, runtime).
- As a user, I can generate a **random maze/walls** preset and try again.
- As a user, I can share a **URL** that reproduces the same grid state (basic encoding in query string).

### Non-Goals (Explicitly Out of MVP)
- Multi-level progression, accounts, leaderboards.
- 3D, WebGL, advanced physics.
- Many algorithms (keep to 2–3 initially to finish well).

---

## 1) Tech Stack & Project Setup

### Stack
- **Vue 3 + TypeScript + Vite** (already in this repo)
- **Naive UI** for layout and controls
- **Canvas 2D API** for visualization
- Optional (later): **Pinia** for state if app state grows; start with composables first.

### Repository Baseline (Current)
- Vue 3 + TS + Vite is present.
- Naive UI is not yet installed (plan includes adding it).

### Setup Tasks
1. Install dependencies:
   - `naive-ui`
   - `vfonts` (recommended by Naive UI for fonts)
2. Create app shell:
   - Global Naive UI provider (`NConfigProvider`, `NMessageProvider`, etc.)
   - Basic layout: header + main canvas area + right-side panel
3. Add basic theming:
   - Light/dark toggle (optional for MVP; keep simple if needed)

**Acceptance checks**
- `npm run dev` starts and shows the Naive UI layout scaffold.
- No TypeScript errors from `npm run type-check`.

---

## 2) Learning Path (What to Learn, in the Order You’ll Use It)

### Vue 3 (Minimum You Need)
- Reactive primitives: `ref`, `computed`, `watch`
- Component boundaries: props/events and slots
- Composition API patterns:
  - `useXxx()` composables to encapsulate logic (grid state, algorithms, input handling)
  - `onMounted`, `onBeforeUnmount`

### Naive UI (Minimum You Need)
- Layout: `NLayout`, `NLayoutHeader`, `NLayoutContent`, `NSpace`, `NCard`
- Inputs: `NSelect`, `NSlider`, `NSwitch`
- Actions: `NButton`, `NButtonGroup`
- Feedback: `NMessage`, `NModal` (optional)

### Canvas 2D (Minimum You Need)
- Drawing rectangles efficiently: `fillRect`, `clearRect`
- Coordinate transforms: mouse → canvas → grid cell
- Rendering loop:
  - “Render on change” first
  - Optional later: `requestAnimationFrame` for smooth animations
- High-DPI handling (devicePixelRatio) so the grid looks crisp

---

## 3) MVP Design: Screens, Components, and Data Model

### Main Screen Layout
- **Header**: app title + quick actions (Reset, Randomize)
- **Left/Main**: canvas area (the game board)
- **Right Panel** (Naive UI card):
  - Algorithm select (BFS / A\*)
  - Speed slider
  - Buttons: Run, Pause, Step
  - Edit mode: Draw Walls / Erase / Place Start / Place Goal
  - Stats: visited, path length, status (running/paused/done/no-path)

### Suggested Component Breakdown
- `App.vue`: layout + wiring providers
- `GamePage.vue`: orchestrates state + UI controls
- `GridCanvas.vue`: canvas rendering + pointer interactions
- `ControlPanel.vue`: algorithm selection, speed, buttons, stats

### Core Data Model (TypeScript)
- Grid:
  - `rows`, `cols`
  - `walls: Set<CellKey>`
  - `start: { r, c }`, `goal: { r, c }`
- Simulation:
  - `status: 'idle' | 'running' | 'paused' | 'done' | 'no-path'`
  - `visited: Set<CellKey>`
  - `frontier: CellKey[]` or priority queue for A\*
  - `cameFrom: Map<CellKey, CellKey | null>`
  - `path: CellKey[]`
  - `stepIndex` or iterator state for stepping

### Render Model (Canvas)
- Cell size derived from canvas size:
  - `cellSize = floor(min(canvasW/cols, canvasH/rows))`
- Colors:
  - background, grid lines
  - walls
  - visited
  - frontier (optional)
  - path
  - start / goal

---

## 4) Implementation Plan (Milestones → Tasks → Acceptance)

### Milestone A — Naive UI App Shell
**Tasks**
- Install Naive UI + fonts
- Wrap app with providers (message/dialog)
- Build layout (header + canvas region + panel)

**Acceptance**
- UI renders using Naive UI components and looks structured.
- A placeholder canvas is visible and resizes with the layout.

---

### Milestone B — Canvas Grid Renderer (Static)
**Tasks**
- Implement `GridCanvas.vue` with a real `<canvas>`
- High-DPI canvas sizing:
  - Use `devicePixelRatio`
  - Separate CSS size from backing store size
- Draw a static grid:
  - background
  - grid lines (optional if performance allows)
  - start/goal markers

**Acceptance**
- Grid is crisp on Retina displays.
- Start/goal render in correct cells and stay correct on resize.

---

### Milestone C — Mouse/Pen Interaction (Editing the Board)
**Tasks**
- Convert pointer position → grid cell:
  - Use `getBoundingClientRect`
  - Map to row/col
- Support edit modes:
  - Draw walls (drag to paint)
  - Erase walls (drag to erase)
  - Place start
  - Place goal
- Prevent invalid placements:
  - start ≠ goal
  - start/goal cannot be walls

**Acceptance**
- You can paint/erase walls smoothly.
- Start/goal placement works and stays valid.

---

### Milestone D — BFS Algorithm (Step-by-Step Engine)
**Tasks**
- Implement BFS as a stepper:
  - Each “step” processes one node (or one layer if you prefer)
  - Update `visited`, `cameFrom`, `frontier`
- Reconstruct path when goal found:
  - Backtrack through `cameFrom`
- Expose controls:
  - Step (single tick)
  - Run (interval loop)
  - Pause (stop loop)
  - Reset (clear simulation state; keep walls)
- Render visited/frontier/path overlays on the canvas

**Acceptance**
- Stepping shows BFS exploration.
- Run animates until done/no-path.
- Reset returns to editable state.

---

### Milestone E — A* Algorithm (Second Algorithm + Compare)
**Tasks**
- Implement A\* stepper:
  - `gScore`, `fScore = g + heuristic`
  - heuristic: Manhattan distance for 4-direction grid
  - Use a simple priority queue (array + insertion) for MVP; optimize later if needed
- Ensure consistent API between BFS and A\* so UI can switch algorithms

**Acceptance**
- Switching algorithms works without UI changes.
- A\* generally visits fewer nodes than BFS on typical maps.

---

### Milestone F — UX Polish (Speed, Stats, Presets)
**Tasks**
- Speed slider:
  - Controls interval timing (ms per step) or steps per second
- Stats panel:
  - visited count
  - frontier size (optional)
  - path length (when done)
  - status label (running/paused/done/no-path)
- Presets:
  - Random walls with density slider (optional)
  - “Clear walls” action

**Acceptance**
- Speed changes take effect during run.
- Stats update live and reflect what’s on the board.

---

### Milestone G — Shareable State (URL Encode/Decode)
**Tasks**
- Encode grid state to query string:
  - rows/cols
  - start/goal
  - wall list (compressed later; MVP can be a simple list)
- Decode on page load and apply state
- Add “Copy Share Link” button (Naive UI + clipboard API)

**Acceptance**
- Copying the link and opening in a new tab reproduces the same walls/start/goal.

---

### Milestone H — Build & Deploy (MVP Ship)
**Tasks**
- Ensure `npm run build` succeeds
- Add basic error states:
  - algorithm run requested without valid start/goal (should never happen, but guard)
  - no-path message via Naive UI message
- Optional: basic performance improvements if needed:
  - draw only changed cells
  - reduce grid line drawing or pre-render grid background to an offscreen canvas

**Acceptance**
- The production build works and the MVP user stories are satisfied.

---

## 5) Architecture Notes (So It Stays Maintainable)

### State Ownership
- Keep authoritative state in `GamePage.vue` (or a `useGameState()` composable).
- `GridCanvas.vue` receives:
  - grid state (walls/start/goal + overlays)
  - current edit mode
  - emits events on user actions (toggle wall, set start/goal)

### Algorithm Interface (Recommended)
Define a common “stepper” interface so the UI doesn’t care which algorithm is used:
- `init(input) -> state`
- `step(state) -> { state, event }`
  - event can be `visited`, `frontier`, `done`, `no-path`
- `getPath(state) -> CellKey[]`

### Rendering Strategy
- Start simple: re-render the entire canvas on each step.
- If performance is an issue:
  - render static background grid once
  - render overlays separately
  - only redraw cells that changed

---

## 6) Test & Quality Checklist (Lightweight but Useful)

### Manual Scenarios
- Empty grid: BFS and A\* find a straight-ish path.
- Fully blocked: both report no-path.
- Start next to goal: path length is minimal.
- Walls painting stress: dragging across many cells doesn’t lag badly.
- Resize window: canvas remains crisp and coordinates stay correct.

### Automated Checks (Minimal)
- Type check: `npm run type-check`
- Build: `npm run build`

---

## 7) Stretch Goals (After MVP)
- Additional algorithms: Dijkstra, DFS, Greedy Best-First
- Diagonal movement toggle + different heuristics
- Maze generators: recursive backtracker, Prim/Kruskal
- Multiple levels/challenges (“find path with minimum turns”, “avoid weighted tiles”)
- Replay system and saved presets

---

## 8) Suggested Work Order (The Exact “Do This Next” Sequence)
1. Add Naive UI providers and layout shell.
2. Implement crisp, resizable canvas grid renderer.
3. Implement edit modes + pointer painting.
4. Implement BFS stepper + controls.
5. Implement A\* stepper + controls.
6. Add speed slider + stats panel.
7. Add presets (randomize/clear).
8. Add shareable URL state.
9. Build + ship MVP.

