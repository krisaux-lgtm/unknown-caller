# Verification and deployment

## Repeatable checks

Use Node 24. Run `npm ci` and install Chromium with `npx playwright install chromium` or set `CHROMIUM_PATH` to an installed executable.

1. Run `npm test` for the event reducer, storage and migration, file and terminal services and window geometry.
2. Run `npm run package` for strict TypeScript checking, a relative Vite production build and ZIP creation. Repeat before browser tests whenever source changes.
3. Run `npm run e2e`. Playwright starts Vite preview on loopback port 4173. The archive test serves ZIP entries under a nested URL and fails on missing requests. The touch drag test uses Chromium's DevTools Protocol.
4. Run `unzip -t unknown-caller-0.3.0.zip` and `unzip -Z1 unknown-caller-0.3.0.zip`. Confirm root `index.html`. Inspect the script and stylesheet paths with `unzip -p unknown-caller-0.3.0.zip index.html`.
5. Inspect the screenshots under `test-results/`. Set `SCREENSHOTS` to an absolute output directory to keep the viewport captures outside the Playwright report. Captures include all apps at 1280 × 720 and desktop and Messenger at 1920 × 1080, 1024 × 768, 1180 × 820, 640 × 360 and 375 × 667.

## Chapter coverage

Run `npm run e2e -- --workers=1` on resource-constrained systems. Playwright uses the production assets with a controlled browser clock for narrative tests. It exercises three complete approaches, an unanswered message, hidden-document suspension via a simulated visibility event, lock, background delivery behind another app, minimize, close, saved typing, language changes, older history, a mail attachment, touch, keyboard and reset. The production API check ensures the console inspector is absent.

The graph test counts 289,224 complete decision sequences. It memoizes equivalent futures at choices using the node, clock, number of decisions and every flag or variable consulted downstream. All 70 incoming IDs and 36 reply IDs must be visited. Any stranded path, cycle, unreachable ID, incorrect decision count, timestamp or checkpoint fails verification. A separate test saves and loads every phase of three routes while removing the optional document. This coverage combines deterministic simulation with real Chromium automation. Human reading time and subjective tension need separate testing.

## Human playtest checklist

- Start from a disposable save in each language. Without a walkthrough, find the first notification, switch conversations and explain why the night clerk got in touch.
- Try giving the train time, claiming to be alone and saying nothing. Compare what the clerk volunteers. Change tactics midway. Confirm earlier decisions still matter.
- Time an unhurried run with and without reading the guest copy. Note any delay that feels like a stalled app. Check the German phrasing aloud.
- Reload during typing, hide the tab, lock and return. Review older messages while another arrives. Verify the newest-message control, final day change, offline status and preview checkpoint.
- Reopen a completed save, cancel reset once, then confirm and verify a clean boot. Check migration with disposable saves from both previous builds.

## Compatibility checks

- Try a private itch.io HTML embed, window resizing and fullscreen in Chrome, Safari, Firefox and Edge. Try iPadOS landscape with actual touch and the software keyboard.
- Switch languages, boot, lock, resume and reload. Test reduced motion and wallpaper selection. Confirm the storage warning where browser storage is blocked.
- Open multiple windows, move and resize at the edges, maximize and restore, then cycle with F6. Check keyboard focus, touch targets and the taskbar after shrinking the embed.
- Open both notification actions, change chats, inspect attachments and scroll the long text. Delete a photo, check Mail and Terminal, then restore it. Cancel both destructive dialogs before testing confirmation with a disposable save.
- After page load, disable networking and try the same apps. The game has no runtime network dependency beyond loading its bundled assets.

## Publish the test site after merge

The inspected v0.2.0 Pages branch at `2b7f961` contains built files and `.nojekyll` on `gh-pages`. There is no deployment workflow in the inspected `main` tree at `b19d8f8`. Merging source alone does not copy files to that branch.

1. Review the v0.3.0 pull request, select **Merge pull request** and confirm the merge into `main`.
2. Verify **Settings → Pages** still points at `gh-pages` and `/ (root)`. Preserve existing settings. If a separate publisher has already updated that branch, verify its output before publishing again.
3. From a clean clone use the following commands in a POSIX shell. The temporary worktree is created from the current published branch. Replace only the prior generated files, preserving any other site files and branch history.

```sh
git switch main
git pull --ff-only origin main
npm ci
npm test
npm run package
npm run e2e
git fetch origin gh-pages
git worktree add --detach ../unknown-caller-pages FETCH_HEAD
git -C ../unknown-caller-pages rm -- index.html
git -C ../unknown-caller-pages rm -- 'assets/index-*.js' 'assets/index-*.css' 'assets/lookout-*.webp' 'assets/lake-*.webp'
cp -R dist/. ../unknown-caller-pages/
touch ../unknown-caller-pages/.nojekyll
git -C ../unknown-caller-pages add index.html assets .nojekyll
git -C ../unknown-caller-pages diff --cached --stat
```

4. Check the staged changes. If they match the v0.3.0 build, publish with a normal fast-forward push. If the branch advanced, stop and rebuild from the updated branch.

```sh
git -C ../unknown-caller-pages commit -m "Publish UNKNOWN CALLER v0.3.0 on GitHub Pages"
git -C ../unknown-caller-pages push origin HEAD:refs/heads/gh-pages
git worktree remove ../unknown-caller-pages
```

5. Wait for the GitHub Pages build and deployment to succeed. Open [the designated test site](https://krisaux-lgtm.github.io/unknown-caller/) in a fresh session. Check the boot footer for v0.3.0, verify that assets load under `/unknown-caller/`, wait for UNKNOWN, choose a reply and reload while the contact is typing. Confirm one reply and one answer.
