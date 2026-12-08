/**
 * ============================================================================
 * HOSHIZAKI (THAILAND) — UNIFIED ENTERPRISE OMNI SUITE & AUTO-SCAN IMPORTER
 * Version: v1210.7-AUTO-SCAN-IMPORTER
 * ============================================================================
 * New in v1210.7:
 * - Single-Button Auto-Scan Multi-Department Excel Importer (?page=import)
 *   Drop ANY department Excel file (Warehouse Stock on Hand, Import GIT Report,
 *   Accounting Sales Details, or Pre-Synced Master) into ONE upload zone:
 *   1. Auto-detects file & sheet type by column fingerprint
 *   2. Automatically strips ALL Unit Price, Cost, Profit & raw stock counts
 *      (Strict No-Price & 3-Tier Stock Policy enforced at ingestion)
 *   3. Upserts & deduplicates into Model_Specs_Catalog, PO_Tracking_Master,
 *      Spare_Parts_Master, Serial_Dealer_Master, and Damage_Hold_Inspection
 * ============================================================================
 */

const APP_VERSION = 'v1210.8-UNIFIED-SINGLE-FILE';

// ----------------------------------------------------------------------------
// 1. CONFIGURATION (MAPPED DIRECTLY TO YOUR EXISTING SCRIPT PROPERTIES)
// ----------------------------------------------------------------------------
function getConfig_() {
  const props = PropertiesService.getScriptProperties();
  let ssId = props.getProperty('SPREADSHEET_ID') || '';
  if (!ssId) {
    try {
      const activeSs = SpreadsheetApp.getActiveSpreadsheet();
      if (activeSs) ssId = activeSs.getId();
    } catch (e) {}
  }
  return {
    spreadsheetId: ssId,
    customerBotToken: props.getProperty('CUSTOMER_LINE_CHANNEL_ACCESS_TOKEN') || props.getProperty('LINE_MAIN_OFFICE_TOKEN') || '',
    demoBotToken: props.getProperty('DEMO_LINE_CHANNEL_ACCESS_TOKEN') || '',
    internalBotToken: props.getProperty('INTERNAL_LINE_CHANNEL_ACCESS_TOKEN') || props.getProperty('LINE_CHANNEL_ACCESS_TOKEN') || '',
    serviceGroupId: props.getProperty('LINE_SERVICE_GROUP_ID') || props.getProperty('LINE_TECH_GROUP_ID') || '',
    salesGroupId: props.getProperty('LINE_SALES_GROUP_ID') || props.getProperty('LINE_SALES_MKT_GROUP_ID') || '',
    adminAlertUserId: props.getProperty('LINE_ADMIN_ALERT_USER_ID') || '',
    geminiApiKey: props.getProperty('GEMINI_API_KEY') || '',
    apiSecretKey: props.getProperty('API_SECRET_KEY') || 'HTH-SECURE-2026',
    pwaWebAppUrl: props.getProperty('PWA_WEB_APP_URL') || '',
    holidayMode: (props.getProperty('HOLIDAY_MODE') || 'AUTO').toUpperCase()
  };
}

function getBotTokenByChannel_(channel, cfg) {
  if (channel === 'internal') return cfg.internalBotToken;
  if (channel === 'demo') return cfg.demoBotToken;
  return cfg.customerBotToken;
}

// ----------------------------------------------------------------------------
// 2. SHEET SCHEMA AUTO-INITIALIZER
// ----------------------------------------------------------------------------
function ensureSheets_(ss) {
  if (!ss) return;
  const schemas = {
    'Serial_Dealer_Master': ['Serial_Number', 'Model', 'Dealer_Name', 'Customer_Name', 'Phone', 'QT_Number', 'PO_Number', 'Install_Date', 'Warranty_End', 'Status'],
    'PO_Tracking_Master': ['PO_Number', 'Dealer_Company', 'Model_Items', 'Qty', 'Order_Date', 'ETA_Date', 'Delivery_Status', 'Tracking_Note'],
    'PO_Company_Templates': ['Company_Keyword', 'PO_Regex', 'Sample_Format', 'Updated_At'],
    'Group_Dealer_Registry': ['Group_ID', 'Group_Name', 'Allowed_Company_Keywords', 'Role_Tier', 'Active'],
    'Admin_Pending_Verify': ['Ticket_ID', 'Created_At', 'Channel', 'User_ID', 'Group_ID', 'Category', 'Query_Text', 'Status', 'Admin_Note', 'Resolved_At'],
    'Model_Specs_Catalog': ['Model', 'Category', 'Dimensions_WxDxH', 'Power_Supply', 'Water_Inlet_Drain', 'Capacity_Info', 'Drawing_360_URL', 'Manual_PDF_URL', 'Stock_Tier', 'Stock_Note'],
    'Spare_Parts_Master': ['Part_Code', 'Part_Prefix', 'Model_Fit', 'Part_Name_TH', 'Part_Name_EN', 'Lead_Time_Status'],
    'Damage_Hold_Inspection': ['Model', 'Serial_Number', 'Condition_Remark', 'Inspection_Link'],
    'Service_Jobs_Log': ['Job_ID', 'Created_At', 'Serial_Number', 'Model', 'Dealer_Name', 'Customer_Name', 'Technician', 'Schedule_Date', 'Status', 'FollowUp_Sent', 'Reminder_Sent']
  };

  Object.keys(schemas).forEach(name => {
    let sh = ss.getSheetByName(name);
    if (!sh) {
      sh = ss.insertSheet(name);
      sh.appendRow(schemas[name]);
      sh.getRange(1, 1, 1, schemas[name].length).setFontWeight('bold').setBackground('#003366').setFontColor('#FFFFFF');
    }
  });
}

