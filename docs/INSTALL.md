# Installing the simulator at an institute

For the person who sets up the classroom. Training and study use only; not type approved; not for navigation.

**The Windows scripts below were written without a Windows PC to try them on (30 Nov 2026). Try the whole
procedure on one server PC and one display before a class, and report anything that goes wrong.**

## What is needed

- One **server PC** on the classroom network, always on during classes, with **Node.js 18 or later** (LTS from
  nodejs.org; it is not bundled).
- One PC per **display**, and one for the **instructor station**, with Microsoft Edge or Google Chrome.
- The release zip from the supplier, `radar-sim-<version>.zip`, and for a licensed copy the licence file.
- The classroom network set to **Private** in Windows on the server PC.

## Server PC

1. Unpack the zip, for example to the Desktop. Optional: check the files against `SHA256SUMS.txt`.
2. Open PowerShell **as Administrator** in the unpacked folder and run:

   ```
   powershell -ExecutionPolicy Bypass -File install\windows\install-server.ps1
   ```

   Options: `-InstallDir D:\RadarSim` (default `C:\RadarSim`), `-Port 8090` (default 8080).
   It copies the program to the install folder, makes a start-up task "Radar Simulator Server" (starts with
   Windows, before anyone logs in, restarted if it stops), opens the port for private networks only, starts
   the server and prints the addresses of the displays and the instructor station.
3. Copy the licence file to `C:\RadarSim\data\licence.json` and the institute's
   profile, a JSON file made as `docs/INSTITUTE-PROFILE.md` describes (example: `docs/institute.example.json`),
   to `C:\RadarSim\data\institute.json`. No restart is needed: the pages read
   both when they are opened.
4. The station key is in `C:\RadarSim\data\station-key.txt`. At the instructor station make the first
   administrator's account with it (instructor's manual, section 8).

The data folder holds trainees' names and results. The installer lets only Administrators and the system
read it. Back it up with the institute's other records; the server also makes its own daily backups in it.

## Each display, and the instructor's PC

Open PowerShell (as the user who will use the PC; not as Administrator) in the unpacked folder:

```
powershell -ExecutionPolicy Bypass -File install\windows\install-display.ps1 -Server http://192.168.1.10:8080
```

with the address the server printed. This puts a "Radar Simulator" shortcut on the desktop that opens the
simulator full screen (kiosk mode). Add `-AtLogon` to start it at log-on as well, `-Browser chrome` for Chrome.
The shortcuts use a browser profile of their own (`%LOCALAPPDATA%\RadarSimBrowser`), so kiosk mode works even when the browser is already open for other work. That profile treats the classroom server's address as secure, which the "Hold to talk" voice messages need for the microphone.

On the instructor's PC use `-Instructor`: a normal window on the instructor station, so that reports can be
printed.

Kiosk mode hides the address bar and tabs, but Alt+F4 and Alt+Tab still work. To lock a display for
assessments, set up a Windows assigned-access (kiosk) account (instructor's manual, section 12).

## Updating

Unpack the new release and run `install-server.ps1` again with the same options. It stops the server,
replaces the program and starts it again. The `data` folder (records, accounts, licence, profile, backups) is
never touched. Afterwards check the records:

```
cd C:\RadarSim
node scripts\verify-store.mjs C:\RadarSim\data
```

What changed is in `CHANGELOG.md`. Every exercise record keeps the version that marked it.

## Removing

`install\windows\uninstall-server.ps1` (as Administrator) removes the start-up task and the firewall rule. The
program and its data folder are left for the institute to keep or delete under its own rules.

## Without Windows, or without the scripts

On any computer with Node.js 18+: unpack, then in the folder `node server/server.mjs` (port: `PORT=8090`; data
folder: `RADAR_SIM_DATA=/path`). The single file `dist/radar-simulator.html` also works on its own,
double-clicked, without a server: then there is no classroom link, no shared records and no licence check.

## For the supplier: making a release

```bash
npm test
npm run typecheck
npm run build
npm run package
```

`npm run package` refuses to package a page built from another version. It writes `release/radar-sim-<version>/`
and the zip. It never includes a data folder, a private key, the source or the tests.
