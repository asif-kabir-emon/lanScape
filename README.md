# LANScope

A local-only web tool for scanning devices on your LAN, viewing Wi-Fi information, and checking active TCP ports.

## Run

```bash
npm start
```

Open:

```text
http://localhost:4173
```

## Mac app / DMG

Build an installable macOS DMG:

```bash
npm run dmg
```

The installer is written to:

```text
dist/LANScope-1.0.0-arm64.dmg
```

Test the desktop app without creating a DMG:

```bash
npm run desktop
```

## Notes

- The app runs on your device and does not send scan data anywhere.
- The DMG is unsigned for local use. macOS may require right-clicking the app and choosing Open the first time.
- Device discovery uses your system network commands plus lightweight TCP checks.
- Wi-Fi details depend on what your operating system exposes to normal user processes.
- Port scanning only checks the target/ports you request from the browser UI.