// ----------------------------------------------------------------------------
// 3. UNIFIED WEBHOOK, SINGLE-BUTTON IMPORTER UI & PWA ENTRYPOINT
// ----------------------------------------------------------------------------
function doGet(e) {
  const page = (e && e.parameter && e.parameter.page) ? String(e.parameter.page).toLowerCase() : '';
  if (page === 'import' || page === 'uploader') {
    return HtmlService.createHtmlOutput(buildAutoScanImporterHtml_())
      .setTitle('HOSHIZAKI Smart Auto-Scan Importer')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }

  const cfg = getConfig_();
  return ContentService.createTextOutput(JSON.stringify({
    status: 'OK',
    version: APP_VERSION,
    importerUrl: '?page=import',
    hasInternalToken: Boolean(cfg.internalBotToken),
    hasDemoToken: Boolean(cfg.demoBotToken),
    hasCustomerToken: Boolean(cfg.customerBotToken),
    timestamp: new Date().toISOString()
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return ContentService.createTextOutput('NO_PAYLOAD').setMimeType(ContentService.MimeType.TEXT);
    }

    const payload = JSON.parse(e.postData.contents);

    // Route A: LINE Messaging API Webhook
    if (payload && Array.isArray(payload.events)) {
      return handleLineWebhook_(e, payload);
    }

    // Route B: Single-Button Auto-Scan Batch Import
    if (payload && payload.action === 'AUTO_SCAN_IMPORT') {
      const res = processAutoScanImportBatch(payload);
      return ContentService.createTextOutput(JSON.stringify(res)).setMimeType(ContentService.MimeType.JSON);
    }

    // Route C: Hoshizaki Job Service Management PWA JSON Actions
    return handlePwaApiRequest_(payload);
  } catch (err) {
    console.error('Unified doPost Error:', err);
    return ContentService.createTextOutput(JSON.stringify({
      status: 'ERROR',
      message: String(err)
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// ----------------------------------------------------------------------------
// 4. AUTO-SCAN SMART UPSERT ENGINE (CALLED BY UI OR API)
// ----------------------------------------------------------------------------
function processAutoScanImportBatch(payload) {
  const cfg = getConfig_();
  if (!cfg.spreadsheetId) {
    return { status: 'ERROR', message: 'ไม่พบ SPREADSHEET_ID ใน Script Properties' };
  }
  const ss = SpreadsheetApp.openById(cfg.spreadsheetId);
  ensureSheets_(ss);

  const targetSheet = String(payload.targetSheet || '').trim();
  const rows = Array.isArray(payload.rows) ? payload.rows : [];
  if (!targetSheet || !rows.length) {
    return { status: 'OK', inserted: 0, updated: 0 };
  }

  const sh = ss.getSheetByName(targetSheet);
  if (!sh) {
    return { status: 'ERROR', message: 'ไม่พบแท็บ ' + targetSheet };
  }

  const existing = sh.getDataRange().getValues();
  const keyColIdx = (targetSheet === 'Damage_Hold_Inspection') ? 1 : 0; // Serial_Number is col 1 in Damage_Hold_Inspection, col 0 elsewhere
  const indexMap = {};
  for (let i = 1; i < existing.length; i++) {
    const k = String(existing[i][keyColIdx] || '').trim().toUpperCase();
    if (k) indexMap[k] = i + 1;
  }

  let inserted = 0;
  let updated = 0;
  const toAppend = [];

  rows.forEach(r => {
    const keyVal = String(r[keyColIdx] || '').trim().toUpperCase();
    if (!keyVal) return;
    const existingRowNum = indexMap[keyVal];
    if (existingRowNum) {
      sh.getRange(existingRowNum, 1, 1, r.length).setValues([r]);
      updated++;
    } else {
      toAppend.push(r);
      indexMap[keyVal] = existing.length + toAppend.length;
      inserted++;
    }
  });

  if (toAppend.length > 0) {
    sh.getRange(existing.length + 1, 1, toAppend.length, toAppend[0].length).setValues(toAppend);
  }

  return {
    status: 'OK',
    targetSheet: targetSheet,
    inserted: inserted,
    updated: updated
  };
}

function buildAutoScanImporterHtml_() {
  return [
    '<!DOCTYPE html>',
    '<html lang="th">',
    '<head>',
    '  <meta charset="UTF-8" />',
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    '  <title>HOSHIZAKI One-Click Auto-Scan Importer</title>',
    '  <script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"><\/script>',
    '  <style>',
    '    body { font-family: "Segoe UI", Tahoma, sans-serif; background: #f0f4f8; color: #1e293b; margin: 0; padding: 24px; }',
    '    .card { max-width: 820px; margin: 0 auto; background: #fff; border-radius: 16px; box-shadow: 0 10px 25px rgba(0,51,102,0.1); padding: 28px; }',
    '    .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #e2e8f0; padding-bottom: 16px; margin-bottom: 20px; }',
    '    .badge { background: #003366; color: #fff; padding: 5px 14px; border-radius: 999px; font-size: 12px; font-weight: 600; }',
    '    .status-bar { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px 16px; margin-bottom: 18px; font-size: 13px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; }',
    '    .dropzone { border: 2.5px dashed #0284c7; background: #f0f9ff; border-radius: 14px; padding: 36px 20px; text-align: center; transition: 0.2s; }',
    '    .dropzone.dragover { background: #bae6fd; border-color: #0369a1; }',
    '    .btn { background: #003366; color: #fff; border: none; padding: 12px 26px; border-radius: 10px; font-size: 15px; font-weight: 600; cursor: pointer; margin-top: 14px; display: inline-block; }',
    '    .btn:hover { background: #002244; }',
    '    .log { margin-top: 20px; background: #0f172a; color: #e2e8f0; border-radius: 10px; padding: 16px; font-family: monospace; font-size: 13px; max-height: 360px; overflow-y: auto; line-height: 1.65; }',
    '    .ok { color: #4ade80; } .warn { color: #facc15; } .info { color: #38bdf8; } .err { color: #f87171; }',
    '  </style>',
    '</head>',
    '<body>',
    '  <div class="card">',
    '    <div class="header">',
    '      <div>',
    '        <h2 style="margin:0;color:#003366;">❄️ HOSHIZAKI Smart Auto-Scan Importer</h2>',
    '        <p style="margin:4px 0 0;font-size:13px;color:#64748b;">อัปโหลดปุ่มเดียว รองรับไฟล์ทุกแผนก (คลังสินค้า / จัดซื้อ GIT / บัญชี-ขาย / Master)</p>',
    '      </div>',
    '      <span class="badge">' + APP_VERSION + '</span>',
    '    </div>',
    '    <div id="connBar" class="status-bar">⏳ กำลังตรวจสอบการเชื่อมต่อฐานข้อมูล Google Sheet...</div>',
    '    <div id="dropzone" class="dropzone">',
    '      <div style="font-size:40px;">📂</div>',
    '      <div style="font-size:16px;font-weight:600;color:#003366;margin-top:8px;">ลากไฟล์ Excel (.xlsx / .csv) มาวางในกรอบนี้ หรือกดปุ่มด้านล่าง</div>',
    '      <div style="font-size:12px;color:#475569;margin-top:6px;">เลือกพร้อมกันได้หลายไฟล์ ระบบจะแยกแผนกและตัดตัวเลขราคาออกให้อัตโนมัติ</div>',
    '      <label class="btn">',
    '        เลือกไฟล์อัปเดตฐานข้อมูล',
    '        <input id="fileInput" type="file" multiple accept=".xlsx,.xls,.csv" style="display:none" />',
    '      </label>',
    '    </div>',
    '    <div id="log" class="log">พร้อมทำงาน: เลือกไฟล์ Excel เพื่อเริ่ม Auto-Scan และซิงก์เข้า Google Sheet...</div>',
    '  </div>',
    '  <script>',
    '    var logEl = document.getElementById("log");',
    '    var connBar = document.getElementById("connBar");',
    '    var fileInput = document.getElementById("fileInput");',
    '    var dropzone = document.getElementById("dropzone");',
    '    function log(m, c) {',
    '      var d = document.createElement("div");',
    '      if (c) d.className = c;',
    '      d.textContent = "[" + new Date().toLocaleTimeString() + "] " + m;',
    '      logEl.appendChild(d);',
    '      logEl.scrollTop = logEl.scrollHeight;',
    '    }',
    '    window.addEventListener("load", function() {',
    '      if (typeof google !== "undefined" && google.script && google.script.run) {',
    '        google.script.run',
    '          .withSuccessHandler(function(info) {',
    '            if (info && info.connected) {',
    '              connBar.innerHTML = "<span style=\'color:#15803d;font-weight:600;\'>✅ เชื่อมต่อ Google Sheet สำเร็จ: " + info.sheetName + "</span><span>ID: " + info.spreadsheetId + "</span>";',
    '            } else {',
    '              connBar.innerHTML = "<span style=\'color:#b91c1c;font-weight:600;\'>⚠️ ยังไม่ได้ตั้งค่า SPREADSHEET_ID ใน Script Properties</span><span>กรุณาเพิ่ม SPREADSHEET_ID ก่อนอัปโหลด</span>";',
    '              log("⚠️ คำเตือน: ระบบยังไม่พบ SPREADSHEET_ID ใน Script Properties กรุณาตั้งค่าก่อนเริ่มอัปโหลดไฟล์", "warn");',
    '            }',
    '          })',
    '          .withFailureHandler(function(err) {',
    '            connBar.innerHTML = "<span style=\'color:#b91c1c;font-weight:600;\'>❌ ตรวจสอบการเชื่อมต่อไม่สำเร็จ: " + err + "</span>";',
    '          })',
    '          .getImporterDiagnostics_();',
    '      }',
    '    });',
    '    fileInput.addEventListener("change", function(e) {',
    '      if (e.target.files && e.target.files.length) handleFiles(e.target.files);',
    '    });',
    '    dropzone.addEventListener("dragover", function(e) { e.preventDefault(); dropzone.classList.add("dragover"); });',
    '    dropzone.addEventListener("dragleave", function() { dropzone.classList.remove("dragover"); });',
    '    dropzone.addEventListener("drop", function(e) {',
    '      e.preventDefault();',
    '      dropzone.classList.remove("dragover");',
    '      if (e.dataTransfer.files && e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);',
    '    });',
    '    async function handleFiles(files) {',
    '      logEl.innerHTML = "";',
    '      if (typeof XLSX === "undefined") {',
    '        log("❌ โหลดไลบรารีอ่าน Excel (XLSX) ไม่สำเร็จ กรุณารีเฟรชหน้าเว็บหรือตรวจสอบการเชื่อมต่ออินเทอร์เน็ต", "err");',
    '        return;',
    '      }',
    '      try {',
    '        for (var i = 0; i < files.length; i++) {',
    '          var f = files[i];',
    '          log("⏳ กำลังอ่านไฟล์: " + f.name + " (" + (f.size / 1024).toFixed(1) + " KB)...", "info");',
    '          await new Promise(function(r) { setTimeout(r, 80); });',
    '          var buf = await f.arrayBuffer();',
    '          var wb = XLSX.read(buf, { type: "array" });',
    '          log("📑 พบ " + wb.SheetNames.length + " แท็บ: " + wb.SheetNames.join(", "), "info");',
    '          await routeWorkbook(wb);',
    '        }',
    '        log("✅ เสร็จสิ้นการซิงก์ข้อมูลทุกไฟล์เข้าฐานข้อมูลกลาง HOSHIZAKI เรียบร้อย!", "ok");',
    '      } catch (err) {',
    '        log("❌ Error: " + (err && err.message ? err.message : String(err)), "err");',
    '      }',
    '    }',
    '    async function routeWorkbook(wb) {',
    '      var NL = String.fromCharCode(10);',
    '      for (var s = 0; s < wb.SheetNames.length; s++) {',
    '        var name = wb.SheetNames[s];',
    '        var rows = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: "" });',
    '        if (!rows || rows.length < 2) continue;',
    '        var sample = rows.slice(0, 22).map(function(r) { return r.join("|"); }).join(NL);',
    '        if (["Model_Specs_Catalog", "PO_Tracking_Master", "Spare_Parts_Master", "Serial_Dealer_Master", "Damage_Hold_Inspection"].indexOf(name) !== -1) {',
    '          await sendBatches(name, rows.slice(1).filter(function(r) { return r[0] || r[1]; }));',
    '          continue;',
    '        }',
    '        if (sample.indexOf("Serial No") !== -1 && sample.indexOf("Qty Sold Out Stock") !== -1) {',
    '          log("  ↳ ตรวจพบข้อมูลแผนกคลังสินค้า (Stock on Hand & Serials)", "ok");',
    '          var snRows = [], mMap = {}, curM = "", curD = "";',
    '          for (var r = 19; r < rows.length; r++) {',
    '            var row = rows[r];',
    '            if (row[3]) curM = String(row[3]).trim().toUpperCase();',
    '            if (row[4]) curD = String(row[4]).trim();',
    '            if (!curM) continue;',
    '            if (!mMap[curM]) mMap[curM] = { d: curD, oh: 0, oo: 0 };',
    '            mMap[curM].oh += Number(row[22] || 0);',
    '            mMap[curM].oo += Number(row[23] || 0);',
    '            var sn = String(row[12] || "").trim().toUpperCase();',
    '            if (sn) {',
    '              var cust = String(row[29] || "").trim();',
    '              snRows.push([sn, curM, cust || "HOSHIZAKI STOCK", cust || ("Warehouse: " + (row[17] || row[13] || "")), "-", String(row[35] || row[9] || ""), String(row[30] || row[9] || ""), "", "", cust ? "Sold/Delivered" : "In Stock"]);',
    '            }',
    '          }',
    '          var catRows = Object.keys(mMap).map(function(m) {',
    '            var st = mMap[m];',
    '            var t = st.oh > 0 ? "🟢 Ready in Stock" : (st.oo > 0 ? "🟡 Incoming (GIT)" : "🔴 Backorder / Pre-Order");',
    '            return [m, st.d || "HOSHIZAKI", "ติดต่อฝ่ายขายเพื่อรับสเปกขนาด", "220V / 50Hz / 1Ph", "ท่อน้ำดี 1/2 + ท่อน้ำทิ้งอิสระ", "-", "", "", t, "Auto-Scan Sync"];',
    '          });',
    '          await sendBatches("Model_Specs_Catalog", catRows);',
    '          await sendBatches("Serial_Dealer_Master", snRows);',
    '        } else if (sample.indexOf("Item No.") !== -1 && sample.indexOf("Serial No.") !== -1 && sample.indexOf("Remark") !== -1) {',
    '          log("  ↳ ตรวจพบรายการเครื่อง Hold / Damage Inspection", "warn");',
    '          var dmg = [];',
    '          for (var r = 4; r < rows.length; r++) {',
    '            var row = rows[r];',
    '            if (row[1] && row[2]) dmg.push([String(row[1]).trim().toUpperCase(), String(row[2]).trim().toUpperCase(), String(row[3] || "").trim(), String(row[5] || row[4] || "").trim()]);',
    '          }',
    '          await sendBatches("Damage_Hold_Inspection", dmg);',
    '        } else if (sample.indexOf("PO No.") !== -1 && (sample.indexOf("Production Plan") !== -1 || sample.indexOf("Shipment Name") !== -1)) {',
    '          log("  ↳ ตรวจพบข้อมูลแผนกจัดซื้อต่างประเทศ (GIT Report: " + name + ")", "ok");',
    '          var pos = [];',
    '          for (var r = 6; r < rows.length; r++) {',
    '            var row = rows[r];',
    '            var po = String(row[2] || "").trim().toUpperCase(), md = String(row[3] || "").trim().toUpperCase();',
    '            if (po && md && po !== "PO NO.") pos.push([po, String(row[1] || "").trim(), md, row[4] || "", "", String(row[14] || "").trim(), String(row[8] || row[10] || "In Transit").trim(), String(row[16] || "").trim()]);',
    '          }',
    '          await sendBatches("PO_Tracking_Master", pos);',
    '        } else if (sample.indexOf("Product Code") !== -1 && sample.indexOf("Item Categories No.") !== -1) {',
    '          log("  ↳ ตรวจพบไฟล์แผนกบัญชี/ขาย (ตัดตัวเลขราคา/ต้นทุนออกอัตโนมัติ)", "warn");',
    '          var seen = {}, pts = [];',
    '          for (var r = 1; r < rows.length; r++) {',
    '            var row = rows[r];',
    '            if (String(row[16] || "").trim().toUpperCase() === "PARTS") {',
    '              var c = String(row[18] || "").trim(), n = String(row[19] || "").trim();',
    '              if (c && !seen[c]) { seen[c] = 1; pts.push([c, "PRT", "HOSHIZAKI Series", n, n, "พร้อมเบิก"]); }',
    '            }',
    '          }',
    '          await sendBatches("Spare_Parts_Master", pts);',
    '        }',
    '      }',
    '    }',
    '    async function sendBatches(sheet, allRows) {',
    '      if (!allRows.length) return;',
    '      var CHUNK = 500, ins = 0, upd = 0;',
    '      for (var i = 0; i < allRows.length; i += CHUNK) {',
    '        var chunk = allRows.slice(i, i + CHUNK);',
    '        log("     ⏳ ส่งเข้า [" + sheet + "] ชุดที่ " + (Math.floor(i / CHUNK) + 1) + "/" + Math.ceil(allRows.length / CHUNK) + "...", "info");',
    '        var res = await new Promise(function(resolve, reject) {',
    '          google.script.run.withSuccessHandler(resolve).withFailureHandler(reject).processAutoScanImportBatch({ targetSheet: sheet, rows: chunk });',
    '        });',
    '        if (!res || res.status !== "OK") throw new Error(res && res.message ? res.message : "บันทึกไม่สำเร็จ: " + sheet);',
    '        ins += res.inserted; upd += res.updated;',
    '      }',
    '      log("     ✓ ซิงก์ [" + sheet + "] สำเร็จ (เพิ่มใหม่ " + ins + " | อัปเดต " + upd + ")", "ok");',
    '    }',
    '  <\/script>',
    '</body>',
    '</html>'
  ].join('\n');
}

function getImporterDiagnostics_() {
  const cfg = getConfig_();
  if (!cfg.spreadsheetId) {
    return { connected: false, spreadsheetId: '', sheetName: '' };
  }
  try {
    const ss = SpreadsheetApp.openById(cfg.spreadsheetId);
    return {
      connected: true,
      spreadsheetId: cfg.spreadsheetId,
      sheetName: ss.getName()
    };
  } catch (e) {
    return { connected: false, spreadsheetId: cfg.spreadsheetId, sheetName: String(e) };
  }
}

// ----------------------------------------------------------------------------
// 5. PWA API ROUTER & LEGACY SCHEDULED TRIGGERS
// ----------------------------------------------------------------------------
function handlePwaApiRequest_(payload) {
  const cfg = getConfig_();
  if (!cfg.spreadsheetId) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'OK', version: APP_VERSION }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  const ss = SpreadsheetApp.openById(cfg.spreadsheetId);
  ensureSheets_(ss);

  const action = String(payload.action || 'PING').toUpperCase();
  if (action === 'CREATE_JOB' || action === 'SYNC_JOB') {
    const sh = ss.getSheetByName('Service_Jobs_Log');
    const jobId = payload.jobId || ('JOB-' + Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyMMdd-HHmmss'));
    const nowStr = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyy-MM-dd HH:mm:ss');
    sh.appendRow([
      jobId,
      nowStr,
      payload.serialNumber || '',
      payload.model || '',
      payload.dealerName || '',
      payload.customerName || '',
      payload.technician || '',
      payload.scheduleDate || '',
      payload.status || 'OPEN',
      '',
      ''
    ]);
    return ContentService.createTextOutput(JSON.stringify({
      status: 'OK',
      version: APP_VERSION,
      jobId: jobId
    })).setMimeType(ContentService.MimeType.JSON);
  }

  return ContentService.createTextOutput(JSON.stringify({
    status: 'OK',
    version: APP_VERSION,
    receivedAction: action
  })).setMimeType(ContentService.MimeType.JSON);
}

function checkDealerSlaWatchdog() {
  const cfg = getConfig_();
  if (!cfg.spreadsheetId || !cfg.internalBotToken || !cfg.serviceGroupId) return;
  const ss = SpreadsheetApp.openById(cfg.spreadsheetId);
  const sh = ss.getSheetByName('Admin_Pending_Verify');
  if (!sh) return;

  const rows = sh.getDataRange().getValues();
  const now = Date.now();
  const overdue = [];
  for (let i = 1; i < rows.length; i++) {
    const status = String(rows[i][7] || '').toUpperCase();
    const created = rows[i][1] instanceof Date ? rows[i][1].getTime() : Date.parse(rows[i][1]);
    if (status === 'PENDING' && created && (now - created) > 4 * 60 * 60 * 1000) {
      overdue.push(`• ${rows[i][0]} (${rows[i][5]}): ${rows[i][6]}`);
    }
  }
  if (overdue.length > 0) {
    pushLine_(cfg.serviceGroupId, [{
      type: 'text',
      text: `⏳ แจ้งเตือนเคสรอตรวจสอบเกินกำหนด SLA (${overdue.length} รายการ):
${overdue.slice(0, 10).join('\n')}`
    }], cfg.internalBotToken, cfg);
  }
}

function runDealerDispatchFollowUpTrigger() {
  const cfg = getConfig_();
  if (!cfg.spreadsheetId || !cfg.internalBotToken || !cfg.serviceGroupId) return;
  const ss = SpreadsheetApp.openById(cfg.spreadsheetId);
  const sh = ss.getSheetByName('Service_Jobs_Log');
  if (!sh) return;

  const rows = sh.getDataRange().getValues();
  const pendingFollowUps = [];
  for (let i = 1; i < rows.length; i++) {
    const status = String(rows[i][8] || '').toUpperCase();
    const sent = String(rows[i][9] || '').toUpperCase();
    if ((status === 'DISPATCHED' || status === 'PENDING_DEALER') && sent !== 'YES') {
      pendingFollowUps.push(`• ${rows[i][0]} | S/N: ${rows[i][2]} (${rows[i][3]}) — ดีลเลอร์: ${rows[i][4]}`);
      sh.getRange(i + 1, 10).setValue('YES');
    }
  }
  if (pendingFollowUps.length > 0) {
    pushLine_(cfg.serviceGroupId, [{
      type: 'text',
      text: `📋 แจ้งเตือนติดตามงานส่งต่อดีลเลอร์ (${pendingFollowUps.length} รายการ):
${pendingFollowUps.slice(0, 15).join('\n')}`
    }], cfg.internalBotToken, cfg);
  }
}

function checkUpcomingScheduleLineReminders() {
  const cfg = getConfig_();
  if (!cfg.spreadsheetId || !cfg.internalBotToken || !cfg.serviceGroupId) return;
  const ss = SpreadsheetApp.openById(cfg.spreadsheetId);
  const sh = ss.getSheetByName('Service_Jobs_Log');
  if (!sh) return;

  const rows = sh.getDataRange().getValues();
  const tomorrowStr = Utilities.formatDate(new Date(Date.now() + 24 * 60 * 60 * 1000), 'Asia/Bangkok', 'yyyy-MM-dd');
  const reminders = [];

  for (let i = 1; i < rows.length; i++) {
    const sched = rows[i][7];
    const schedStr = sched instanceof Date ? Utilities.formatDate(sched, 'Asia/Bangkok', 'yyyy-MM-dd') : String(sched || '').slice(0, 10);
    const sent = String(rows[i][10] || '').toUpperCase();
    if (schedStr === tomorrowStr && sent !== 'YES') {
      reminders.push(`• ${rows[i][0]} | ลูกค้า: ${rows[i][5]} | รุ่น: ${rows[i][3]} (ช่าง: ${rows[i][6] || 'รอระบุ'})`);
      sh.getRange(i + 1, 11).setValue('YES');
    }
  }
  if (reminders.length > 0) {
    pushLine_(cfg.serviceGroupId, [{
      type: 'text',
      text: `⏰ แจ้งเตือนคิวเข้าบริการวันพรุ่งนี้ (${tomorrowStr}):
${reminders.slice(0, 15).join('\n')}`
    }], cfg.internalBotToken, cfg);
  }
}

// ----------------------------------------------------------------------------
// 6. LINE WEBHOOK HANDLER & DEDUPLICATION
// ----------------------------------------------------------------------------
function handleLineWebhook_(e, payload) {
  const channel = (e.parameter && e.parameter.bot) ? String(e.parameter.bot).toLowerCase() : 'customer';
  const events = payload.events || [];
  const cfg = getConfig_();
  const ss = cfg.spreadsheetId ? SpreadsheetApp.openById(cfg.spreadsheetId) : null;
  if (ss) ensureSheets_(ss);

  events.forEach(ev => {
    if (isDuplicateWebhookEvent_(ev)) return;
    processLineEvent_(ev, channel, cfg, ss);
  });

  return ContentService.createTextOutput('OK').setMimeType(ContentService.MimeType.TEXT);
}

function isDuplicateWebhookEvent_(ev) {
  if (!ev || !ev.webhookEventId) return false;
  const cache = CacheService.getScriptCache();
  const key = 'wh_' + ev.webhookEventId;
  if (cache.get(key)) return true;
  cache.put(key, '1', 300);
  return false;
}

function isOutOfBusinessHours_(cfg) {
  if (cfg.holidayMode === 'ON') return true;
  if (cfg.holidayMode === 'OFF') return false;
  const now = new Date();
  const tzHour = Number(Utilities.formatDate(now, 'Asia/Bangkok', 'H'));
  const tzDay = Number(Utilities.formatDate(now, 'Asia/Bangkok', 'u'));
  if (tzDay === 6 || tzDay === 7) return true;
  return (tzHour < 8 || tzHour >= 17);
}

function generateTicketId_() {
  const stamp = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyMMdd-HHmmss');
  const rand = Math.floor(10 + Math.random() * 89);
  return `TK-${stamp}-${rand}`;
}

// ----------------------------------------------------------------------------
// 7. MAIN EVENT ROUTER & GROUP OWNERSHIP GUARD
// ----------------------------------------------------------------------------
function processLineEvent_(ev, channel, cfg, ss) {
  if (!ev || ev.type !== 'message') return;
  const source = ev.source || {};
  const userId = source.userId || '';
  const groupId = source.groupId || source.roomId || '';
  const replyToken = ev.replyToken;
  const botToken = getBotTokenByChannel_(channel, cfg);
  if (!botToken) return;

  const isInternalGroup = Boolean(groupId && (groupId === cfg.serviceGroupId || groupId === cfg.salesGroupId));
  const isInternalChannel = (channel === 'internal' || isInternalGroup);

  if (ev.message && ev.message.type === 'image') {
    if (isInternalGroup || !ss) return;
    const tk = createAdminTicket_(ss, channel, userId, groupId, 'IMAGE_VERIFY', `Image ID: ${ev.message.id}`);
    replyLine_(replyToken, [buildTicketAckText_(tk, 'รูปภาพเอกสาร / ป้ายเครื่อง / อะไหล่')], botToken, cfg);
    pushAdminAlert_(cfg, tk, 'IMAGE_VERIFY', 'ลูกค้า/ดีลเลอร์ส่งรูปภาพเข้ามาในแชต กรุณาตรวจสอบใน LINE OA Manager', groupId);
    return;
  }

  if (!ev.message || ev.message.type !== 'text') return;
  const rawText = String(ev.message.text || '').trim();
  const cleanText = rawText.replace(/^@hth\s*/i, '').trim();

  if (/^groupid$/i.test(cleanText)) {
    const msg = groupId
      ? `🆔 Group ID ของห้องนี้คือ:\n${groupId}\n\nนำรหัสนี้ไปวางในแท็บ Group_Dealer_Registry เพื่อกำหนดสิทธิ์บริษัทที่ดูแลได้เลยครับ`
      : `ℹ️ ห้องนี้เป็นแชตส่วนตัว (1-on-1)\nUser ID: ${userId}`;
    replyLine_(replyToken, [{ type: 'text', text: msg }], botToken, cfg);
    return;
  }

  if (/^selftest$/i.test(cleanText)) {
    replyLine_(replyToken, [buildSelfTestMessage_(channel, cfg, groupId)], botToken, cfg);
    return;
  }

  if (!ss) {
    replyLine_(replyToken, [{ type: 'text', text: '⚠️ กรุณาตั้งค่า SPREADSHEET_ID ใน Script Properties เพื่อเชื่อมต่อฐานข้อมูล Google Sheet ครับ' }], botToken, cfg);
    return;
  }

  if (isInternalGroup) {
    const isAdminCloseCmd = /^(done|update|close)\s+tk-[a-z0-9\-]+/i.test(cleanText);
    const isInternalLookupCmd = /^(@hth|selftest|groupid|sn[\s:\-]*[a-z0-9]+|[a-z]\d{5}[a-z0-9]{1,2}|\d{12,15}|spec|สเปค|360|manual|คู่มือ|po[\s#:\-]*[a-z0-9\-\/]+|site|ติดตั้ง|stock|สต็อก|pmp|val|fan|cmp|pcb|sns|mtr|flt|drn|gsk)\b/i.test(rawText);
    if (!isAdminCloseCmd && !isInternalLookupCmd) return;
  }

  if (isInternalChannel && /^(done|update|close)\s+(tk-[a-z0-9\-]+)/i.test(cleanText)) {
    handleAdminTicketUpdate_(cleanText, replyToken, botToken, cfg, ss);
    return;
  }

  if (/(ราคา|เท่าไหร่|เท่าไร|กี่บาท|ขอใบเสนอราคา|price|cost|quote|quotation)/i.test(cleanText)) {
    replyLine_(replyToken, [buildNoPricePolicyMessage_(cfg)], botToken, cfg);
    return;
  }

  if (/^(เมนู|menu|help|ช่วยเหลือ|แจ้งซ่อม|เครื่องเสีย|อาการเสีย)$/i.test(cleanText)) {
    replyLine_(replyToken, [buildGuidedTriageMenu_()], botToken, cfg);
    return;
  }

  if (/^(triage_no_ice|น้ำแข็งไม่ออก|ไม่ทำน้ำแข็ง|น้ำแข็งบาง)$/i.test(cleanText)) {
    replyLine_(replyToken, [buildTriageGuide_('น้ำแข็งไม่ออก / น้ำแข็งบาง', [
      '1. ตรวจก๊อกน้ำเข้าและวาล์วน้ำว่าเปิดสุดและมีน้ำไหลปกติ',
      '2. ล้างแผ่นกรองฝุ่น (Air Filter) ด้านหน้า/ด้านข้างเครื่องด้วยน้ำสะอาด',
      '3. เว้นระยะห่างรอบเครื่องอย่างน้อย 15-20 ซม. เพื่อระบายความร้อน'
    ])], botToken, cfg);
    return;
  }

  if (/^(triage_drain|ท่อระบายน้ำตัน|น้ำล้น|น้ำรั่ว)$/i.test(cleanText)) {
    replyLine_(replyToken, [buildTriageGuide_('ท่อระบายน้ำตัน / น้ำล้นถาด', [
      '1. ตรวจสายยางน้ำทิ้งด้านหลังเครื่องว่าไม่พับงอหรือยกสูงเกินระดับถาด',
      '2. ตรวจเศษเมือกหรือตะกอนบริเวณปากท่อระบายน้ำทิ้งภายในถังเก็บ',
      '3. ปิดสวิตช์พักเครื่อง 5 นาทีแล้วเปิดใหม่เพื่อรีเซ็ตระดับน้ำ'
    ])], botToken, cfg);
    return;
  }

  if (/^(triage_error|ขึ้นโค้ด|error|ไฟกระพริบ|e1|e2|e3|e4)$/i.test(cleanText)) {
    replyLine_(replyToken, [buildTriageGuide_('หน้าจอขึ้น Error Code / ไฟแจ้งเตือน', [
      '1. จดรหัส Error ที่แสดงบนหน้าจอ (เช่น E1, E2, E3)',
      '2. ปิดเบรกเกอร์หลักของเครื่องไว้ 3 นาที แล้วเปิดใหม่อีกครั้ง',
      '3. หากโค้ดเดิมกลับมาภายใน 10 นาที กดปุ่มติดต่อทีมช่างด้านล่างพร้อมแจ้งรหัส S/N'
    ])], botToken, cfg);
    return;
  }

  if (/^(คุยกับเจ้าหน้าที่|ติดต่อช่าง|ติดต่อแอดมิน|escalate_service)$/i.test(cleanText)) {
    const tk = createAdminTicket_(ss, channel, userId, groupId, 'SERVICE_ESCALATION', cleanText);
    const outHoursNote = isOutOfBusinessHours_(cfg)
      ? '\n⏰ ขณะนี้อยู่นอกเวลาทำการ/วันหยุดบริษัท ระบบได้จัดคิวให้ทีมช่างติดต่อกลับทันทีในเวลาทำการถัดไปครับ'
      : '';
    replyLine_(replyToken, [{
      type: 'text',
      text: `🛠️ บันทึกคำขอติดต่อทีมช่างเรียบร้อยครับ\n• เลขอ้างอิง: ${tk}\n• สถานะ: ส่งเรื่องเข้ากลุ่ม Service Team HTH แล้ว${outHoursNote}\n\n💡 หากมีหมายเลข S/N หน้าเครื่อง สามารถพิมพ์ส่งตามมาได้เลยครับ`
    }], botToken, cfg);
    pushAdminAlert_(cfg, tk, 'SERVICE_ESCALATION', `ผู้ใช้งานขอติดต่อทีมช่าง: "${cleanText}"`, groupId);
    return;
  }

  const groupProfile = (!isInternalChannel && groupId) ? getGroupOwnershipProfile_(ss, groupId) : null;

  const snMatch = cleanText.match(/^(?:sn[\s:\-]*)?([a-z]\d{5}[a-z0-9]{1,3}|\d{12,15})$/i);
  if (snMatch) {
    handleSerialLookup_(snMatch[1].toUpperCase(), isInternalChannel, groupProfile, userId, groupId, channel, replyToken, botToken, cfg, ss);
    return;
  }

  const poMatch = cleanText.match(/^po[\s#:\-]*([a-z0-9\-\/]+)$/i);
  if (poMatch) {
    handlePoLookup_(poMatch[1].toUpperCase(), isInternalChannel, groupProfile, userId, groupId, channel, replyToken, botToken, cfg, ss);
    return;
  }

  const specMatch = cleanText.match(/^(?:spec|สเปค|360)[\s:\-]+([a-z0-9\-]+)$/i);
  if (specMatch) {
    handleSpecLookup_(specMatch[1].toUpperCase(), replyToken, botToken, cfg, ss);
    return;
  }

  const manualMatch = cleanText.match(/^(?:manual|คู่มือ)[\s:\-]+([a-z0-9\-]+)$/i);
  if (manualMatch) {
    handleManualLookup_(manualMatch[1].toUpperCase(), replyToken, botToken, cfg, ss);
    return;
  }

  const siteMatch = cleanText.match(/^(?:site|ติดตั้ง)[\s:\-]+([a-z0-9\-]+)$/i);
  if (siteMatch) {
    handleSiteCheckLookup_(siteMatch[1].toUpperCase(), replyToken, botToken, cfg, ss);
    return;
  }

  const stockMatch = cleanText.match(/^(?:stock|สต็อก)[\s:\-]+([a-z0-9\-]+)$/i);
  if (stockMatch) {
    handleStockLookup_(stockMatch[1].toUpperCase(), isInternalChannel, replyToken, botToken, cfg, ss);
    return;
  }

  const partMatch = cleanText.match(/^(pmp|val|fan|cmp|pcb|sns|mtr|flt|drn|gsk)(?:[\s:\-]+([a-z0-9\-]+))?$/i);
  if (partMatch) {
    handlePartFinder_(partMatch[1].toUpperCase(), (partMatch[2] || '').toUpperCase(), replyToken, botToken, cfg, ss);
    return;
  }

  if (!groupId) {
    replyLine_(replyToken, [{
      type: 'text',
      text: `สวัสดีครับ HOSHIZAKI Assistant พร้อมให้บริการครับ\nพิมพ์คำสั่งที่ต้องการได้เลย:\n• พิมพ์เลข S/N (เช่น 5197216080008)\n• พิมพ์ PO <เลขที่ PO>\n• พิมพ์ SPEC <รุ่น> หรือ MANUAL <รุ่น>\n• พิมพ์ SITE <รุ่น> หรือ STOCK <รุ่น>\n• พิมพ์ เมนู เพื่อตรวจเช็กอาการเสียเบื้องต้น`
    }], botToken, cfg);
  }
}

// ----------------------------------------------------------------------------
// 8. OWNERSHIP GUARD & LOOKUP HANDLERS (INCLUDES DAMAGE/HOLD CHECK)
// ----------------------------------------------------------------------------
function getGroupOwnershipProfile_(ss, groupId) {
  const sh = ss.getSheetByName('Group_Dealer_Registry');
  if (!sh) return null;
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]).trim() === groupId && String(rows[i][4] || 'TRUE').toUpperCase() !== 'FALSE') {
      const keywords = String(rows[i][2] || '').split(',').map(k => k.trim().toLowerCase()).filter(Boolean);
      return {
        groupId: groupId,
        groupName: String(rows[i][1] || ''),
        allowedKeywords: keywords,
        roleTier: String(rows[i][3] || 'DEALER').toUpperCase()
      };
    }
  }
  return null;
}

function isOwnedByGroup_(groupProfile, dealerName, customerName) {
  if (!groupProfile || !groupProfile.allowedKeywords.length) return false;
  const hay = `${dealerName || ''} ${customerName || ''}`.toLowerCase();
  return groupProfile.allowedKeywords.some(kw => hay.includes(kw));
}

function findDamageInspectionNote_(ss, serial) {
  const sh = ss.getSheetByName('Damage_Hold_Inspection');
  if (!sh) return '';
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][1] || '').trim().toUpperCase() === serial) {
      return `${rows[i][2] || 'Hold/Inspection'}${rows[i][3] ? ' | Doc: ' + rows[i][3] : ''}`;
    }
  }
  return '';
}

function handleSerialLookup_(serial, isInternalChannel, groupProfile, userId, groupId, channel, replyToken, botToken, cfg, ss) {
  const sh = ss.getSheetByName('Serial_Dealer_Master');
  const data = sh.getDataRange().getValues();
  const headers = data[0].map(h => String(h).trim().toLowerCase());

  const idxSn = headers.indexOf('serial_number');
  const idxModel = headers.indexOf('model');
  const idxDealer = headers.indexOf('dealer_name');
  const idxCust = headers.indexOf('customer_name');
  const idxPhone = headers.indexOf('phone');
  const idxQt = headers.indexOf('qt_number');
  const idxPo = headers.indexOf('po_number');
  const idxEnd = headers.indexOf('warranty_end');
  const idxStatus = headers.indexOf('status');

  let found = null;
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][idxSn]).trim().toUpperCase() === serial) {
      found = data[i];
      break;
    }
  }

  if (!found) {
    const tk = createAdminTicket_(ss, channel, userId, groupId, 'SN_NOT_FOUND', `S/N: ${serial}`);
    replyLine_(replyToken, [buildTicketAckText_(tk, `หมายเลขเครื่อง S/N: ${serial} (ยังไม่พบในฐานข้อมูลหลัก)`)], botToken, cfg);
    pushAdminAlert_(cfg, tk, 'SN_NOT_FOUND', `ไม่พบข้อมูล S/N: ${serial} กรุณาตรวจสอบประวัติเครื่อง`, groupId);
    return;
  }

  const model = found[idxModel] || '-';
  const dealer = found[idxDealer] || '-';
  const customer = found[idxCust] || '-';
  const phone = found[idxPhone] || '-';
  const qt = found[idxQt] || '-';
  const po = found[idxPo] || '-';
  const warrantyEnd = found[idxEnd] instanceof Date
    ? Utilities.formatDate(found[idxEnd], 'Asia/Bangkok', 'dd/MM/yyyy')
    : (found[idxEnd] || '-');
  const status = found[idxStatus] || 'Active';

  if (!isInternalChannel && groupId) {
    const owned = isOwnedByGroup_(groupProfile, dealer, customer);
    if (!owned) {
      const tk = createAdminTicket_(ss, channel, userId, groupId, 'SN_OWNERSHIP_MISMATCH', `S/N: ${serial} (Owner: ${dealer})`);
      replyLine_(replyToken, [{
        type: 'text',
        text: `🔒 หมายเลขเครื่อง S/N: ${serial} อยู่นอกเหนือรายการที่ผูกสิทธิ์ไว้กับกลุ่มบริษัทของท่าน\n\nระบบได้ออกเลขอ้างอิง ${tk} และส่งเรื่องให้ทีมขาย/บริการ HTH ตรวจสอบและประสานงานให้เรียบร้อยครับ`
      }], botToken, cfg);
      pushAdminAlert_(cfg, tk, 'SN_OWNERSHIP_MISMATCH', `กลุ่มภายนอกสอบถาม S/N: ${serial} (${model}) ซึ่งอยู่ภายใต้ดูแลของ "${dealer}"`, groupId);
      return;
    }
  }

  if (isInternalChannel) {
    const dmgNote = findDamageInspectionNote_(ss, serial);
    const dmgLine = dmgNote ? `\n• ⚠️ บันทึกตรวจสภาพ/Hold: ${dmgNote}` : '';
    replyLine_(replyToken, [{
      type: 'text',
      text: `❄️ ข้อมูลเครื่อง HOSHIZAKI (Internal Full View)\n• S/N: ${serial}\n• รุ่นเครื่อง: ${model}\n• ตัวแทนจำหน่าย: ${dealer}\n• ลูกค้า/สถานที่: ${customer}\n• เบอร์ติดต่อ: ${phone}\n• เอกสารอ้างอิง: QT/DO ${qt} | PO ${po}\n• สิ้นสุดรับประกัน: ${warrantyEnd} (${status})${dmgLine}`
    }], botToken, cfg);
  } else {
    replyLine_(replyToken, [{
      type: 'text',
      text: `❄️ ข้อมูลเครื่อง HOSHIZAKI\n• S/N: ${serial}\n• รุ่นเครื่อง: ${model}\n• ตัวแทนจำหน่ายผู้ดูแล: ${dealer}\n• เอกสารอ้างอิง: PO ${po}\n• สิ้นสุดรับประกัน: ${warrantyEnd} (${status})`
    }], botToken, cfg);
  }
}

