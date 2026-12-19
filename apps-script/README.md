# Waiver endpoint — Google Apps Script deployment

`waiver.html` posts the signed form to a Google Apps Script web app. The script
builds a Google Doc with the participant details and embedded signature,
exports it as a PDF, saves it into a Drive folder, and emails the PDF to the
participant. The temporary Doc is trashed — the PDF is the only artifact.

## One-time setup

1. **Create the Drive folder** where waiver PDFs will live (e.g.
   "Waiver Submissions"). Copy its ID from the URL:
   `https://drive.google.com/drive/folders/<FOLDER_ID>`.
2. Open [script.google.com](https://script.google.com) → **New project** →
   delete the default `myFunction` and paste the contents of
   [waiver.gs](waiver.gs).
3. In `waiver.gs`, set `FOLDER_ID` (and `OWNER_COPY_EMAIL` if it should differ
   from the default).
4. **Extensions → Apps Script Usage →** none needed, but do:
   **Project Settings →** no; go to **Deploy → New deployment**:
   - Type: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Authorize the scopes when prompted (Drive, Docs, Gmail send). If Google
   shows "unverified app", click **Advanced → Go to … (unsafe)** — this is
   your own script.
6. Copy the **Web app URL** (`https://script.google.com/macros/s/…/exec`).
7. Paste it into `FORMS_WEBHOOK_URL` in `js/config.js`.

## Testing

- Until `FORMS_WEBHOOK_URL` is set, the form runs in dev mode: the payload
  (including the signature data URL) is logged to the console and the success
  panel shows.
- After deploying, submit a real waiver and confirm: PDF lands in the Drive
  folder, the participant receives the email, and the temporary Google Doc is
  in the trash.

## Sending from your own domain (Resend)

By default emails are sent by the script owner's Gmail (`MailApp`). To send from
an address on your own domain (e.g. `hello@cliffinnadventures.com`) via
[Resend](https://resend.com):

1. Sign up at Resend, go to **API Keys → Create**, and copy the key (`re_…`).
2. In Resend → **Domains → Add domain**, enter your domain and add the SPF /
   DKIM records it shows to your DNS provider. Wait for the domain to verify
   (usually minutes).
3. In the Apps Script editor: **Project Settings → Script Properties → Add
   property**:
   - `RESEND_API_KEY` = your `re_…` key
   - `RESEND_FROM` = sender display, e.g. `Cliff-Inn Adventures <hello@yourdomain.com>`
4. Redeploy as a **new version** (see below) and submit a test waiver.

Until `RESEND_API_KEY` is set, the script keeps using the Gmail fallback, so
nothing breaks mid-setup. The owner-copy email and participant `reply_to` still
go to `OWNER_COPY_EMAIL`.

## Make the PDF look designed (optional template)

By default the PDF is a clean but plain field/value table. For full control
over the look (logo, colors, fonts, your real waiver text), use a Google Doc
as a template:

1. Create a new Google Doc and design it however you like — insert your logo,
   set heading colors, write the full waiver text. Suggestion:
   [docs.new](https://docs.new).
2. Wherever a submission value should appear, type a placeholder in
   **double curly braces**. Available placeholders:

   | Placeholder | Filled with |
   |---|---|
   | `{{fullName}}` | Participant's full name |
   | `{{dateOfBirth}}` | Date of birth |
   | `{{email}}` | Email address |
   | `{{phone}}` | Phone number |
   | `{{emergencyContactName}}` | Emergency contact name |
   | `{{emergencyContactPhone}}` | Emergency contact phone |
   | `{{activity}}` | Programme / activity |
   | `{{activityDate}}` | Activity date |
   | `{{declaration}}` | Declaration acceptance |
   | `{{submittedAt}}` | Submission timestamp |
   | `{{signedOn}}` | Signing date (Asia/Kolkata) |
   | `{{signature}}` | **On its own line** — replaced by the drawn signature image |

   Put `{{signature}}` on a line by itself, under a "Signature" label.
   Any placeholder you don't use is simply left empty.
3. Copy the template's document ID from its URL:
   `https://docs.google.com/document/d/<DOC_ID>/edit`.
4. Paste it into `TEMPLATE_ID` at the top of `waiver.gs`.
5. Redeploy (**New version** — see below) and submit a test waiver.

The script makes a copy of the template for each submission, fills it in, and
exports the copy as PDF — the template itself is never modified. Until
`TEMPLATE_ID` is set, the script keeps using the built-in plain layout.

## Log entries to a Google Sheet (the dashboard)

The script can append every form submission — waivers **and** enquiries — as a
row in a Google Sheet. The sheet is your dashboard: filter, sort, search,
share read-only with your team.

1. In the Apps Script editor, select the `setupSheet` function in the toolbar
   dropdown and click **Run**. Authorize when prompted.
2. Check the execution log (or **View → Logs**): it prints
   `SHEET_ID = …`. A new spreadsheet "Cliff-Inn Submissions" appears in your
   Drive with the header row.
3. Paste that ID into `SHEET_ID` at the top of `waiver.gs`.
4. Redeploy as a **new version** (see below).

From then on every submission adds a row (`submittedAt`, `form`, contact
details, waiver fields, and the waiver's PDF filename in the `pdf` column).
If `SHEET_ID` is empty, sheet logging is silently skipped and everything else
keeps working.

### New Year Camping tab

Submissions from `new-year-camping.html` (`data-form="new-year-camping"`) post
only to this Apps Script and are written to a **`New Year Camping`** tab in
`SHEET_ID` (the Cliffinn Mastersheet). If the tab does not exist yet, the
script creates it and writes the header row automatically:

`submittedAt | fullName | email | phone | package | guests | activity | message | page`

## Updating the script later

After any change to `waiver.gs`, redeploy:
**Deploy → Manage deployments → pencil icon → New version → Deploy** (the
`/exec` URL stays the same).
