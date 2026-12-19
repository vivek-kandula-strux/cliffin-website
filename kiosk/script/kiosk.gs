/**
 * Cliff-In kiosk consent backend.
 *
 * Bound to a container Sheet. Deploy as a web app
 * (Execute as: Me, Access: Anyone). The kiosk page
 * (kiosk/index.html) POSTs form fields plus one base64
 * JPEG per participant: photo (main person), kid_photo_0..N,
 * pet_photo.
 *
 * Appends one row per participant to the sheet and saves
 * every photo plus the signature into a Drive folder named
 * by phone number.
 *
 * Sheet columns:
 * Timestamp | Name | Phone | Age | Gender | Emergency Contact | Drive File Link | Direct Image Link | Signature Link
 * (Signature Link is filled on the main person's row only.)
 */

const SHEET = SpreadsheetApp.getActiveSheet();
const ROOT = DriveApp.getFolderById('180S3-Ox3BtCYkZy3kOQJ5_sr8ncU6Dyr'); // one folder per customer
const HEADERS = ['Timestamp', 'Name', 'Phone', 'Age', 'Gender', 'Emergency Contact', 'Drive File Link', 'Direct Image Link', 'Signature Link'];

function doPost(e) {
  const d = e.parameter;
  if (!d.name || !d.phone || !d.photo) {
    return ContentService.createTextOutput('missing fields').setStatusCode(400);
  }
  ensureHeaders();
  const folder = getOrCreateFolder(d.phone);

  const sigFile = d.signature
    ? folder.createFile(Utilities.newBlob(Utilities.base64Decode(d.signature), 'image/png', 'signature.png'))
    : null;

  appendParticipant(folder, [new Date(), d.name, d.phone, d.age, d.gender, d.emergency], d.photo, 'photo.jpg', sigFile ? sigFile.getUrl() : '');

  let kids = [];
  try {
    kids = JSON.parse(d.kids || '[]');
    if (!Array.isArray(kids)) kids = [];
  } catch (err) {
    kids = [];
  }
  kids.forEach(function (kid, i) {
    appendParticipant(
      folder,
      [new Date(), kid.name, d.phone, kid.age, kid.gender, 'Kid of ' + d.name],
      d['kid_photo_' + i],
      'kid' + (i + 1) + '.jpg',
      ''
    );
  });

  if (d.pet_name) {
    appendParticipant(
      folder,
      [new Date(), d.pet_name, d.phone, d.pet_age, 'Pet', 'Pet of ' + d.name],
      d.pet_photo,
      'pet.jpg',
      ''
    );
  }

  return ContentService.createTextOutput('ok');
}

function appendParticipant(folder, row, photoBase64, fileName, signatureUrl) {
  const file = folder.createFile(Utilities.newBlob(Utilities.base64Decode(photoBase64), 'image/jpeg', fileName));
  SHEET.appendRow([row[0], row[1], row[2], row[3], row[4], row[5], file.getUrl(), 'https://drive.google.com/uc?id=' + file.getId(), signatureUrl]);
}

function doGet(e) {
  const p = e.parameter;
  const values = SHEET.getDataRange().getValues();
  const cutoff = Date.now() - 3 * 60 * 1000;
  const found = values.some(function (row, i) {
    return i > 0 &&
      String(row[1]) === String(p.name) &&
      String(row[2]) === String(p.phone) &&
      row[0] instanceof Date && row[0].getTime() >= cutoff;
  });
  const payload = JSON.stringify({ found: found });
  return ContentService.createTextOutput(p.callback ? p.callback + '(' + payload + ')' : payload)
    .setMimeType(p.callback ? ContentService.MimeType.JAVASCRIPT : ContentService.MimeType.JSON);
}

function getOrCreateFolder(name) {
  const it = ROOT.getFoldersByName(name);
  return it.hasNext() ? it.next() : ROOT.createFolder(name);
}

function ensureHeaders() {
  if (!SHEET.getRange(1, 1).getValue()) {
    SHEET.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  }
}