function handlePoLookup_(poNum, isInternalChannel, groupProfile, userId, groupId, channel, replyToken, botToken, cfg, ss) {
  const sh = ss.getSheetByName('PO_Tracking_Master');
  const data = sh.getDataRange().getValues();
  const matches = [];
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]).trim().toUpperCase() === poNum) {
      matches.push(data[i]);
    }
  }

  if (!matches.length) {
    const tk = createAdminTicket_(ss, channel, userId, groupId, 'PO_NOT_FOUND', `PO: ${poNum}`);
    replyLine_(replyToken, [buildTicketAckText_(tk, `ใบสั่งซื้อ PO: ${poNum} (ยังไม่พบข้อมูลในระบบติดตาม)`)], botToken, cfg);
    pushAdminAlert_(cfg, tk, 'PO_NOT_FOUND', `สอบถามสถานะ PO: ${poNum} กรุณาตรวจสอบกับฝ่ายขาย/ธุรการ`, groupId, true);
    return;
  }

  const first = matches[0];
  const company = first[1] || '-';

  if (!isInternalChannel && groupId) {
    const owned = isOwnedByGroup_(groupProfile, company, company);
    if (!owned) {
      const tk = createAdminTicket_(ss, channel, userId, groupId, 'PO_OWNERSHIP_MISMATCH', `PO: ${poNum} (Company: ${company})`);
      replyLine_(replyToken, [{
        type: 'text',
        text: `🔒 เลขที่ PO: ${poNum} อยู่นอกเหนือรายการดูแลของกลุ่มบริษัทท่าน\n\nระบบได้ออกเลขอ้างอิง ${tk} และแจ้งฝ่ายขาย HTH ตรวจสอบให้เรียบร้อยครับ`
      }], botToken, cfg);
      pushAdminAlert_(cfg, tk, 'PO_OWNERSHIP_MISMATCH', `กลุ่มภายนอกสอบถาม PO: ${poNum} (ของบริษัท ${company})`, groupId, true);
      return;
    }
  }

  const lines = matches.slice(0, 6).map(r => {
    const eta = r[5] instanceof Date ? Utilities.formatDate(r[5], 'Asia/Bangkok', 'dd/MM/yyyy') : (r[5] || '-');
    return `• รุ่น ${r[2]} (${r[3]} เครื่อง) — สถานะ: ${r[6] || '-'} | ETA: ${eta}`;
  });

  replyLine_(replyToken, [{
    type: 'text',
    text: `📦 สถานะใบสั่งซื้อ PO: ${poNum}\n• ต้นทาง/บริษัท: ${company}\n${lines.join('\n')}`
  }], botToken, cfg);
}

