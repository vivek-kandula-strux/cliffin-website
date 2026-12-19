# Cliff-In Consent — Web Rewrite

Move the kiosk app off the tablet and into a browser. One web form, one photo per participant, one Google Sheet, one Drive folder. No APK, no SQLite, no USB backup.

Everything for this build lives in this `kiosk/` folder:

```text
kiosk/
  index.html      The kiosk page (self-contained: markup + CSS + JS)
  script/         Google Apps Script project (clasp-managed: kiosk.gs + appsscript.json)
  WEB_REWRITE.md  This file
```

## Stack (smallest thing that works)

| Layer | Choice | Why |
|---|---|---|
| Frontend | Single static HTML page (`index.html`) | Form + camera, no build step, runs on any tablet/laptop browser |
| Camera | `navigator.mediaDevices.getUserMedia` | Browser webcam, no plugin |
| Backend | **Google Apps Script web app** | Zero server; talks natively to Sheets + Drive |
| Storage | Google Sheet (rows) + Google Drive (photos, signature) | Replaces SQLite + local PDFs entirely |

## Flow — four steps

1. **Details.** Customer fills name, phone, age, gender, emergency contact. Optional toggles: **pet** (pet name + pet age) and **kids** (number of kids, then name/age/gender per kid). Photos — one per participant: main person, each kid (own photo), pet (pet together with the person). Continue stays locked until every photo slot is captured.
2. **MPR consent.** Consent text (source: `CONSENT.md`) shown in a scroll box; "Agree and sign" stays locked until the agree checkbox is ticked.
3. **Sign.** Customer signs in a canvas pad (finger/stylus/mouse), clear + retry allowed. Submit sends everything to the Apps Script.
4. **Show team.** "Please show this to our team" screen with a ticket (name, phone, party summary) so staff can confirm the activity, get it started, and assign a boat. Auto-resets after 30 s or on "New customer".

## Backend — Apps Script (`kiosk.gs`)

Bound to a container Sheet. Deployed as a web app (execute as: me, access: anyone). One Drive folder per phone number; one sheet row per participant (main person, each kid, pet), each with its own photo link; the signature PNG is saved in the folder and linked on the main person's row.

Payload fields: `name, phone, age, gender, emergency, kids` (JSON array of `{name, age, gender}`), `pet_name, pet_age`, base64 JPEGs `photo`, `kid_photo_0..N`, `pet_photo`, and base64 PNG `signature`.

**CORS note:** `/exec` answers POST with a 302 redirect whose response lacks CORS headers, so a normal readable `fetch` always fails in the browser ("Failed to fetch"). The page therefore submits with `mode: 'no-cors'` — fire-and-forget: the POST still executes `doPost`, only network errors reject. Side effect: server-side failures are silent (only `navigator.onLine` is checked up front).

### Deploying with clasp

`script/` is a clasp project (`.clasp.json` inside). `clasp push` works for code, **but** clasp strips the `webapp` section from `appsscript.json`, so `clasp deploy` alone produces a deployment with no web-app entry point (404 on `/exec`). After pushing code changes, create the web-app deployment via the Apps Script API or the editor UI (Deploy → Manage deployments → edit → New version) — the deployment URL stays the same across versions.

## Frontend — the two bits that matter

```javascript
// camera
const stream = await navigator.mediaDevices.getUserMedia({ video: true });
video.srcObject = stream;
// capture
canvas.getContext('2d').drawImage(video, 0, 0);
const photo = canvas.toDataURL('image/jpeg', 0.8).split(',')[1]; // base64
// submit — no-cors on purpose: /exec 302-redirects without CORS headers,
// so a readable fetch always fails. Response is unreadable; confirmation
// comes from the JSONP doGet poll instead (verifySubmission).
await fetch(APPS_SCRIPT_URL, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) });
```

- Host `kiosk/` from the repo root (logo path is `../assets/`). HTTPS is required for `getUserMedia`.

## Sheet columns

`Timestamp | Name | Phone | Age | Gender | Emergency Contact | Drive File Link | Direct Image Link | Signature Link`

Kids reuse the person columns (emergency = "Kid of <parent name>"); pets use gender = "Pet" and emergency = "Pet of <parent name>". Signature Link is set on the main person's row only.

## What this replaces / drops

- **Replaces:** Expo app, SQLite, EAS builds, USB/SAF backup, nightly backup job. Sheet + Drive *are* the backup.
- **Drops:** waiver-scroll + PDF generation, staff PIN gate, ride sessions/boat timers, 2-min inactivity wipe, offline mode. Add any of these back only if ops still needs them.
