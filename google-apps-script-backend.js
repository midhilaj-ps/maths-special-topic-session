/**
 * =========================================================================
 * SIMMATHS - Google Apps Script Cloud Database Connector (Google Drive / Sheets)
 * =========================================================================
 * 
 * Free $0/month Cloud Database Backend for SIMMATHS Online Maths Training by EEYES.
 * Connects your portal to your 1 TB Google Drive / Google Sheets storage.
 * 
 * HOW TO DEPLOY:
 * 1. Open your Google Drive (https://drive.google.com).
 * 2. Create a new Google Spreadsheet named "SIMMATHS_DATABASE".
 * 3. In the Spreadsheet menu, go to: Extensions > Apps Script.
 * 4. Delete any code in Code.gs and PASTE ALL OF THIS SCRIPT.
 * 5. Click the blue "Deploy" button at top right > "New deployment".
 * 6. Under "Select type", choose "Web app".
 * 7. Set:
 *    - Description: "SIMMATHS Cloud API"
 *    - Execute as: "Me"
 *    - Who has access: "Anyone"
 * 8. Click "Deploy", authorize access with your Google account, and COPY the Web App URL.
 * 9. In the SIMMATHS Admin Portal under "Google Drive & Cloud Database", paste the Web App URL and click "Save URL"!
 */

var MAX_PAYLOAD_CHARS = 500000;

function isAuthorizedRequest(e, parsedBody) {
  // Optional Shared Secret Firewall: in Apps Script -> Project Settings -> Script Properties,
  // set SIMMATHS_API_KEY to lock cloud read/writes to authorized portal syncs only.
  var expectedKey = PropertiesService.getScriptProperties().getProperty("SIMMATHS_API_KEY");
  if (!expectedKey) return true;
  var provided = (e && e.parameter && e.parameter.key) || (parsedBody && parsedBody.authToken) || "";
  return provided === expectedKey;
}

function hasUnsafePayload(raw) {
  return /<script\b|javascript:|vbscript:|on(?:error|load)\s*=/i.test(raw || "");
}

function doGet(e) {
  try {
    if (!isAuthorizedRequest(e, null)) {
      return ContentService.createTextOutput(JSON.stringify({ status: "FORBIDDEN", message: "Invalid API key" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName("PortalData");
    if (!sheet) {
      sheet = ss.insertSheet("PortalData");
      sheet.getRange("A1").setValue("{}");
    }
    
    var data = sheet.getRange("A1").getValue();
    if (!data) data = "{}";
    
    return ContentService.createTextOutput(data)
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  try {
    var postData = "";
    if (e && e.postData && e.postData.contents) {
      postData = e.postData.contents;
    }

    if (postData.length > MAX_PAYLOAD_CHARS) {
      return ContentService.createTextOutput(JSON.stringify({ status: "REJECTED", message: "Payload too large" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    if (hasUnsafePayload(postData)) {
      return ContentService.createTextOutput(JSON.stringify({ status: "BLOCKED", message: "Unsafe script payload rejected" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var parsed = {};
    if (postData) {
      parsed = JSON.parse(postData); // Reject malformed non-JSON probes
    }
    if (!isAuthorizedRequest(e, parsed)) {
      return ContentService.createTextOutput(JSON.stringify({ status: "FORBIDDEN", message: "Unauthorized sync request" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName("PortalData");
    if (!sheet) {
      sheet = ss.insertSheet("PortalData");
    }
    
    if (postData) {
      sheet.getRange("A1").setValue(postData);
      sheet.getRange("B1").setValue(new Date().toISOString()); // Timestamp
    }
    
    var response = {
      status: "SUCCESS",
      message: "SIMMATHS Database successfully synced to Google Drive",
      timestamp: new Date().toISOString()
    };
    
    return ContentService.createTextOutput(JSON.stringify(response))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    var errorResponse = {
      status: "ERROR",
      message: err.toString()
    };
    return ContentService.createTextOutput(JSON.stringify(errorResponse))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