// ----------------------------------------------------------------------------
// 9. SPEC, MANUAL, SITE, STOCK, PART FINDER & ADMIN CLOSE
// ----------------------------------------------------------------------------
function handleSpecLookup_(model, replyToken, botToken, cfg, ss) {
  const row = findModelCatalogRow_(ss, model);
  if (!row) {
    replyLine_(replyToken, [{ type: 'text', text: `ℹ️ ยังไม่พบข้อมูลสเปกรุ่น ${model} ในแค็ตตาล็อกด่วน กรุณาติดต่อฝ่ายขายหรือพิมพ์ เมนู ครับ` }], botToken, cfg);
    return;
  }
  replyLine_(replyToken, [{
    type: 'text',
    text: `📐 ข้อมูลสเปก & จุดติดตั้งรุ่น ${row[0]}\n• ประเภท: ${row[1]}\n• ขนาด (กxลxส): ${row[2]}\n• ระบบไฟฟ้า: ${row[3]}\n• ท่อน้ำเข้า/น้ำทิ้ง: ${row[4]}\n• ข้อมูลเพิ่มเติม: ${row[5]}\n• ลิงก์ Drawing / 360°: ${row[6] || 'ติดต่อฝ่ายขายเพื่อรับไฟล์ CAD/PDF'}`
  }], botToken, cfg);
}

