# UNKNOWN CALLER • 0.1.0

A technical foundation for a free, single-player browser horror game set in NEXUS OS. This build demonstrates boot, desktop, session locking and English/German preferences. It contains no playable chapters.

Use Node 24 and npm. Run `npm ci`, then `npm run dev`. Choose EN or DE, select Boot system and use Lock session to return. Reload to restore the current screen and language. The session lock is fictional.

Run `npm run package` to type-check, build and create `unknown-caller-0.1.0.zip`. For an itch.io draft, choose HTML, upload that ZIP, enable in-browser play and try a 1280 × 720 embed. The archive is self-contained. Serve via HTTP, since file URLs can block JS modules. Offline cold starts are unsupported.

See [testing](docs/TESTING.md), [architecture](docs/ARCHITECTURE.md), [design](docs/GAME_DESIGN.md), [roadmap](ROADMAP.md) and [changes](CHANGELOG.md).
