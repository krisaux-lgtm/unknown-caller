# UNKNOWN CALLER • 0.5.1

A single-player psychological horror game in development for itch.io. **Five chapters and four endings** are playable in English and German. At 23:47 a night clerk wants to check a wake-up call. Alex’s booking starts tomorrow.

Explore the nine NEXUS OS apps, open UNKNOWN’s notification or select the conversation in Messenger. Choose a suggested reply or let a message go unanswered when that option appears. Read through Mail and Documents / Archive for another account of the call. There is no response deadline. The design target for a first playthrough is 25–40 minutes. Timing depends on reading and exploration and awaits human playtesting. At midnight choose **Continue** in Messenger. Follow the arrow links between conversations, Mail and Notes. After a conclusion, reopen Messenger for **Review run** or **New game**. A confirmed new game replaces the run and private notes while retaining preferences.

All contacts, documents and personal details are fictional. There is no backend, tracking, live chat, device access or external gameplay service.

## Run locally

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. Choose EN or DE and select **Boot system**. The clock starts at 23:47 and waits for game events. Locking returns to boot. Boot again to resume the current windows. Reloading keeps your saved preferences, screen, messages' read states, notifications and file changes but closes the windows. Messages continue with other apps open. Locking or hiding the tab pauses playback. The lock is fictional. Scrolling up keeps your place until you select **Latest messages**. For a fresh playthrough, confirm **Reset save** in Settings. This also clears OS preferences and file changes.

Schema 6 migrates versions 1–5. It keeps existing choices, unsent reports, outcomes and settings. It also saves new pending replies and in-progress comparisons. A completed Chapter 1 save resumes at midnight with your decisions intact. Use a single tab. In-memory sessions cannot persist across reloads. See [authoring and development controls](docs/NARRATIVE.md).

## Investigate

Open **Notes** from the taskbar. Save details from messages and mail, follow the source links, and compare the records. Select an entry in the protected register to highlight it. From Chapter 2 on, use the objective’s source links to open and save individual records. Use the selectable events in Notes to align the historic call and the maintenance record. You can investigate early, ask for up to three hints, star clippings or write private fictional notes. Use only invented text. Notes stay in your local game save.

Deleted essential attachments have read-only copies in Mail. Optional discoveries can change what Alex is able to say. Try `inspect /Pictures/Aurora.webp` in the fictional Terminal or use the image annotation. The [authoring guide](docs/INVESTIGATION.md) contains spoilers.

## Explore NEXUS OS

- Select an icon with a click, then double-click to open it. On touchscreens tap once. The NEXUS launcher lists all nine apps. Right-click a shortcut, running app, file or the desktop for actions.
- Drag the title bar or resize at an edge or corner. Double-click the title bar to maximize or restore. A taskbar button focuses, minimizes or restores its window. Select the taskbar clock to show the desktop.
- Use Tab, Enter or Space to navigate. Arrow keys move between shortcuts and menu items. Escape closes menus and confirmation dialogs. F6 cycles visible windows. Inside a window, Alt + arrows moves it and Alt + Shift + arrows resizes it.
- In Mail, open Leo's image or Mira's document. In File Explorer, double-click a file or select it and choose **Open**. On touchscreens tap the file again or use **Open**. Delete moves a selected file to the Recycle Bin.
- Try `help`, `ls`, `cd Documents` and `cat "North Shore.txt"` in Terminal. Up and Down recall commands. Paths and file names are stable in both languages. Everything runs against the game's virtual disk.
- Use Settings to switch languages, wallpaper or motion, or to shorten dialogue pauses. Volume and reduced flashing are saved for future audio and effects. Save reset and emptying the bin require confirmation.

## Release

Run `npm run package` for strict type checking, production bundling and `unknown-caller-0.5.1.zip`. For an itch.io draft, choose HTML, upload that ZIP, enable in-browser play and try a 1280 × 720 embed. The archive is self-contained. Serve via HTTP since file URLs can block JS modules. Offline cold starts are unsupported.

The designated [GitHub Pages test site](https://krisaux-lgtm.github.io/unknown-caller/) updates automatically after pushes and merges to `main` pass the build and tests. The workflow publishes through `gh-pages` and checks the public game in Chromium. See [testing and deployment](docs/TESTING.md), [architecture](docs/ARCHITECTURE.md), [design](docs/GAME_DESIGN.md), [roadmap](ROADMAP.md) and [changes](CHANGELOG.md).
