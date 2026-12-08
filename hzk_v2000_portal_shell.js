/**
 * ============================================================================
 * HOSHIZAKI (THAILAND) — Enterprise V.2000 Role-Separated Portal Shell
 * Orchestrates Unified Login, 6 Department Portals, and Isolated Admin Console
 * ============================================================================
 */
(function () {
  'use strict';

  const SESSION_KEY = 'hzk_v1195_active_mobile_session';
  const GAS_DEFAULT_URL = 'https://script.google.com/macros/s/AKfycby_coDZUVdP0Cc5dwsY5SMuIHngvnPlRUddmsCsahTkgyKmBmpOIgB551ym8fu1W6Ix/exec';

  if (!localStorage.getItem('hoshizaki_gas_webapp_url')) {
    localStorage.setItem('hoshizaki_gas_webapp_url', GAS_DEFAULT_URL);
  }

  const STAFF_DIRECTORY = [
    { id: 'SVC-01', code: 'T01', name: 'Mr. Thanakrit Chanmokonpanit', nickname: 'Tae', department: 'Service Unit', position: 'Services Unit Manager', rbacRole: 'SUPER_ADMIN', phone: '0968043989', defaultPortal: 'PORTAL_SERVICE' },
    { id: 'SVC-02', code: 'T02', name: 'Mr. Noparin Homhoul', nickname: 'Rinny', department: 'Service Unit', position: 'Deputy Services Unit Manager', rbacRole: 'SUPER_ADMIN', phone: '0972305941', defaultPortal: 'PORTAL_HOME' },
    { id: 'SVC-03', code: 'T03', name: 'Mr. Surin Sarawong', nickname: 'Rin', department: 'Service Unit', position: 'Senior Services Staff', rbacRole: 'SUPERVISOR', phone: '0917672018', defaultPortal: 'PORTAL_SERVICE' },
    { id: 'SVC-04', code: 'T05', name: 'Mr. Nirun Sornrat', nickname: 'Pui', department: 'Service Unit', position: 'Services Staff', rbacRole: 'TECHNICIAN', phone: '0917672038', defaultPortal: 'PORTAL_SERVICE' },
    { id: 'SVC-05', code: 'T08', name: 'Ms. Wanwipha Nakamrod', nickname: 'Oh', department: 'Service Unit', position: 'Services Admin Staff', rbacRole: 'SUPERVISOR', phone: '0938278132', defaultPortal: 'PORTAL_SERVICE' },
    { id: 'SVC-06', code: 'T06', name: 'Mr. Surin Tharapai', nickname: 'Beer', department: 'Service Unit', position: 'Services Staff', rbacRole: 'TECHNICIAN', phone: '0638655442', defaultPortal: 'PORTAL_SERVICE' },
    { id: 'SVC-07', code: 'T04', name: 'Mr. Jeerapan Phrasawang', nickname: 'Ceasar', department: 'Service Unit', position: 'Services Staff', rbacRole: 'TECHNICIAN', phone: '0917672079', defaultPortal: 'PORTAL_SERVICE' },
    { id: 'CTR-01', code: 'T07', name: 'Mr. Pawat Warongtheradet', nickname: 'Prince', department: 'Service Center', position: 'Service Center & Warehouse IMS', rbacRole: 'SERVICE_CENTER_IMS', phone: '0995081908', defaultPortal: 'PORTAL_IMS' },
    { id: 'EXE-01', code: 'EXE', name: 'Mr. Daisuke Suzuki', nickname: 'Suzuki', department: 'Executive Management', position: 'Managing Director / GM Accounting & Admin', rbacRole: 'EXECUTIVE', phone: '0889855979', defaultPortal: 'PORTAL_EXEC' },
    { id: 'ADM-01', code: 'ADM1', name: 'Ms. Kanokwan Treesukol', nickname: 'Kanokwan', department: 'Admin Unit', position: 'Admin Staff (Parts & Logistics)', rbacRole: 'ADMIN_UNIT', phone: '0971356304', defaultPortal: 'PORTAL_ACC_HR' },
    { id: 'ADM-02', code: 'ADM2', name: 'Mr. Nattapong Chataram', nickname: 'Nattapong', department: 'Admin Unit', position: 'Admin Staff (Delivery & Warehouse)', rbacRole: 'ADMIN_UNIT', phone: '0917727423', defaultPortal: 'PORTAL_IMS' },
    { id: 'ADM-03', code: 'ADM3', name: 'Mr. Chayanin Kuptrakul', nickname: 'Chayanin', department: 'Admin Unit', position: 'Admin Staff', rbacRole: 'ADMIN_UNIT', phone: '0900000003', defaultPortal: 'PORTAL_ACC_HR' },
    { id: 'ACC-01', code: 'ACC1', name: 'Ms. Waraporn Kianthong', nickname: 'Waraporn', department: 'Accounting Unit', position: 'Senior Accounting Staff', rbacRole: 'ACCOUNTING_UNIT', phone: '0936455623', defaultPortal: 'PORTAL_ACC_HR' },
    { id: 'ACC-02', code: 'ACC2', name: 'Ms. Duangkamon Tantayanon', nickname: 'Duangkamon', department: 'Accounting Unit', position: 'Accounting Staff', rbacRole: 'ACCOUNTING_UNIT', phone: '0813728190', defaultPortal: 'PORTAL_ACC_HR' },
    { id: 'ACC-03', code: 'ACC3', name: 'Ms. Witharat Riangpha', nickname: 'Witharat', department: 'Accounting Unit', position: 'Accounting Staff', rbacRole: 'ACCOUNTING_UNIT', phone: '0959594734', defaultPortal: 'PORTAL_ACC_HR' },
    { id: 'SLS-01', code: 'SLS1', name: 'Ms. Kulathida Charoenying', nickname: 'Kulathida', department: 'Sales Unit', position: 'Senior Sales Executive', rbacRole: 'SALES_UNIT', phone: '0968983388', defaultPortal: 'PORTAL_SALES' },
    { id: 'SLS-02', code: 'SLS2', name: 'Ms. Janyaluck Paithaisong', nickname: 'Janyaluck', department: 'Sales Unit', position: 'Sales Executive', rbacRole: 'SALES_UNIT', phone: '0909720947', defaultPortal: 'PORTAL_SALES' },
    { id: 'SLS-03', code: 'SLS3', name: 'Ms. Ketsaraporn Porjai', nickname: 'Ketsaraporn', department: 'Sales Unit', position: 'Sales Executive', rbacRole: 'SALES_UNIT', phone: '0968043988', defaultPortal: 'PORTAL_SALES' },
    { id: 'MKT-01', code: 'MKT1', name: 'Ms. Taksaon Tipsrisombat', nickname: 'Taksaon', department: 'Marketing Unit', position: 'Marketing Executive', rbacRole: 'MARKETING_UNIT', phone: '0917672092', defaultPortal: 'PORTAL_MKT_LINE' },
    { id: 'MKT-02', code: 'MKT2', name: 'Mr. Khajornyot Jewkrang', nickname: 'Khajornyot', department: 'Marketing Unit', position: 'Marketing Specialist', rbacRole: 'MARKETING_UNIT', phone: '0638211294', defaultPortal: 'PORTAL_MKT_LINE' },
    { id: 'JPC-01', code: 'JPC1', name: 'Ms. Suleewan Siripirom', nickname: 'Suleewan', department: 'Japanese Corporate Unit', position: 'Japanese Corporate Coordinator', rbacRole: 'JAPANESE_CORP', phone: '0638108586', defaultPortal: 'PORTAL_SALES' },
    { id: 'JPC-02', code: 'JPC2', name: 'Mr. Naoki Furujo', nickname: 'Furujo', department: 'Japanese Corporate Unit', position: 'Japanese Corporate Manager', rbacRole: 'JAPANESE_CORP', phone: '0641484245', defaultPortal: 'PORTAL_SALES' }
  ];

  const PORTAL_META = {
    PORTAL_HOME: { title: 'ศูนย์รวมงานประจำวัน (My Daily Workspace)', subtitle: 'เลือกเข้าสู่พอร์ทัลประจำแผนก หรือเรียกใช้งานเครื่องมือด่วนข้ามแผนกได้ใน 1 คลิก' },
    PORTAL_SERVICE: { title: '1. Service & Field Operations Portal', subtitle: 'จัดการใบงานซ่อมภาคสนาม • ตารางจ่ายงานช่าง T01–T08 • งานล้าง PM • คู่มือ & Error Code' },
    PORTAL_IMS: { title: '2. Warehouse & Inventory Management (IMS)', subtitle: 'ตรวจสอบสต็อกเครื่อง 203 รุ่น • อะไหล่รถช่าง Van Stock • สินค้านำเข้า GIT • ตรวจรับเครื่อง QCF' },
    PORTAL_SALES: { title: '3. Sales, Dealer PRM & Japanese Corp (JPC)', subtitle: 'ออกใบเสนอราคา & คลัง QT เก่า 4,546+ ฉบับ • ทะเบียน S/N 33,634 เครื่อง • 360° Spec & Drawings' },
    PORTAL_MKT_LINE: { title: '4. Marketing Intelligence & Customer 360° Hub', subtitle: 'วิเคราะห์ยอดขาย & แคมเปญ FY2026 • การ์ดบริษัท 360° • สแกนนามบัตร & จัดอันดับลูกค้า' },
    PORTAL_ACC_HR: { title: '5. Accounting, Admin & HR E-Workflow Portal', subtitle: 'ออกใบกำกับภาษี / ใบส่งของ (DO) • เคลมประกัน • ตอกบัตร Auto-Stamp • ใบลา & เบิกค่าใช้จ่าย OCR' },
    PORTAL_EXEC: { title: '6. Executive 360° BI & Boardroom Command', subtitle: 'แดชบอร์ดอัจฉริยะลากวางอิสระ • สั่งงานด้วยเสียง 3 ภาษา • วิเคราะห์ GP% & จำลองสั่งนำเข้าโรงงาน' }
  };

  let activePortal = 'PORTAL_HOME';

  function getActiveSession_() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { return null; }
  }

  function normalizePhone_(raw) {
    let d = String(raw || '').replace(/\D/g, '');
    if (d.startsWith('66') && d.length >= 11) d = '0' + d.slice(2);
    if (d.length === 9 && !d.startsWith('0')) d = '0' + d;
    return d;
  }

  window.v2000FilterLoginStaff = function (deptFilter) {
    const sel = document.getElementById('v2000LoginStaffSelect');
    if (!sel) return;
    const filtered = (deptFilter && deptFilter !== 'ALL')
      ? STAFF_DIRECTORY.filter(s => s.department === deptFilter)
      : STAFF_DIRECTORY;
    sel.innerHTML = '<option value="">-- เลือกชื่อพนักงาน (' + filtered.length + ' รายชื่อ) --</option>' +
      filtered.map(s => `<option value="${s.id}">[${s.code}] ${s.name} (${s.nickname}) — ${s.position}</option>`).join('');
  };

  window.v2000OpenLoginScreen = function () {
    window.v2000FilterLoginStaff('ALL');
    document.getElementById('v2000LoginError')?.classList.add('hidden');
    document.getElementById('v2000LoginScreen')?.classList.remove('hidden');
  };

  window.v2000SubmitLogin = function () {
    const staffId = document.getElementById('v2000LoginStaffSelect')?.value || '';
    const rawPass = (document.getElementById('v2000LoginPassInput')?.value || '').trim();
    const errBox = document.getElementById('v2000LoginError');

    if (!staffId || !rawPass) {
      if (errBox) { errBox.textContent = '⚠️ กรุณาเลือกชื่อพนักงานและกรอกรหัสผ่าน (เบอร์มือถือ 10 หลัก)'; errBox.classList.remove('hidden'); }
      return;
    }

    const user = STAFF_DIRECTORY.find(s => s.id === staffId);
    if (!user) return;

    const normInput = /^\+?[\d\s-]+$/.test(rawPass) ? normalizePhone_(rawPass) : rawPass;
    const savedCustomPass = localStorage.getItem('hzk_v2000_custom_pass_' + user.id);
    const isValid = savedCustomPass ? (rawPass === savedCustomPass || normInput === user.phone) : (normInput === user.phone);

    if (!isValid) {
      if (errBox) { errBox.textContent = '❌ รหัสผ่านไม่ถูกต้อง (เข้าครั้งแรกกรุณาใช้เบอร์มือถือ 10 หลักของท่าน)'; errBox.classList.remove('hidden'); }
      return;
    }
    completeLogin_(user);
  };

  window.v2000QuickDemoExecutiveLogin = function () {
    completeLogin_(STAFF_DIRECTORY[1]);
  };

  function completeLogin_(user) {
    const sessionObj = {
      id: user.id, code: user.code, name: user.name, nickname: user.nickname,
      department: user.department, position: user.position, rbacRole: user.rbacRole,
      defaultPortal: user.defaultPortal, loginAt: new Date().toISOString()
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
    localStorage.setItem('hzk_active_tech_code', user.code);
    const isMgr = ['SUPER_ADMIN', 'EXECUTIVE', 'SUPERVISOR', 'ACCOUNTING_UNIT', 'SALES_UNIT'].includes(user.rbacRole);
    localStorage.setItem('hoshizaki_user_role_mode', isMgr ? 'MANAGER' : 'TECHNICIAN');

    document.getElementById('v2000LoginScreen')?.classList.add('hidden');
    syncSidebarUserUi_(sessionObj);
    window.v2000SwitchPortal(user.defaultPortal || 'PORTAL_HOME');
    window.showToast('เข้าสู่ระบบสำเร็จ: ' + user.name + ' (' + user.department + ')');
  }

  window.v2000Logout = function () {
    localStorage.removeItem(SESSION_KEY);
    window.v2000OpenLoginScreen();
  };

  function syncSidebarUserUi_(sess) {
    if (!sess) return;
    const initials = (sess.nickname || sess.code || 'HZ').slice(0, 2).toUpperCase();
    const av = document.getElementById('v2000SidebarAvatar');
    const nm = document.getElementById('v2000SidebarUserName');
    const dp = document.getElementById('v2000SidebarUserDept');
    const rolePill = document.getElementById('v2000RoleBadgePill');
    if (av) av.textContent = initials;
    if (nm) nm.textContent = sess.name;
    if (dp) dp.textContent = sess.department + ' • ' + sess.position;
    if (rolePill) rolePill.textContent = sess.rbacRole;

    const isSuper = (sess.rbacRole === 'SUPER_ADMIN' || sess.rbacRole === 'EXECUTIVE');
    let admLink = document.getElementById('v2000IsolatedAdminLink');
    if (isSuper && !admLink) {
      const topRight = document.querySelector('#v2000Topbar > div:last-child');
      if (topRight) {
        admLink = document.createElement('a');
        admLink.id = 'v2000IsolatedAdminLink';
        admLink.href = './admin.html';
        admLink.target = '_blank';
        admLink.className = 'px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 border border-amber-400/50 text-[11px] font-extrabold flex items-center gap-1 shadow-xs';
        admLink.innerHTML = '<i class="fa-solid fa-sliders"></i><span class="hidden lg:inline">Admin Console</span>';
        topRight.insertBefore(admLink, topRight.firstChild);
      }
    } else if (!isSuper && admLink) {
      admLink.remove();
    }
  }

  window.v2000ToggleJobSheetEditor = function (showFlag) {
    const wrap = document.getElementById('v2000EmbeddedJobFormWrapper');
    if (!wrap) return;
    if (showFlag) {
      wrap.classList.remove('hidden');
      wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      wrap.classList.add('hidden');
    }
  };

  window.v2000SwitchPortal = function (portalId) {
    activePortal = PORTAL_META[portalId] ? portalId : 'PORTAL_HOME';
    const meta = PORTAL_META[activePortal];

    const tEl = document.getElementById('v2000TopPortalTitle');
    const sEl = document.getElementById('v2000TopPortalSub');
    if (tEl) tEl.textContent = meta.title;
    if (sEl) sEl.textContent = meta.subtitle;

    document.querySelectorAll('[data-portal-nav]').forEach(btn => {
      if (btn.getAttribute('data-portal-nav') === activePortal) {
        btn.classList.add('active');
        btn.classList.remove('text-slate-600');
      } else {
        btn.classList.remove('active');
        if (btn.closest('#v2000MobileBottomNav')) btn.classList.add('text-slate-600');
      }
    });

    if (activePortal !== 'PORTAL_SERVICE') {
      document.getElementById('v2000EmbeddedJobFormWrapper')?.classList.add('hidden');
    }
    renderPortalCards_(activePortal);
  };

  function actionCardHtml_(icon, colorBg, title, desc, onClickJs, badgeText) {
    return `
      <button type="button" onclick="${onClickJs}" class="portal-card p-4 text-left flex flex-col justify-between gap-3 group w-full">
        <div class="flex items-start justify-between gap-2 w-full">
          <div class="w-11 h-11 rounded-2xl ${colorBg} text-white flex items-center justify-center text-lg shadow-sm flex-shrink-0 group-hover:scale-105 transition">
            <i class="${icon}"></i>
          </div>
          ${badgeText ? `<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-extrabold">${badgeText}</span>` : ''}
        </div>
        <div>
          <div class="font-extrabold text-sm text-[#002B49] group-hover:text-[#00A3E0] transition">${title}</div>
          <p class="text-[11.5px] text-slate-500 mt-1 leading-relaxed">${desc}</p>
        </div>
      </button>
    `;
  }

  function renderPortalCards_(portalId) {
    const container = document.getElementById('v2000PortalDynamicView');
    if (!container) return;
    const sess = getActiveSession_() || STAFF_DIRECTORY[1];
    const isSuper = (sess.rbacRole === 'SUPER_ADMIN' || sess.rbacRole === 'EXECUTIVE');

    if (portalId === 'PORTAL_HOME') {
      container.innerHTML = `
        <div class="bg-gradient-to-r from-[#002B49] via-[#004473] to-[#00A3E0] text-white rounded-3xl p-5 sm:p-6 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="space-y-1">
            <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-amber-300 text-[10.5px] font-extrabold">
              <i class="fa-solid fa-sparkles"></i> <span>WELCOME BACK • ${sess.department.toUpperCase()}</span>
            </div>
            <h2 class="text-xl sm:text-2xl font-black">สวัสดีคุณ ${sess.nickname} (${sess.name})</h2>
            <p class="text-xs text-sky-100">ตำแหน่ง: ${sess.position} • เลือกพอร์ทัลประจำแผนกด้านล่างเพื่อเริ่มต้นทำงาน</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" onclick="v2000SwitchPortal('${sess.defaultPortal || 'PORTAL_SERVICE'}')" class="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shadow">
              <i class="fa-solid fa-arrow-right mr-1"></i> เข้าพื้นที่งานหลักของฉัน
            </button>
            <button type="button" onclick="openUnifiedSerial360HubModal()" class="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/30 font-extrabold text-xs">
              <i class="fa-solid fa-barcode mr-1"></i> ค้นหา S/N 360°
            </button>
          </div>
        </div>

        <div>
          <h3 class="font-extrabold text-sm text-[#002B49] mb-3 flex items-center gap-2">
            <i class="fa-solid fa-layer-group text-[#00A3E0]"></i>
            <span>พอร์ทัลปฏิบัติการแยกตามสายงาน (6 Department Portals)</span>
          </h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            ${actionCardHtml_('fa-solid fa-screwdriver-wrench', 'bg-sky-600', '1. Service & Field Ops', 'เปิดใบงานซ่อมภาคสนาม ตารางจ่ายงานช่าง T01–T08 งานล้าง PM และคู่มือ Error Code', "v2000SwitchPortal('PORTAL_SERVICE')", 'T01–T08')}
            ${actionCardHtml_('fa-solid fa-warehouse', 'bg-teal-600', '2. Warehouse & IMS Stock', 'เช็กสต็อกเครื่อง 203 รุ่น คลังรถช่าง Van Stock เรือเข้า GIT และตรวจรับเครื่อง QCF', "v2000SwitchPortal('PORTAL_IMS')", '203 Models')}
            ${actionCardHtml_('fa-solid fa-handshake', 'bg-amber-600', '3. Sales, Dealer & JPC', 'ออกใบเสนอราคา ค้นหา QT เก่า 4,546+ ฉบับ ทะเบียน S/N 33,634 เครื่อง และ Spec 360°', "v2000SwitchPortal('PORTAL_SALES')", '4,546+ QTs')}
            ${actionCardHtml_('fa-solid fa-bullhorn', 'bg-[#06C755]', '4. Marketing & Customer 360°', 'รายงานยอดขาย FY2026 การ์ดบริษัท 360° สแกนนามบัตร และจัดอันดับลูกค้า Top 20', "v2000SwitchPortal('PORTAL_MKT_LINE')", 'FY2026 DATA')}
            ${actionCardHtml_('fa-solid fa-file-invoice-dollar', 'bg-indigo-600', '5. Accounting, Admin & HR', 'ใบกำกับภาษี ใบส่งของ DO เคลมประกัน ตอกบัตร Auto-Stamp ใบลา และเบิกค่าใช้จ่าย OCR', "v2000SwitchPortal('PORTAL_ACC_HR')", 'ERP & HR')}
            ${actionCardHtml_('fa-solid fa-crown', 'bg-[#002B49]', '6. Executive 360° BI', 'แดชบอร์ดอัจฉริยะลากวางอิสระ สั่งเสียง 3 ภาษา วิเคราะห์ GP% และแผนสั่งนำเข้าโรงงาน', "v2000SwitchPortal('PORTAL_EXEC')", 'BOARDROOM')}
          </div>
        </div>
      `;
      return;
    }

    if (portalId === 'PORTAL_SERVICE') {
      container.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          ${actionCardHtml_('fa-solid fa-file-pen', 'bg-emerald-600', 'สร้าง / กรอกใบงานบริการ (Job Sheet)', 'เปิดแบบฟอร์มใบแจ้งบริการภาคสนาม บันทึกอาการเสีย อะไหล่ และออกใบเสนอราคาทันที', "v2000ToggleJobSheetEditor(true); if(typeof createNewJobForm==='function') createNewJobForm();", 'EXPRESS')}
          ${actionCardHtml_('fa-solid fa-calendar-days', 'bg-amber-500', 'ตารางจ่ายงานช่าง (Service Dispatch)', 'ดูคิวงานรายวัน/สัปดาห์ มอบหมายงานช่าง T01–T08 และซิงค์แจ้งเตือนเข้า LINE', "if(typeof openScheduleModal==='function') openScheduleModal(); else openServiceDispatchCalendarModal();", 'SCHEDULE')}
          ${actionCardHtml_('fa-solid fa-tower-broadcast', 'bg-[#002B49]', 'Service Control Tower V.1188', 'ศูนย์ควบคุมงานซ่อม งานค้างรออะไหล่ SLA และติดตามสถานะช่างภาคสนาม', "openServiceControlTowerV1188Modal()", 'CONTROL')}
          ${actionCardHtml_('fa-solid fa-spray-can-sparkles', 'bg-teal-600', 'งานล้าง PM & Big Cleaning', 'ออกรายงาน PM มาตรฐานโรงงาน คำนวณราคาสัญญา PM รายปี และแจ้งเตือนรอบล้าง', "openPmReportStudioModal()", 'PM SUITE')}
          ${actionCardHtml_('fa-solid fa-handshake-angle', 'bg-rose-700', 'ศูนย์บริหารงาน Outsource', 'ส่งลิงก์งานให้คู่ค้า คำนวณค่าจ้างตามจังหวัด และตรวจรับรายงานภาพ Before/After', "openOutsourceAndDealerClaimHubModal()", 'PARTNERS')}
          ${actionCardHtml_('fa-solid fa-triangle-exclamation', 'bg-slate-700', 'คู่มือช่าง, Error Code & ประวัติ 5 ปี', 'ค้นหาโค้ด E1–E4 คู่มือ PDF ใน Google Drive และประวัติซ่อมเก่าย้อนหลัง 4–5 ปี', "if(typeof openErrorCodeModal==='function') openErrorCodeModal();", 'MANUALS')}
        </div>
      `;
      return;
    }

    if (portalId === 'PORTAL_IMS') {
      container.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          ${actionCardHtml_('fa-solid fa-cubes-stacked', 'bg-teal-600', 'ศูนย์บริหารคลังสินค้า IMS ครบวงจร', 'จัดการสต็อก RM • WIP • FG • MRO ระบบ FIFO, ROP และเชื่อมข้อมูล Navision ERP', "openEnterpriseInventoryImsModal('DASHBOARD')", 'IMS CORE')}
          ${actionCardHtml_('fa-solid fa-boxes-stacked', 'bg-sky-700', 'เช็กสต็อกเครื่องพร้อมส่ง (203 รุ่น)', 'ตรวจสอบจำนวนพร้อมขาย จองโครงการ สินค้าค้าง >180 วัน และเครื่องโชว์/มีตำหนิ (602 รายการ)', "openLiveStockSnapshotModal()", 'LIVE STOCK')}
          ${actionCardHtml_('fa-solid fa-magnifying-glass-plus', 'bg-[#002B49]', 'Smart Parts Search 360°', 'ค้นหารหัสอะไหล่ 3-Tier Compatibility เช็กสต็อก 4 จุดจัดเก็บ และดึงลงใบงานทันที', "openSmartParts360Modal()", 'PARTS 360°')}
          ${actionCardHtml_('fa-solid fa-truck-ramp-box', 'bg-orange-600', 'คลังอะไหล่รถช่าง (Van Stock T01–T08)', 'ตรวจนับสต็อกติดรถช่าง เบิกเติมอะไหล่ และโอนย้ายอะไหล่ระหว่างรถบริการ', "openTechnicianVanStockModal()", 'VAN STOCK')}
          ${actionCardHtml_('fa-solid fa-clipboard-check', 'bg-emerald-700', 'ตรวจรับเครื่องเข้าคลัง & ออกใบ QCF', 'บันทึกสภาพกล่อง/ตัวเครื่อง ถ่ายรูปจุดตำหนิ และออกรายงาน Damage / Hold Inspection', "openDamageDemoStockModal()", 'QC & HOLD')}
          ${actionCardHtml_('fa-solid fa-truck-fast', 'bg-amber-600', 'คลังเช่า 3PL · ขนส่ง & e-POD', 'จัดการใบเบิกปล่อยสินค้า 3PL เรียกรถขนส่ง และยืนยันการส่งมอบด้วย QR e-POD', "open3plLogisticsAndAgingModal('3PL_GATEPASS')", '3PL & e-POD')}
        </div>
      `;
      return;
    }

    if (portalId === 'PORTAL_SALES') {
      container.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          ${actionCardHtml_('fa-solid fa-file-invoice-dollar', 'bg-amber-600', 'สร้างใบเสนอราคา (Quotation Studio)', 'ออกใบเสนอราคาเครื่องใหม่ อะไหล่ และสัญญา PM พร้อมคำนวณส่วนลดและส่ง PDF ทันที', "if(typeof generateReceiptModal==='function') generateReceiptModal(false);", 'NEW QUOTE')}
          ${actionCardHtml_('fa-solid fa-folder-open', 'bg-sky-600', 'คลังใบเสนอราคาเก่า (4,546+ ฉบับ)', 'ค้นหาใบเสนอราคาย้อนหลังตามชื่อลูกค้า เลขที่ QT หรือรุ่นเครื่อง แล้วโคลนมาแก้ไขได้ทันที', "if(typeof openQuotationArchiveModal==='function') openQuotationArchiveModal();", 'ARCHIVE')}
          ${actionCardHtml_('fa-solid fa-barcode', 'bg-[#002B49]', 'ทะเบียน S/N 360° (33,634 เครื่อง)', 'ตรวจสอบประวัติการขาย ดีลเลอร์ผู้ดูแล ประวัติซ่อม และใบเสนอราคาทั้งหมดของเครื่องนั้น', "openUnifiedSerial360HubModal()", 'S/N 360°')}
          ${actionCardHtml_('fa-solid fa-rotate', 'bg-teal-600', '360° Interactive Spec & Drawings', 'หมุนดูสเปกขนาด จุดต่อน้ำดี/น้ำทิ้ง กำลังไฟ และเปิดไฟล์ Spec Sheet เต็มหน้าจอส่งลูกค้า', "openInteractive360SpecModal()", '360° SPEC')}
          ${actionCardHtml_('fa-solid fa-building-user', 'bg-indigo-700', 'B2B Deal Registration & JPC Portal', 'บริหารช่องทาง Dealer เกรด A/B/C เชนร้านอาหาร และลูกค้าองค์กรญี่ปุ่น (JPC)', "openSaleMarketingGrowthModal('CRM_PIPELINE')", 'B2B & JPC')}
          ${actionCardHtml_('fa-solid fa-ship', 'bg-cyan-700', 'ติดตามสินค้านำเข้าจากโรงงาน (GIT)', 'ตรวจสอบสถานะตู้คอนเทนเนอร์ กำหนดเข้าคลัง (ETA) และวางแผนสั่งนำเข้าล่วงหน้า', "openSalesMarketing360Board('FACTORY_IMPORT')", 'FACTORY GIT')}
        </div>
      `;
      return;
    }

    if (portalId === 'PORTAL_MKT_LINE') {
      container.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          ${actionCardHtml_('fa-solid fa-chart-column', 'bg-sky-700', 'นำเข้า & วิเคราะห์ Marketing Summary', 'อัปโหลดไฟล์ Excel สรุปยอดขาย FY2026 แยกหมวดสินค้า ลูกค้า และกระจายข้อมูลให้ทุกแผนก', "openMarketingSummaryImporterModal('MKT_SALES')", 'FY2026 DATA')}
          ${actionCardHtml_('fa-solid fa-address-card', 'bg-[#002B49]', 'การ์ดข้อมูลบริษัท 360° & สแกนนามบัตร', 'ถ่ายรูปสแกนนามบัตรเข้าฐานข้อมูล ดูพิกัด Google Maps และไทม์ไลน์ซื้อ-ซ่อมของลูกค้า', "openSalesMarketing360Board('COMPANY_360')", 'CRM 360°')}
          ${actionCardHtml_('fa-solid fa-wand-magic-sparkles', 'bg-fuchsia-700', 'Unified AI Content & Promo Studio', 'สร้างการ์ดโปรโมชัน การ์ดตรวจเช็กเครื่องด้วยตนเอง และสื่อประชาสัมพันธ์ดีลเลอร์', "openUnifiedAiContentAndCardStudio('SERVICE_SELF_CHECK')", 'AI STUDIO')}
          ${actionCardHtml_('fa-solid fa-store', 'bg-amber-600', 'ออกบูธ THAIFEX / Showroom & Leads', 'บันทึกข้อมูลผู้เยี่ยมชมบูธและจ่ายลีดเข้าเครือข่ายดีลเลอร์หรือทีมขายอัตโนมัติ', "openSaleMarketingGrowthModal('EVENTS_SHOWROOM')", 'EVENTS')}
          ${actionCardHtml_('fa-solid fa-trophy', 'bg-emerald-700', 'จัดอันดับ Top 3/5/10/20 & กราฟเปรียบเทียบ', 'เปรียบเทียบยอดซื้อรายบริษัท ดีลเลอร์ และกลุ่มลูกค้าที่มีโอกาสอัปเกรด Trade-In', "openSalesMarketing360Board('COMPARE_TOP')", 'RANKING')}
        </div>
      `;
      return;
    }

    if (portalId === 'PORTAL_ACC_HR') {
      container.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          ${actionCardHtml_('fa-solid fa-file-invoice', 'bg-[#002B49]', 'สตูดิโอใบกำกับภาษี (Tax Invoice / SI)', 'ออกใบกำกับภาษี/ใบเสร็จรับเงิน ตรวจสอบยอดค้างชำระ (AR Aging) และเชื่อมต่อ NAV ERP', "openAccountingTaxInvoiceStudioModal()", 'TAX & AR')}
          ${actionCardHtml_('fa-solid fa-truck', 'bg-sky-700', 'ออกใบส่งของ (Delivery Order / DO)', 'สร้างเอกสารส่งมอบเครื่องและอะไหล่ พร้อมลงลายมือชื่อดิจิทัลและติดตามสถานะจัดส่ง', "openAdminDeliveryOrderStudioModal()", 'DELIVERY')}
          ${actionCardHtml_('fa-solid fa-file-shield', 'bg-rose-600', 'ใบเคลมประกัน & Tag ส่งคืนอะไหล่เสีย', 'ออกฟอร์ม Warranty Claim มาตรฐานโรงงาน Hoshizaki และป้าย Defective Part Tag', "if(typeof openWarrantyClaimModal==='function') openWarrantyClaimModal();", 'WARRANTY')}
          ${actionCardHtml_('fa-solid fa-fingerprint', 'bg-emerald-600', 'ตอกบัตร Auto-Stamp · WFH Selfie & OT', 'ลงเวลาเข้า-ออกงานภาคสนาม บันทึกพิกัด GPS และคำนวณชั่วโมงทำงานล่วงเวลาอัตโนมัติ', "openHrWorkflowSuiteModal('ATTENDANCE')", 'TIME & OT')}
          ${actionCardHtml_('fa-solid fa-receipt', 'bg-amber-600', 'เบิกค่าใช้จ่าย & สแกนบิล Batch OCR', 'เบิกค่าทางด่วน ค่าจอดรถ ค่าเดินทางต่างจังหวัด Pre-Travel และแบบฟอร์ม RINGI', "openHrWorkflowSuiteModal('EXPENSE_FORMS')", 'EXPENSES')}
          ${actionCardHtml_('fa-solid fa-calendar-minus', 'bg-indigo-600', 'ยื่นใบลาออนไลน์ & รอบโอนจ่ายรายสัปดาห์', 'อนุมัติวันลา ซิงค์ตารางช่าง และสรุปรอบตัดยอดเบิกจ่าย จันทร์–อังคาร โอน พฤหัส–ศุกร์', "openHrWorkflowSuiteModal('LEAVE')", 'HR LEAVE')}
        </div>
      `;
      return;
    }

    if (portalId === 'PORTAL_EXEC') {
      container.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          ${actionCardHtml_('fa-solid fa-brain', 'bg-gradient-to-br from-[#002B49] to-[#00A3E0]', 'Smart Intelligent BI & Voice Studio', 'แดชบอร์ดลากวางปรับขนาดการ์ดอิสระ คลิกกรองข้ามกราฟ และสั่งงานด้วยเสียง 3 ภาษา (TH/EN/JP)', "openSmartIntelligentDashboardV1196('EXEC')", 'AI + VOICE')}
          ${actionCardHtml_('fa-solid fa-chart-line', 'bg-amber-600', 'Sales, Marketing & Executive 360° Board', 'ติดตามยอดขายรายวัน/สัปดาห์/เดือน/ปี โหมดนำเสนอประชุม Zoom/Teams และแผนนำเข้าโรงงาน', "openSalesMarketing360Board('DAILY_LIVE')", 'LIVE 360°')}
          ${actionCardHtml_('fa-solid fa-lock', 'bg-rose-800', 'ฐานราคาทุน & วิเคราะห์ GP% (Confidential)', 'ตรวจสอบต้นทุนสินค้า กำไรขั้นต้นรายดีล และอนุมัติส่วนลดพิเศษ (เฉพาะผู้บริหาร)', "if(typeof openConfidentialCostGpModal==='function') openConfidentialCostGpModal();", 'CONFIDENTIAL')}
          ${actionCardHtml_('fa-solid fa-chart-pie', 'bg-emerald-700', 'KPI Report Studio (รายสัปดาห์/ไตรมาส)', 'สร้างสไลด์สรุปผลงานทุกแผนก ส่งออก Excel 4 ชีต และรายงานผู้บริหาร 3 ภาษา', "openKpiReportStudioModal('DASHBOARD')", 'KPI STUDIO')}
          ${actionCardHtml_('fa-solid fa-magnifying-glass-dollar', 'bg-indigo-700', 'ตรวจสอบงานค้างวางบิล (Revenue Audit)', 'ตรวจจับใบงานที่ปิดงานแล้วแต่ยังไม่ออกใบเสนอราคาหรือยังไม่วางบิลบัญชี', "openRevenueLeakageAuditModal()", 'AUDIT')}
          ${isSuper ? actionCardHtml_('fa-solid fa-shield-halved', 'bg-slate-900', 'เปิด Super Admin Control Console (หน้าแยก)', 'เข้าสู่หน้าคอนโซลจัดการสิทธิ์ 22 บัญชี เปิด/ปิดโมดูล ควบคุม LINE Bot และสำรองข้อมูล', "window.open('./admin.html', '_blank')", 'SUPER ADMIN') : ''}
        </div>
      `;
    }
  }

  window.addEventListener('DOMContentLoaded', function () {
    const sess = getActiveSession_();
    if (!sess) {
      window.v2000OpenLoginScreen();
    } else {
      syncSidebarUserUi_(sess);
      window.v2000SwitchPortal(sess.defaultPortal || 'PORTAL_HOME');
    }
  });
})();
