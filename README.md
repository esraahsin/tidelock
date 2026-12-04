# TideLock

**An ocean mystery told through digital evidence.**

A distress signal breaks over the water. A damaged phone is recovered. A public record doesn't match the evidence. In TideLock, players investigate three connected cases, working alongside BEACON to reconstruct what happened.

**[Play TideLock](https://tidelock-nuitdinfo.netlify.app/)**

> TideLock is a fictional educational experience. No real rescue service is contacted, and the incidents, people, and records are fictional.

## The investigation

- **Case 01 — The Broken Wave:** Inspect radio fragments, compare their session and timing, check their integrity, and reconstruct the transmission. Then use the recovered clues to identify a search area.
- **Case 02 — The Ghost in the Backup:** Examine a recovered phone, verify backup fragments against a separately archived receipt, and compare the restored evidence with a public record.
- **Case 03 — The False Witness:** Follow a digital trail across independent records and distinguish what an account, a session, and other evidence can actually prove.

BEACON provides optional hints if you need a nudge. The investigation is designed to be explored on desktop or mobile.

## What you'll practice

- Reading hexadecimal and ASCII representations of data
- Comparing checksums and recognizing that a valid fragment can still belong to an older transmission
- Using SHA-256 hashes to compare recovered data with an independently preserved receipt
- Correlating request IDs, sessions, and sources across records
- Separating evidence from assumptions when reaching a conclusion

The XOR checksum in the game is a simplified teaching tool, **not** a secure way to authenticate messages. A hash comparison depends on the trustworthiness of the reference digest; a hash alone does not prove who created the data.

## Run locally

TideLock is a static, client-side application. It does not need a database, a backend, or an npm build.

1. Clone the repository:

   ```bash
   git clone https://github.com/esraahsin/tidelock.git
   cd tidelock
   ```

2. Start a local web server. For example, with Python:

   ```bash
   python -m http.server 8000
   ```

   On some systems, use `python3` instead of `python`.

3. Open [http://localhost:8000](http://localhost:8000) in a modern browser.

The ocean scene uses WebGL and loads Three.js from a CDN, so an internet connection is required for that dependency. The backup verification uses browser cryptography, which requires a secure context such as HTTPS or localhost.

## Project structure

```text
tidelock/
├── index.html          # Ocean landing page and 3D scene
├── case01.js           # Radio transmission investigation
├── case02.js           # Phone backup investigation
├── case03.js           # Final evidence investigation
├── case-design.css     # Investigation interface styles
└── assets/             # Case artwork
```

## Deployment

The repository is connected to Netlify for continuous deployment. Changes pushed to `main` are deployed automatically when Netlify's Git integration is enabled. No build command is needed; the repository root is the publish directory.

The game runs in the browser. Investigation progress is not saved between reloads. Because this is a client-side game, its files—including puzzle data—are available to anyone who can access the site; it should not be used to store secrets.
