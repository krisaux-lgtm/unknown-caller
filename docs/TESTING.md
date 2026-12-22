# Verification and deployment

## Repeatable checks

Use Node 24. Run `npm ci` and install Chromium with `npx playwright install chromium` or set `CHROMIUM_PATH` to an installed executable.

1. Run `npm test` for the event reducer, storage and migration, file and terminal services and window geometry.
2. Run `npm run package` for strict TypeScript checking, a relative Vite production build and ZIP creation. Repeat before browser tests whenever source changes.
3. Run `npm run e2e`. Playwright starts Vite preview on loopback port 4173. The archive test serves ZIP entries under a nested URL and fails on missing requests. The touch drag test uses Chromium's DevTools Protocol.
4. Run `unzip -t unknown-caller-0.5.1.zip` and `unzip -Z1 unknown-caller-0.5.1.zip`. Confirm root `index.html`. Inspect the script and stylesheet paths with `unzip -p unknown-caller-0.5.1.zip index.html`.
5. Inspect the screenshots under `test-results/`. Set `SCREENSHOTS` to an absolute output directory to keep the viewport captures outside the Playwright report. Captures include all apps at 1280 × 720 and desktop and Messenger at 1920 × 1080, 1024 × 768, 1180 × 820, 640 × 360 and 375 × 667.

## Chapter coverage

Run `npm run e2e -- --workers=1` on resource-constrained systems. Playwright uses the production assets with a controlled browser clock for narrative tests. It exercises three complete approaches, an unanswered message, hidden-document suspension via a simulated visibility event, lock, background delivery behind another app, minimize, close, saved typing, language changes, older history, a mail attachment, touch, keyboard and reset. The production API check ensures the console inspector is absent.

The graph test counts 673,326 complete decision sequences. It memoizes equivalent futures at choices using the node, clock, number of decisions and every flag or variable consulted downstream. All 74 incoming IDs and 40 reply IDs must be visited. Any stranded path, cycle, unreachable ID, incorrect decision count, timestamp or checkpoint fails verification. A separate test saves and loads every phase of three routes while removing the guest copy and using its archive. The graph traversal makes every evidence option available to enumerate the structural paths. Separate reducer and browser tests exercise actual clue conditions. This coverage combines deterministic simulation with real Chromium automation. Human reading time and subjective tension need separate testing.

## Historical v0.4 investigation checks

The original 44 Vitest cases and 22 Chromium cases remain. Schema assertions now expect version 4 and reserve 5 for unsupported data. Story counts include the four new exchanges. The routes perform the required investigations and explicitly reselect the guest copy when Mail retained the booking. Run the entire suite after packaging. The prebuild step also runs the investigation tests in isolation.

The two additional browser routes use the production bundle and controlled clock. The thorough route retries deductions and a code, reloads, searches and filters, checks an evidence source, inspects metadata through Terminal and challenges the clerk with a photo. The German 640 × 360 route mixes keyboard and emulated touch and injects a purged save at the second pause to exercise both archive copies. Capture names include hint, locked, locked-password, inspection, terminal-inspect, photo, deduction-WIDTH, key-compact and confrontation.

## Human playtest checklist

- Time both minimal and curious runs. Note where the player first spots the early key issue, how they interpret the reference, and whether they can explain the order of the call and handover.
- Enter a meeting time instead of a departure. Try all three hints and switch languages. Check that the selected register line and earned dialogue survive a reload.
- Try both a spare-key question and withholding the name. Purge both records before reading them, dismiss the alerts and recover through Mail. Verify a completed 0.3.0 save before resetting.

- Start from a disposable save in each language. Without a walkthrough, find the first notification, switch conversations and explain why the night clerk got in touch.
- Try giving the train time, claiming to be alone and saying nothing. Compare what the clerk volunteers. Change tactics midway. Confirm earlier decisions still matter.
- Time an unhurried run with and without reading the guest copy. Note any delay that feels like a stalled app. Check the German phrasing aloud.
- Reload during typing, hide the tab, lock and return. Review older messages while another arrives. Verify the newest-message control, final day change, midnight handoff and Continue action.
- Reopen a completed save, cancel reset once, then confirm and verify a clean boot. Check migration with disposable saves from all four previous builds.

## Compatibility checks

