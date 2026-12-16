# Verification

Use Node 24, run npm ci and install Chromium with npx playwright install chromium or set CHROMIUM_PATH to an installed executable.

1. Run `npm test` for reducer and persistence checks.
2. Run `npm run package` for strict type checking, production bundling and ZIP creation. Repeat before browser tests whenever source changes.
3. Run `npm run e2e`. Playwright starts Vite preview on loopback port 4173. The archive test intercepts requests locally and serves ZIP entries under a nested URL.
4. Run `unzip -t unknown-caller-0.1.0.zip` and check for root index.html.

The v0.1.0 run passed 9 unit and 3 Chromium tests using CHROMIUM_PATH=/usr/bin/chromium. English boot and German desktop screenshots were visually inspected at 1280 × 720.

Owner checks before distribution include trying an unpublished itch.io embed in Firefox and Safari, entering fullscreen, resizing and testing keyboard navigation. Switch languages, boot, reload and lock. Verify persistence where permitted and a visible storage warning where denied. Confirm that after loading, controls work with networking disabled. No hosted embed or cross-browser results have been verified.