function handleManualLookup_(model, replyToken, botToken, cfg, ss) {
  const row = findModelCatalogRow_(ss, model);
  const manualUrl = (row && row[7]) ? row[7] : '';
  if (!row || !manualUrl) {
    replyLine_(replyToken, [{
      type: 'text',
      text: `📘 คู่มือการใช้งาน & Care Guide รุ่น ${model}\n• คำแนะนำเบื้องต้น: ล้างฟิลเตอร์ดักฝุ่นทุก 2 สัปดาห์ และทำความสะอาดถังเก็บน้ำแข็งทุกเดือน\n• ไฟล์ PDF คู่มือฉบับเต็ม: กำลังอัปเดตลิงก์สำหรับรุ่นนี้ สามารถพิมพ์ คุยกับเจ้าหน้าที่ เพื่อขอรับไฟล์ PDF ได้ทันทีครับ`
    }], botToken, cfg);
    return;
  }
  replyLine_(replyToken, [{
    type: 'text',
    text: `📘 คู่มือการใช้งาน & Care Guide รุ่น ${row[0]}\nดาวน์โหลด PDF คู่มือและการดูแลรักษาเบื้องต้นได้ที่:\n${manualUrl}`
  }], botToken, cfg);
}

function handleSiteCheckLookup_(model, replyToken, botToken, cfg, ss) {
  const row = findModelCatalogRow_(ss, model);
  const power = row ? row[3] : '220V / 50Hz / 1Ph (ตรวจสอบตามเนมเพลต)';
  const water = row ? row[4] : 'ท่อน้ำดี 1/2" แรงดัน 0.5-5 Bar + ท่อน้ำทิ้งอิสระ';
  const dim = row ? row[2] : 'เผื่อระยะระบายอากาศด้านข้าง/หลังอย่างน้อย 15-20 ซม.';
  replyLine_(replyToken, [{
    type: 'text',
    text: `✅ เช็กลิสต์เตรียมหน้างานก่อนติดตั้ง (${model})\n1. พื้นที่และช่องทางขนย้าย: ${dim}\n2. จุดจ่ายไฟฟ้า & เบรกเกอร์: ${power}\n3. จุดน้ำดีและท่อน้ำทิ้ง: ${water}\n4. ระดับพื้น: พื้นเรียบได้ระดับ แข็งแรงรับน้ำหนักเครื่องพร้อมน้ำแข็งเต็มถังได้`
  }], botToken, cfg);
}