- Try a private itch.io HTML embed, window resizing and fullscreen in Chrome, Safari, Firefox and Edge. Try iPadOS landscape with actual touch and the software keyboard.
- Switch languages, boot, lock, resume and reload. Test reduced motion and wallpaper selection. Confirm the storage warning where browser storage is blocked.
- Open multiple windows, move and resize at the edges, maximize and restore, then cycle with F6. Check keyboard focus, touch targets and the taskbar after shrinking the embed.
- Open both notification actions, change chats, inspect attachments and scroll the long text. Delete a photo, check Mail and Terminal, then restore it. Cancel both destructive dialogs before testing confirmation with a disposable save.
- After page load, disable networking and try the same apps. The game has no runtime network dependency beyond loading its bundled assets.

## Automatic GitHub Pages deployment

The [Pages workflow](../.github/workflows/pages.yml) runs after pushes to `main`, including merges. The repository uses **Settings → Pages → Deploy from a branch → gh-pages → / (root)**. Keep that setting and the existing branch environment protection. No personal token or external service is required.

1. The build job installs the locked dependencies under Node 24, runs Vitest, compiles strict TypeScript, creates the Vite bundle and itch.io ZIP, then runs the full Chromium suite. Only the tested `dist` directory becomes a deployment artifact. Failed builds leave the published site unchanged.
2. The deployment job updates generated assets on `gh-pages` with a fast-forward push. It preserves `.nojekyll`, writes the source revision to `source-commit.txt` and checks for a Pages build matching the resulting commit. If the branch push did not start one, the job explicitly requests a build. Only this job needs write permissions.
3. The verification job opens [the public testing URL](https://krisaux-lgtm.github.io/unknown-caller/) in a fresh Chromium context. It compares the HTML digest with the tested build, checks the source revision, reads the boot version from the rendered game and boots to 23:47. It retries while the CDN updates.

Inspect [workflow runs](https://github.com/krisaux-lgtm/unknown-caller/actions/workflows/pages.yml) for build, deployment and verification results. If a service interruption occurs, use **Run workflow** on the latest `main`. To verify an existing deployment locally, build the matching revision, install Chromium and run `node scripts/verify-pages.mjs`. For rollback, revert the affected change on `main` through normal review. The same workflow will build and publish the reverted version.

## Full story · spoilers

Run the standard commands above. Prebuild includes investigation, Chapter 1 and night tests. The continuation checker traverses routing states per chapter using scene, chapter and the decisions that affect later edges, holding the initial evidence context fixed. It checks both extremes of optional evidence. Intentional preview returns are checked separately from forward edges. Wording variants, optional evidence combinations, deletion and histories are sampled. No global Cartesian path count is claimed.

The schema 3 fixture was serialized by the original reducer and save function at 36043b6, taking the second available reply at each pause. Route E loads that snapshot. Routes A–D and F start at boot. Browser tests use ordinary UI actions, a controlled clock and production assets. For a real timer run use NATURAL=1 npm run e2e -- --workers=1 -g 'Full B'. This still answers automatically. Keep SCREENSHOTS outside the repository. Separate the spoilers subfolder before sharing. Human testers should receive only [this sheet](PLAYTEST.md).

## v0.5.1 verification

- The original 64 Vitest and 30 Playwright regressions remain. Save-format assertions now expect schema 6, with 7 used for an unknown future schema. Full routes collect the new sources at their delivery points, select both timeline anchors, choose a reconstruction record and advance the controlled clock between timed turns. The route logic, checkpoints and outcomes remain asserted.
- The schema 5 fixture was exported by the unmodified reducer at cc7d7de. It covers an in-progress timeline with a purged source and requested hint, an unsent report and a completed ending. The retired single-anchor wrong selection is cleared when migrating to the two-event worksheet.
- New checks exercise source eligibility and recovery, valid discovery order, invalid links, locale changes during a puzzle, queued reply identity and reload, faster playback, closed Messenger, hidden tabs and a locked session. The hidden-tab events are simulated in Chromium. The system’s actual lock UI is used.
- Use `SCREENSHOTS=/absolute/folder CHROMIUM_PATH=/usr/bin/chromium npm run e2e -- --workers=2` for screenshots and per-route metrics. Use `NATURAL=1` with `-g 'Full B'` for a single normal-speed production run. `PLAYWRIGHT_PORT=4174` allows it to run beside the default suite. Button activations count trusted browser button events through the ending. The word count is an estimate based on unique authored messages, selected replies, comparison prompts and records encountered on the route. It excludes optional hint text, other unselected replies and most interface labels.
