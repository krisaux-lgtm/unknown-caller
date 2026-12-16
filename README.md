# UNKNOWN CALLER • 0.3.0

A single-player psychological horror game in development for itch.io. **Chapter 1 — The Message** is playable in English and German. At 23:47 a night clerk wants to check a wake-up call. Alex’s booking starts tomorrow.

Explore the eight NEXUS OS apps, open UNKNOWN’s notification or select the conversation in Messenger. Choose a suggested reply or let a message go unanswered when that option appears. Read through Mail and Documents / Archive for another account of the call. There is no response deadline. Allow roughly 5–8 minutes for a first read. The chapter checkpoint ends this preview.

All contacts, documents and personal details are fictional. There is no backend, tracking, live chat, device access or external gameplay service.

## Run locally

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. Choose EN or DE and select **Boot system**. The clock starts at 23:47 and waits for game events. Locking returns to boot. Boot again to resume the current windows. Reloading keeps your saved preferences, screen, messages' read states, notifications and file changes but closes the windows. Messages continue with other apps open. Locking or hiding the tab pauses playback. The lock is fictional. Scrolling up keeps your place until you select **Latest messages**. For a fresh playthrough, confirm **Reset save** in Settings. This also clears OS preferences and file changes.

Schema 3 migrates version 1 and 2 saves. Use a single tab. In-memory sessions cannot persist across reloads. See [authoring and development controls](docs/NARRATIVE.md).

## Explore NEXUS OS

- Select an icon with a click, then double-click to open it. On touchscreens tap once. The NEXUS launcher lists all eight apps. Right-click a shortcut, running app, file or the desktop for actions.
- Drag the title bar or resize at an edge or corner. Double-click the title bar to maximize or restore. A taskbar button focuses, minimizes or restores its window. Select the taskbar clock to show the desktop.
- Use Tab, Enter or Space to navigate. Arrow keys move between shortcuts and menu items. Escape closes menus and confirmation dialogs. F6 cycles visible windows. Inside a window, Alt + arrows moves it and Alt + Shift + arrows resizes it.
- In Mail, open Leo's image or Mira's document. In File Explorer, double-click a file or select it and choose **Open**. On touchscreens tap the file again or use **Open**. Delete moves a selected file to the Recycle Bin.
- Try `help`, `ls`, `cd Documents` and `cat "North Shore.txt"` in Terminal. Up and Down recall commands. Paths and file names are stable in both languages. Everything runs against the game's virtual disk.
- Use Settings to switch languages, wallpaper or motion. Volume and reduced flashing are saved for future audio and effects. Save reset and emptying the bin require confirmation.

## Release

Run `npm run package` for strict type checking, production bundling and `unknown-caller-0.3.0.zip`. For an itch.io draft, choose HTML, upload that ZIP, enable in-browser play and try a 1280 × 720 embed. The archive is self-contained. Serve via HTTP since file URLs can block JS modules. Offline cold starts are unsupported.

The designated [GitHub Pages test site](https://krisaux-lgtm.github.io/unknown-caller/) updates automatically after pushes and merges to `main` pass the build and tests. The workflow publishes through `gh-pages` and checks the public game in Chromium. See [testing and deployment](docs/TESTING.md), [architecture](docs/ARCHITECTURE.md), [design](docs/GAME_DESIGN.md), [roadmap](ROADMAP.md) and [changes](CHANGELOG.md).