function handleStockLookup_(model, isInternalChannel, replyToken, botToken, cfg, ss) {
  const row = findModelCatalogRow_(ss, model);
  if (!row) {
    replyLine_(replyToken, [{ type: 'text', text: `📦 สถานะความพร้อมส่งรุ่น ${model}: กรุณาสอบถามฝ่ายขาย HTH เพื่อเช็กโควตาคลังล่าสุดครับ` }], botToken, cfg);
    return;
  }
  const tier = row[8] || '🟡 Incoming (GIT)';
  const note = isInternalChannel ? `\n• บันทึกคลังภายใน: ${row[9] || '-'}` : '';
  replyLine_(replyToken, [{
    type: 'text',
    text: `📦 สถานะความพร้อมส่งรุ่น ${row[0]}\n• ระดับความพร้อม: ${tier}${note}\n*(หมายเหตุ: ระบบงดแจ้งตัวเลขสต็อกและราคาในห้องแชต)*`
  }], botToken, cfg);
}

function handlePartFinder_(prefix, modelFilter, replyToken, botToken, cfg, ss) {
  const sh = ss.getSheetByName('Spare_Parts_Master');
  const rows = sh.getDataRange().getValues();
  const matches = [];
  for (let i = 1; i < rows.length; i++) {
    const pPrefix = String(rows[i][1] || '').trim().toUpperCase();
    const pModel = String(rows[i][2] || '').trim().toUpperCase();
    const pName = String(rows[i][3] || '').trim().toUpperCase();
    if ((pPrefix === prefix || pName.includes(prefix)) && (!modelFilter || pModel.includes(modelFilter) || pName.includes(modelFilter))) {
      matches.push(`• [${rows[i][0]}] ${rows[i][3]} — สถานะ: ${rows[i][5] || 'พร้อมเบิก'}`);
    }
  }
  if (!matches.length) {
    replyLine_(replyToken, [{ type: 'text', text: `🔍 ยังไม่พบรายการอะไหล่หมวด ${prefix}${modelFilter ? ' สำหรับรุ่น ' + modelFilter : ''} กรุณาส่งรูปอะไหล่หรือพิมพ์ คุยกับเจ้าหน้าที่ เพื่อตรวจสอบ Part Number ครับ` }], botToken, cfg);
    return;
  }
  replyLine_(replyToken, [{
    type: 'text',
    text: `⚙️ รายการอะไหล่หมวด ${prefix}${modelFilter ? ' (' + modelFilter + ')' : ''}:\n${matches.slice(0, 8).join('\n')}`
  }], botToken, cfg);
}

