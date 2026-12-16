# Verification and deployment

## Repeatable checks

Use Node 24. Run `npm ci` and install Chromium with `npx playwright install chromium` or set `CHROMIUM_PATH` to an installed executable.

1. Run `npm test` for the event reducer, storage and migration, file and terminal services and window geometry.
2. Run `npm run package` for strict TypeScript checking, a relative Vite production build and ZIP creation. Repeat before browser tests whenever source changes.
3. Run `npm run e2e`. Playwright starts Vite preview on loopback port 4173. The archive test serves ZIP entries under a nested URL and fails on missing requests. The touch drag test uses Chromium's DevTools Protocol.
4. Run `unzip -t unknown-caller-0.2.0.zip` and `unzip -Z1 unknown-caller-0.2.0.zip`. Confirm root `index.html`. Inspect the script and stylesheet paths with `unzip -p unknown-caller-0.2.0.zip index.html`.
5. Inspect the screenshots under `test-results/`. Set `SCREENSHOTS` to an absolute output directory to keep the viewport captures outside the Playwright report. Captures include all apps at 1280 × 720 and desktop and Messenger at 1920 × 1080, 1024 × 768, 1180 × 820, 640 × 360 and 375 × 667.

## Owner checks

- Try a private itch.io HTML embed, window resizing and fullscreen in Chrome, Safari, Firefox and Edge. Try iPadOS landscape with actual touch and the software keyboard.
- Switch languages, boot, lock, resume and reload. Test reduced motion and wallpaper selection. Confirm the storage warning where browser storage is blocked.
- Open multiple windows, move and resize at the edges, maximize and restore, then cycle with F6. Check keyboard focus, touch targets and the taskbar after shrinking the embed.
- Open both notification actions, change chats, inspect attachments and scroll the long text. Delete a photo, check Mail and Terminal, then restore it. Cancel both destructive dialogs before testing confirmation with a disposable save.
- After page load, disable networking and try the same apps. The game has no runtime network dependency beyond loading its bundled assets.

## Publish the test site after merge

The inspected v0.1.0 repository contains built files and `.nojekyll` on `gh-pages`. There is no deployment workflow in the inspected `main` tree. Merging source alone does not copy files to that branch.

1. Review the v0.2.0 pull request, select **Merge pull request** and confirm the merge into `main`.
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
git -C ../unknown-caller-pages rm -- 'assets/index-*.js' 'assets/index-*.css' 'assets/lookout-*.webp'
cp -R dist/. ../unknown-caller-pages/
touch ../unknown-caller-pages/.nojekyll
git -C ../unknown-caller-pages add index.html assets .nojekyll
git -C ../unknown-caller-pages diff --cached --stat
```

4. Check the staged changes. If they match the v0.2.0 build, publish with a normal fast-forward push. If the branch advanced, stop and rebuild from the updated branch.

```sh
git -C ../unknown-caller-pages commit -m "Publish UNKNOWN CALLER v0.2.0 on GitHub Pages"
git -C ../unknown-caller-pages push origin HEAD:refs/heads/gh-pages
git worktree remove ../unknown-caller-pages
```

5. Wait for the GitHub Pages build and deployment to succeed. Open [the designated test site](https://krisaux-lgtm.github.io/unknown-caller/) in a fresh session. Check the boot footer for v0.2.0, verify that assets load under `/unknown-caller/`, open an attachment and reload the desktop.
