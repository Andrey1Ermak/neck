// Neck & Thoracic — sync storage (Google Apps Script web app).
// Data is kept in one JSON file in your Google Drive: neck-thoracic-sync.json
// Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
const NAME = 'neck-thoracic-sync.json';

function file_() {
  const it = DriveApp.getFilesByName(NAME);
  return it.hasNext() ? it.next() : DriveApp.createFile(NAME, '{}', MimeType.PLAIN_TEXT);
}

function out_(text) {
  return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return out_(file_().getBlob().getDataAsString() || '{}');
}

function doPost(e) {
  const body = e && e.postData ? e.postData.contents : '';
  JSON.parse(body); // reject anything that is not JSON
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try { file_().setContent(body); } finally { lock.releaseLock(); }
  return out_('{"ok":true}');
}