function handleAdminTicketUpdate_(cleanText, replyToken, botToken, cfg, ss) {
  const m = cleanText.match(/^(done|update|close)\s+(tk-[a-z0-9\-]+)(?:\s+([\s\S]+))?$/i);
  if (!m) return;
  const action = m[1].toUpperCase();
  const ticketId = m[2].toUpperCase();
  const adminNote = (m[3] || 'ตรวจสอบและดำเนินการเรียบร้อยแล้ว').trim();

  const sh = ss.getSheetByName('Admin_Pending_Verify');
  const rows = sh.getDataRange().getValues();
  let targetRow = -1;
  let ticketRowData = null;

  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]).trim().toUpperCase() === ticketId) {
      targetRow = i + 1;
      ticketRowData = rows[i];
      break;
    }
  }

  if (targetRow === -1) {
    replyLine_(replyToken, [{ type: 'text', text: `⚠️ ไม่พบเลข Ticket ${ticketId} ในระบบ Admin_Pending_Verify` }], botToken, cfg);
    return;
  }

  const newStatus = (action === 'UPDATE') ? 'IN_PROGRESS' : 'RESOLVED';
  const nowStr = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyy-MM-dd HH:mm:ss');
  sh.getRange(targetRow, 8, 1, 3).setValues([[newStatus, adminNote, nowStr]]);

  replyLine_(replyToken, [{
    type: 'text',
    text: `✅ อัปเดตเคส ${ticketId} เป็น [${newStatus}] เรียบร้อยครับ\n• บันทึกแอดมิน: ${adminNote}`
  }], botToken, cfg);

  const origChannel = String(ticketRowData[2] || 'customer');
  const origUserId = String(ticketRowData[3] || '');
  const origGroupId = String(ticketRowData[4] || '');
  const destId = origGroupId || origUserId;
  const origToken = getBotTokenByChannel_(origChannel, cfg);

  if (destId && origToken) {
    pushLine_(destId, [{
      type: 'text',
      text: `🔔 อัปเดตผลการตรวจสอบจากทีมงาน HOSHIZAKI\n• เลขอ้างอิง: ${ticketId}\n• สถานะ: ${newStatus === 'RESOLVED' ? 'ดำเนินการเรียบร้อย' : 'กำลังดำเนินการ'}\n• รายละเอียด: ${adminNote}`
    }], origToken, cfg);
  }
}

