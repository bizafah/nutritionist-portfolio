/**
 * Google Apps Script backend for Dn. Amreen Kaleem Nutrition Portfolio
 *
 * Setup Instructions:
 * 1. Create a new Google Sheet and name the first tab "Reservations".
 * 2. Click Extensions -> Apps Script.
 * 3. Paste this entire code into Code.gs (replace any existing code).
 * 4. Click Deploy -> New deployment.
 * 5. Select type: "Web app".
 * 6. Set "Execute as": Me.
 * 7. Set "Who has access": Anyone.
 * 8. Click Deploy, authorize access, and copy the Web App URL.
 * 9. Paste that URL into GOOGLE_SCRIPT_URL in script.js and admin.html.
 */

const SHEET_NAME = 'Reservations';
const ADMIN_PASSWORD = '1234';

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'Timestamp',
      'Name',
      'Email',
      'Phone',
      'Preferred Date',
      'Service / Plan',
      'Notes / Goal',
      'Status'
    ]);
    sheet.getRange(1, 1, 1, 8).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

/**
 * Save a new reservation row from the contact form
 */
function doPost(e) {
  try {
    const sheet = getSheet();
    let data = {};

    if (e.postData && e.postData.contents) {
      const contentType = e.postData.type || '';
      if (contentType.indexOf('application/json') !== -1) {
        data = JSON.parse(e.postData.contents);
      } else {
        data = e.parameter || {};
      }
    } else {
      data = e.parameter || {};
    }

    const name = (data.name || '').toString().trim();
    const email = (data.email || '').toString().trim();
    const phone = (data.phone || '').toString().trim();
    const date = (data.date || '').toString().trim();
    const service = (data.service || '').toString().trim();
    const message = (data.message || '').toString().trim();

    if (!name || !email || !phone || !date) {
      return jsonResponse({
        ok: false,
        error: 'Please fill in all required fields.'
      });
    }

    const timestamp = Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone() || 'Asia/Karachi',
      'yyyy-MM-dd HH:mm:ss'
    );

    sheet.appendRow([
      timestamp,
      name,
      email,
      phone,
      date,
      service || 'General Consultation',
      message,
      'New'
    ]);

    return jsonResponse({
      ok: true,
      message: 'Reservation saved successfully.'
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err.toString()
    });
  }
}

/**
 * Return all reservations for the password-protected Admin Panel
 * Usage: GET <WEB_APP_URL>?password=1234
 */
function doGet(e) {
  try {
    const password = (e && e.parameter && e.parameter.password) || '';

    if (password !== ADMIN_PASSWORD) {
      return jsonResponse({
        ok: false,
        error: 'Unauthorized: invalid password.'
      });
    }

    const sheet = getSheet();
    const values = sheet.getDataRange().getValues();

    if (values.length <= 1) {
      return jsonResponse({ ok: true, reservations: [] });
    }

    const reservations = values
      .slice(1)
      .map((row, idx) => ({
        rowNumber: idx + 2,
        timestamp: row[0] ? String(row[0]) : '',
        name: row[1] ? String(row[1]) : '',
        email: row[2] ? String(row[2]) : '',
        phone: row[3] ? String(row[3]) : '',
        date: row[4] ? String(row[4]) : '',
        service: row[5] ? String(row[5]) : '',
        message: row[6] ? String(row[6]) : '',
        status: row[7] ? String(row[7]) : 'New'
      }))
      .reverse(); // Newest first

    return jsonResponse({
      ok: true,
      reservations: reservations
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err.toString()
    });
  }
}
