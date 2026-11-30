# Licensing the classroom server

For the seller of the simulator and for the institutes that buy it. Training and study use only; not for navigation.

## How it works

- The seller has a **key pair**. The private key signs licences and never leaves the seller. The public key is
  shipped in every build as `server/licence-public.pem`.
- A **licence** is a small JSON file for one institute: its name, the number of displays that may work at
  once, the date it was issued and the last day it is good for, and the seller's signature over them.
- The institute puts it in the classroom server's data folder as `data/licence.json`. The server checks it
  offline (no internet needed) and every page asks the server for the state each minute.
- A display counts as working while it has sent its status in the last 3 minutes.

What the page shows in its header (red), and only when something is wrong:

| State | Header | When |
|---|---|---|
| off | nothing | The build has no `server/licence-public.pem`: licensing is switched off |
| ok | nothing | Genuine, not expired, the profile names the licensed institute, displays within the number |
| none | NO LICENCE | No `data/licence.json` |
| invalid | LICENCE NOT VALID | Changed after signing, or signed with another key |
| expired | LICENCE EXPIRED date | The server's date is after the last day of the licence |
| mismatch | PROFILE NOT THE LICENSED INSTITUTE | `data/institute.json` names another institute |
| over | n DISPLAYS, LICENSED FOR m | More displays working than the licence allows |

Holding the mouse over the red text says why. **Nothing stops working**: a class is never cut off in the middle
of an exercise. Whether a lapsed licence should stop the simulator (for example, refuse new exercises after a
period of grace) is a commercial decision that has not been made; it is a small change in `server/server.mjs`.

**What it is not.** The server is plain JavaScript on the institute's own computer, and the single-file version
(`dist/radar-simulator.html` opened without a server) has no licence check at all. Anyone willing to edit the
code can remove the check. The licence keeps honest customers honest and makes copying visible: the licensed
institute's name must match the profile, and that name is on the screen and every printed report. Real
protection comes from the contract (end-user licence agreement) and from support and updates.

## The seller: once

```bash
node scripts/licence.mjs keygen ~/radar-sim-keys
```

This makes `licence-private.pem` (secret; keep it off this repository, which ignores `*private*.pem`, and keep a
backup: without it no further licence can be issued for builds carrying its public key) and
`licence-public.pem`. Copy the public key to `server/licence-public.pem`, commit it, and build: from that build
on, licensing is on.

## The seller: for each institute

```bash
node scripts/licence.mjs issue --key ~/radar-sim-keys/licence-private.pem --institute "Example Maritime Academy" --stations 6 --expires 2027-12-31
```

`--institute` must be the `name` in that institute's profile (`docs/INSTITUTE-PROFILE.md`), letter for letter
(capitals aside). Give the institute the file written; renewing is issuing a new one with a later date.

To check a licence file someone sends back:

```bash
node scripts/licence.mjs check licence-L-2026-11-30-ABC123.json
```

## The institute

Copy the licence file to the server's data folder as `licence.json`. When the server starts it prints what the
licence allows, or what is wrong with it.