function findModelCatalogRow_(ss, model) {
  const sh = ss.getSheetByName('Model_Specs_Catalog');
  if (!sh) return null;
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]).trim().toUpperCase() === model) return rows[i];
  }
  return null;
}

// ----------------------------------------------------------------------------
// 10. TICKET & ALERT HELPERS + LINE API WITH QUOTA/TOKEN ERROR GUARD
// ----------------------------------------------------------------------------
function createAdminTicket_(ss, channel, userId, groupId, category, queryText) {
  const sh = ss.getSheetByName('Admin_Pending_Verify');
  const tk = generateTicketId_();
  const nowStr = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyy-MM-dd HH:mm:ss');
  sh.appendRow([tk, nowStr, channel, userId, groupId, category, queryText, 'PENDING', '', '']);
  return tk;
}

function buildTicketAckText_(tk, subject) {
  return {
    type: 'text',
    text: `📋 รับเรื่องตรวจสอบเรียบร้อยครับ\n• รายการ: ${subject}\n• เลขอ้างอิง: ${tk}\n• สถานะ: ส่งเรื่องให้ทีมงาน HOSHIZAKI ตรวจสอบแล้ว และจะแจ้งผลกลับในช่องทางนี้ครับ`
  };
}

function pushAdminAlert_(cfg, tk, category, detail, sourceGroupId, isSales) {
  const targetGroup = isSales ? (cfg.salesGroupId || cfg.serviceGroupId) : (cfg.serviceGroupId || cfg.salesGroupId);
  if (!targetGroup || !cfg.internalBotToken) return;
  const msg = `🚨 แจ้งเตือนเคสตรวจสอบใหม่ (${category})\n• Ticket: ${tk}\n• รายละเอียด: ${detail}\n• ต้นทาง: ${sourceGroupId || 'แชตส่วนตัว 1-on-1'}\n\n💡 พิมพ์ปิดงานในกลุ่มนี้ได้เลย:\nDONE ${tk} <ระบุผลการตรวจสอบ>`;
  pushLine_(targetGroup, [{ type: 'text', text: msg }], cfg.internalBotToken, cfg);
}

function buildSelfTestMessage_(channel, cfg, groupId) {
  const tokStatus = `${cfg.customerBotToken ? 'OK' : 'MISSING'} / ${cfg.demoBotToken ? 'OK' : 'MISSING'} / ${cfg.internalBotToken ? 'OK' : 'MISSING'}`;
  const hoursStatus = isOutOfBusinessHours_(cfg) ? 'OUT-OF-HOURS / HOLIDAY' : 'OPEN (ในเวลาทำการ)';
  return {
    type: 'text',
    text: `✅ HOSHIZAKI Enterprise Omni Suite Status\n• Version: ${APP_VERSION}\n• Active Webhook Mode: ?bot=${channel}\n• Current Group ID: ${groupId || '1-on-1 Private Chat'}\n• Business Hours Status: ${hoursStatus}\n• Customer / Demo / Service Tokens: ${tokStatus}\n• Auto-Scan Importer (?page=import): READY\n• Strict No-Price Policy: ENFORCED`
  };
}

function buildNoPricePolicyMessage_(cfg) {
  const note = isOutOfBusinessHours_(cfg)
    ? '\n⏰ ขณะนี้อยู่นอกเวลาทำการ ทีมขายจะติดต่อกลับในเวลาทำการถัดไปครับ'
    : '';
  return {
    type: 'text',
    text: `ℹ️ เพื่อความถูกต้องของเงื่อนไขและโปรโมชันแต่ละโครงการ ระบบงดแจ้งตัวเลขราคาผ่านข้อความแชตครับ\n\nหากต้องการใบเสนอราคา กรุณาพิมพ์ "คุยกับเจ้าหน้าที่" พร้อมแจ้งรุ่นเครื่องและชื่อบริษัทได้เลยครับ${note}`
  };
}

function buildGuidedTriageMenu_() {
  return {
    type: 'text',
    text: `🛠️ ศูนย์ช่วยเหลือด่วน HOSHIZAKI (Guided Triage)\nพิมพ์หัวข้ออาการที่พบเพื่อดูวิธีแก้ไขเบื้องต้นใน 2 นาที:\n1. พิมพ์ "น้ำแข็งไม่ออก"\n2. พิมพ์ "ท่อระบายน้ำตัน"\n3. พิมพ์ "ขึ้นโค้ด E2"\n4. พิมพ์ "คุยกับเจ้าหน้าที่" (ส่งต่อทีมช่างทันที)`
  };
}

function buildTriageGuide_(title, steps) {
  return {
    type: 'text',
    text: `🩺 แนวทางตรวจเช็กเบื้องต้น: ${title}\n${steps.join('\n')}\n\nหากแก้ไขแล้วยังไม่หาย พิมพ์ "คุยกับเจ้าหน้าที่" พร้อมแจ้งเลข S/N เพื่อส่งเรื่องเข้ากลุ่มทีมช่างได้ทันทีครับ`
  };
}

function replyLine_(replyToken, messages, botToken, cfg) {
  if (!replyToken || !botToken) return;
  const res = UrlFetchApp.fetch('https://api.line.me/v2/bot/message/reply', {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + botToken },
    payload: JSON.stringify({ replyToken: replyToken, messages: messages }),
    muteHttpExceptions: true
  });
  checkLineApiHealth_(res, cfg, 'REPLY');
}

function pushLine_(to, messages, botToken, cfg) {
  if (!to || !botToken) return;
  const res = UrlFetchApp.fetch('https://api.line.me/v2/bot/message/push', {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + botToken },
    payload: JSON.stringify({ to: to, messages: messages }),
    muteHttpExceptions: true
  });
  checkLineApiHealth_(res, cfg, 'PUSH');
}

function checkLineApiHealth_(res, cfg, mode) {
  const code = res.getResponseCode();
  if (code === 200) return;
  const body = res.getContentText();
  console.error(`LINE API ${mode} Error [${code}]: ${body}`);

  if ((code === 401 || code === 429) && cfg.adminAlertUserId && cfg.internalBotToken) {
    const cache = CacheService.getScriptCache();
    const alertKey = `line_err_${code}`;
    if (!cache.get(alertKey)) {
      cache.put(alertKey, '1', 3600);
      UrlFetchApp.fetch('https://api.line.me/v2/bot/message/push', {
        method: 'post',
        contentType: 'application/json',
        headers: { Authorization: 'Bearer ' + cfg.internalBotToken },
        payload: JSON.stringify({
          to: cfg.adminAlertUserId,
          messages: [{
            type: 'text',
            text: `⚠️ แจ้งเตือนระบบ LINE API (${mode}) พบสถานะ Error ${code}\n${code === 429 ? 'โควตา Push Message รายเดือนอาจใกล้เต็มหรือเต็มแล้ว' : 'Channel Access Token อาจหมดอายุหรือไม่ถูกต้อง'}\nรายละเอียด: ${body}`
          }]
        }),
        muteHttpExceptions: true
      });
    }
  }
}

// ----------------------------------------------------------------------------
// 11. WEEKLY WARRANTY RENEWAL CHECK (60-DAY ALERT)
// ----------------------------------------------------------------------------
function runWeeklyWarrantyRenewalCheck() {
  const cfg = getConfig_();
  const ss = SpreadsheetApp.openById(cfg.spreadsheetId);
  const sh = ss.getSheetByName('Serial_Dealer_Master');
  if (!sh || !cfg.salesGroupId || !cfg.internalBotToken) return;

  const rows = sh.getDataRange().getValues();
  const today = new Date();
  const in60Days = new Date(today.getTime() + 60 * 24 * 60 * 60 * 1000);
  const expiring = [];

  for (let i = 1; i < rows.length; i++) {
    const endVal = rows[i][8];
    if (endVal instanceof Date && endVal >= today && endVal <= in60Days) {
      const endStr = Utilities.formatDate(endVal, 'Asia/Bangkok', 'dd/MM/yyyy');
      expiring.push(`• S/N: ${rows[i][0]} (${rows[i][1]}) — ลูกค้า: ${rows[i][3]} | หมดประกัน: ${endStr}`);
    }
  }

  if (expiring.length > 0) {
    pushLine_(cfg.salesGroupId, [{
      type: 'text',
      text: `📅 แจ้งเตือนเครื่องใกล้หมดประกันภายใน 60 วัน (${expiring.length} เครื่อง):\n${expiring.slice(0, 15).join('\n')}`
    }], cfg.internalBotToken, cfg);
  }
}
