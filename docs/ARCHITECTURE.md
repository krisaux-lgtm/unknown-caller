# Architecture

## State and saves

`src/main.tsx` loads a single session. It updates the document language and persists game changes after render. `src/core/events.ts` defines events and `src/state/game.ts` is the pure reducer. The clock is minutes since fictional midnight. Only a clock event can advance it. The desktop, lock screen, notification records and terminal use the same time format.

`src/state/save.ts` reads only `unknown-caller.save`. Schema 1 stores screen and locale. Migration seeds the old lookout wallpaper and defaults for new fields. Schema 2 adds minute, wallpaper, volume, motion and flashing preferences, trash and erased file IDs, unread message IDs and notification history. The loader validates IDs, disjoint deletion sets, time and preference ranges, localized text pairs and application names before allowing writes.

Missing data starts fresh. Invalid JSON, unsupported versions and invalid fields disable automatic writes to protect the existing value. Quota errors and denied access keep the session playable in memory. An explicit confirmed reset attempts to overwrite the game key with defaults, including when a malformed save blocked automatic writes. Multiple tabs can overwrite each other's valid saves. Unsaved changes are lost on reload.

## Window lifetime

`src/os/Shell.tsx` switches between boot and desktop and remounts the workspace on reset. Lock and minimize hide mounted apps, keeping local input and view state. Closing a window discards its view state. Window positions and command history never enter the save.

`src/os/windows.ts` manages a back-to-front stack with one frame per application. The last visible frame owns focus. Stable React keys keep the DOM in place while stacking changes. Frames retain normal bounds when maximized. A ResizeObserver measures the work area above the taskbar. Geometry functions bound every render to that area, relaxing minimum dimensions only when necessary. Pointer capture keeps drag events on the originating handle. A local preview avoids rerendering other apps during movement. The reducer receives the final rectangle on release.

## Application boundaries

- `src/apps/Application.tsx` maps app IDs to components. An open command can carry a target. A revision lets an already open app respond even when the same attachment is requested twice.
- `src/core/files.ts` is a static catalog of virtual folders and files. Only changes in availability are stored. Restoration naturally returns files to their original folder. Explorer, viewers, Mail and Terminal all resolve the same IDs. Display names can be translated while virtual paths stay stable.
- `src/core/terminal.ts` parses a small allowlist. It returns text, a virtual directory or a clear/exit action. There is no host command execution, device file access or network client. Prior output remains a transcript in the language at execution.
- `src/core/messages.ts` holds bilingual demo conversations, mail and initial notifications. A notify event inserts or replaces a record by ID. Source and optional action are separate. Opening a conversation or letter marks linked notifications read. Reading or dismissing an alert does not mark its message read. Dismissal removes it from history.
- `src/localization/text.ts` supplies app labels, time formatting and a two-argument translation function. Both languages ship locally. Components use CSS modules and window-width container queries.

## Artwork

`lookout.webp` is the project's original procedural v0.1.0 landscape. `lake.webp` is an original landscape generated for this milestone with OpenAI image generation and encoded locally as WebP. The game ships local copies. The NEXUS mark, waveform, app art and controls are project-specific inline SVGs. No third-party icon packs, hosted fonts or runtime generation services are used.
