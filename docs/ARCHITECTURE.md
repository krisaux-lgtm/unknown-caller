# Architecture

## State and saves

`src/main.tsx` loads a single session. It updates the document language and persists game changes after render. `src/core/events.ts` defines events and `src/state/game.ts` is the pure reducer. The clock is minutes since fictional midnight. Narrative deliveries advance it with whole-minute offsets. The legacy clock event can seed a pre-contact session. Day rollover is stored on the story and transcript entries. The desktop, lock screen, notification records and terminal use the same time format.

`src/state/save.ts` reads only `unknown-caller.save`. Schema 1 stores screen and locale. Migration seeds the old lookout wallpaper and defaults for new fields. Schema 2 adds minute, wallpaper, volume, motion and flashing preferences, trash and erased file IDs, unread message IDs and notification history. The loader validates IDs, disjoint deletion sets, time and preference ranges, localized text pairs and application names before allowing writes.

Schema 3 adds the active story, conversation log, choice sequence, flags, bounded variables, clock origin and day, pending phase, receipt stamp and checkpoint. A schema 2 migration retains the entire validated desktop and seeds a fresh narrative at its saved minute. Schema 1 uses the default story. The loader replays the prefix using the pure engine and accepts only a matching snapshot with a remaining delay within the authored duration. One key holds the entire transition, including app changes.

Missing data starts fresh. Invalid JSON, unsupported versions and invalid fields disable automatic writes to protect the existing value. Quota errors and denied access keep the session playable in memory. An explicit confirmed reset attempts to overwrite the game key with defaults, including when a malformed save blocked automatic writes. Before writing, the session compares the stored value with the one it last read or wrote. Identical writes are skipped. A conflicting change disables saving for this session. This comparison is not an atomic lock, so use one tab. Unsaved changes are lost on reload.

## Narrative playback

See [the authoring guide](NARRATIVE.md) for node semantics. The chapter compiles once. The engine is deterministic and independent of React. `step` accepts a decision ID or a pending task. Stale task identities, duplicate replies and hidden choices cannot advance it. The game reducer commits the resulting story, fictional minute, targeted unread records and notices together.

The active chapter has one sequential timeline. A single timeout above the window layer runs only on an unlocked, visible desktop. The pause and typing phases have distinct saved records. A monotonic clock measures time within a phase and never sets fictional timestamps. A lock, visibility change or page hide saves the remainder. If a browser process ends without a lifecycle event the current phase may restart from its last saved duration. There is no offline catch-up or per-tick write. Waiting for input and completion schedule nothing.

Messenger resolves log IDs against the current language. It follows the tail until scrolled up and only reads the selected thread in the foreground at the tail. Each thread owns one replaceable alert. Mail and the shared virtual disk derive availability of the night desk copy from its delivery stamp. Removing it leaves a read-only Mail copy for the investigation.

## Investigations

See [investigation authoring](INVESTIGATION.md). Schema 4 adds the journal to the same atomic snapshot. Story delivery and the recorded claim share one transition. The narrative engine checks the journal at reply time and the reducer records the accepted confrontation. The scheduler needs no polling or extra timers. Viewers and Terminal share the same lock predicate. Notes uses stable IDs to derive translated clippings, associations, source links and current objectives. Window-local search, filters, drafts of passwords and scroll positions are transient. Player notes persist as plain text.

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

## Schema 5 and continuity

Keep the Chapter 1 log, flags, choices and last incoming node intact. The optional story.run starts with an explicit Continue at grown. Its ordered steps store a destination and the selected answer ID. The step count rejects stale turns. The final row is the only actionable scene. Story chapter, scene, day, minute and checkpoint are checked projections. Current hint level and wrong selection are scoped to that scene. Checkpoints in the history are recoverable from the rows even after moving on.

Loading validates the original prefix at its last stamp with the original engine, then replays every continuation edge against the journal and prior decisions. Versions 3 and 4 have no continuation. Preserve their existing migration rules, including legacyChoices. Never synthesize archived discoveries. An invalid edge, unavailable attachment or conflicting projection fails closed. Existing storage protections and single-tab advice still apply.

Messenger, Notes, Mail and the disk render the same run. A weak cache keyed by immutable steps also checks story and journal identity. Later deliveries are player-paced. A link opens the target only on demand. New Game is available at a completed ending and remounts the workspace with the five preferences retained. Reset save still replaces the entire profile.
