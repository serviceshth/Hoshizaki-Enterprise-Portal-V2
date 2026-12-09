/**
 * ============================================================================
 * HOSHIZAKI (THAILAND) — Google Apps Script V.1211.0 Add-On
 * Handler for: SUBMIT_AI_FEEDBACK_AND_EMAIL
 *  - Logs every Voice/AI feedback into Google Sheets tab "AI_Change_Requests"
 *  - Sends email strictly To: noparin@hoshizaki.co.th
 *  - CCs: thanakrit@hoshizaki.co.th, suzuki@hoshizaki.co.th
 * ============================================================================
 */
function handleSubmitAiFeedbackAndEmail_(payload) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheetName = payload.sheetTab || 'AI_Change_Requests';
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    sheet.appendRow([
      'Request ID', 'Timestamp', 'Staff ID', 'Staff Name', 'Department',
      'Active Screen / Menu', 'AI Engine', 'Summary / Voice Transcript',
      'Email To', 'Email CC', 'Status'
    ]);
    sheet.getRange(1, 1, 1, 11).setFontWeight('bold').setBackground('#002B49').setFontColor('#FFFFFF');
  }

  var rec = payload.record || {};
  sheet.appendRow([
    rec.id || ('REQ-' + Date.now()),
    rec.ts || new Date().toISOString(),
    rec.staffId || '',
    rec.staffName || '',
    rec.department || '',
    rec.activeScreen || '',
    rec.aiEngine || 'Google Gemini',
    rec.summary || '',
    'noparin@hoshizaki.co.th',
    'thanakrit@hoshizaki.co.th, suzuki@hoshizaki.co.th',
    rec.status || 'PENDING_ADMIN'
  ]);

  var mail = payload.emailDispatch || {};
  GmailApp.sendEmail(
    'noparin@hoshizaki.co.th',
    mail.subject || ('[Hoshizaki Portal Feedback] ' + (rec.department || '') + ' - ' + (rec.staffName || '')),
    mail.body || (rec.summary || ''),
    {
      cc: 'thanakrit@hoshizaki.co.th, suzuki@hoshizaki.co.th',
      name: 'HOSHIZAKI Enterprise Portal Bot'
    }
  );

  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', requestId: rec.id }))
    .setMimeType(ContentService.MimeType.JSON);
}
