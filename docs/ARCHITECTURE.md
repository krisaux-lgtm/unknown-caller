# Architecture

The browser loads src/main.tsx. It reads a session once and owns the React reducer. src/os/Shell.tsx renders state, selects labels from src/localization/text.ts and dispatches the GameEvent union from src/core/events.ts. The pure transition in src/state/game.ts handles start, lock and language changes. The single dispatch path keeps event ordering explicit without a separate bus.

After render, an effect updates the document language and persists the snapshot. src/state/save.ts uses only the unknown-caller.save key. Schema 1 stores version, screen and locale. Missing data starts fresh. Bad JSON, unknown versions and invalid fields disable writes for the session to preserve existing data. Denied access or quota errors leave reducer state in memory. Reload loses unsaved changes. Multiple tabs can overwrite each other's valid saves.

src/styles/shell.module.css defines color and typography tokens and references the local WebP through Vite. The lookout landscape was drawn procedurally for this project. The logo, waveform and control icons use original inline SVG.

Keep future narrative records independent of React. Introduce engine, app, puzzle, audio and effects modules when their milestones begin. Version any incompatible save changes and add migration tests before enabling writes.
