/**
 * IBC Topic Suggestions: Google Sheet backend.
 *
 * Paste this into a new project at https://script.google.com (or the sheet's
 * Extensions > Apps Script), then Deploy > New deployment > Web app:
 *   Execute as: Me
 *   Who has access: Anyone
 * Copy the web app URL (ends in /exec) into config.js as API_URL.
 *
 * GET  -> list of speakers from the "Speakers" tab
 * POST -> adds one row to the "Suggestions" tab (topic ideas)
 *         or to the "Speaker Suggestions" tab (new speakers; created on first use)
 */

var SUGGESTIONS_TAB = "Suggestions";
var SPEAKERS_TAB = "Speakers";
var SPEAKER_SUGGESTIONS_TAB = "Speaker Suggestions";
var SPEAKER_SUGGESTIONS_HEADERS = ["Timestamp", "Speaker name", "Organisation", "City / country", "Speaker / admin contact", "Profile link", "Why a good speaker", "Suggested by", "Suggester phone"];
var TIME_ZONE = "Asia/Singapore";
// The "IBC Topic Suggestions" Google Sheet (from its URL: /spreadsheets/d/<ID>/edit)
var SHEET_ID = "11ftpETaiRuZrl9TFALkqPIxsSfj4SM02wuxGbXGNQnQ";

function book() {
  return SpreadsheetApp.openById(SHEET_ID);
}

// Speakers tab columns: Order | Name | Photo URL | Show on site
function doGet() {
  var sheet = book().getSheetByName(SPEAKERS_TAB);
  var rows = sheet.getDataRange().getValues().slice(1);
  var speakers = rows
    .filter(function (r) {
      return String(r[1]).trim() && String(r[3]).trim().toUpperCase() !== "NO";
    })
    .sort(function (a, b) {
      return (Number(a[0]) || 9999) - (Number(b[0]) || 9999);
    })
    .map(function (r) {
      return { name: String(r[1]).trim(), photo: String(r[2] || "").trim() };
    });
  return json({ ok: true, speakers: speakers });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var data = JSON.parse(e.postData.contents);
    var now = Utilities.formatDate(new Date(), TIME_ZONE, "yyyy-MM-dd HH:mm");
    var clean = function (key) { return plainText(String(data[key] || "").trim()); };

    if (data.type === "speaker") {
      // Speaker Suggestions tab: Timestamp | Speaker name | Organisation | City / country | Speaker / admin contact | Profile link | Why a good speaker | Suggested by | Suggester phone
      var required = ["speaker", "organisation", "city", "phone", "link", "why", "name", "namePhone"];
      for (var i = 0; i < required.length; i++) {
        if (!clean(required[i])) return json({ ok: false, error: "Missing " + required[i] });
      }
      speakerSuggestionsTab().appendRow([
        now, clean("speaker"), clean("organisation"), clean("city"), clean("phone"), clean("link"), clean("why"), clean("name"), clean("namePhone")
      ]);
      return json({ ok: true });
    }

    // Suggestions tab: Timestamp | Speaker | Topic suggestion(s) | Name
    if (!clean("speaker") || !clean("topic")) return json({ ok: false, error: "Missing speaker or topic" });
    book().getSheetByName(SUGGESTIONS_TAB).appendRow([now, clean("speaker"), clean("topic"), clean("name")]);
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Finds the Speaker Suggestions tab (creating it the first time) and keeps
// its header row up to date. New columns are only ever added at the end,
// so rows saved earlier stay lined up.
function speakerSuggestionsTab() {
  var ss = book();
  var sheet = ss.getSheetByName(SPEAKER_SUGGESTIONS_TAB) || ss.insertSheet(SPEAKER_SUGGESTIONS_TAB);
  var n = SPEAKER_SUGGESTIONS_HEADERS.length;
  var header = sheet.getRange(1, 1, 1, n);
  if (header.getValues()[0].join("|") !== SPEAKER_SUGGESTIONS_HEADERS.join("|")) {
    header.setValues([SPEAKER_SUGGESTIONS_HEADERS])
      .setFontWeight("bold").setFontColor("#4b2e2b").setBackground("#f0dba3");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Stops text like "=...", "- ..." or "+65 ..." from being read as a formula.
function plainText(s) {
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
