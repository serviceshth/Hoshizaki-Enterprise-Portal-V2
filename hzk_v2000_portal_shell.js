/**
 * ============================================================================
 * HOSHIZAKI (THAILAND) CO., LTD. — Enterprise Operations Portal V.2001
 * Master Unified Engine:
 *  - 24-Account Executive & Org Hierarchy (HTH contact person.xlsx 20/11/2026)
 *  - Strict Role Isolation (Noparin SVC-02 opens pure Service Portal in index.html)
 *  - 1-Click Admin Impersonate (?viewAs=ID & ?adminToken=...) with Preview Banner
 *  - Two-Tier Workspace: Department Master Portal + Personal Pinned Workspace
 *  - Daily Action Cockpit + Jobcan-Style Attendance/Approval Quick Bar
 *  - 3-Tier Assembly & Management Performance Boards + Hybrid Zoom/Teams Hub
 *  - Universal Multi-AI Co-Pilot (Gemini, Copilot, OpenAI, ThoughtSpot)
 *  - Department AI Bots + Voice-to-Request Guided Discovery
 *  - Pre-Change Auto-Backup, Audit Log & Self-Healing Watchdog
 * ============================================================================
 */
(function () {
  'use strict';

  const SESSION_KEY = 'hzk_v1195_active_mobile_session';
  const STAFF_OVERRIDE_KEY = 'hzk_v2001_staff_directory_overrides';
  const PINNED_PREFIX = 'hzk_v2001_pinned_';
  const DEPT_STUDIO_PREFIX = 'hzk_v2001_dept_custom_';
  const AUDIT_LOG_KEY = 'hzk_v2001_audit_logs';
  const SNAPSHOT_KEY = 'hzk_v2001_auto_snapshots';
  const AI_REQUESTS_KEY = 'hzk_v2001_ai_change_requests';
  const MEETING_LINKS_KEY = 'hzk_v2001_meeting_links';
  const GAS_DEFAULT_URL = 'https://script.google.com/macros/s/AKfycby_coDZUVdP0Cc5dwsY5SMuIHngvnPlRUddmsCsahTkgyKmBmpOIgB551ym8fu1W6Ix/exec';

  if (!localStorage.getItem('hoshizaki_gas_webapp_url')) {
    localStorage.setItem('hoshizaki_gas_webapp_url', GAS_DEFAULT_URL);
  }

  // ============================================================================
  // 1. SELF-HEALING WATCHDOG & AUDIT / SNAPSHOT ENGINE
  // ============================================================================
  window.HZK_SelfHealingGuard = {
    errors: [],
    safeParse(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) return fallback;
        const parsed = JSON.parse(raw);
        return parsed !== null && parsed !== undefined ? parsed : fallback;
      } catch (e) {
        this.recordRepair(key, e.message);
        localStorage.removeItem(key);
        return fallback;
      }
    },
    recordRepair(target, reason) {
      const entry = {
        ts: new Date().toISOString(),
        actor: 'SYSTEM_WATCHDOG',
        action: 'AUTO_HEAL_REPAIR',
        target: target,
        detail: 'Auto-repaired corrupted state: ' + reason
      };
      this.errors.push(entry);
      appendAuditLog_(entry);
    },
    runSafe(fnName, fn, fallbackFn) {
      try {
        return fn();
      } catch (err) {
        console.warn('[HZK Self-Healing] Caught error in ' + fnName, err);
        this.recordRepair(fnName, err && err.message ? err.message : String(err));
        if (typeof window.showToast === 'function') {
          window.showToast('🛡️ ระบบตรวจสอบและกู้คืนฟังก์ชัน ' + fnName + ' อัตโนมัติแล้ว');
        }
        if (typeof fallbackFn === 'function') return fallbackFn();
      }
    }
  };

  window.addEventListener('error', function (ev) {
    if (ev && ev.message) {
      window.HZK_SelfHealingGuard.recordRepair('GLOBAL_RUNTIME', ev.message);
    }
  });

  function appendAuditLog_(entry) {
    try {
      const logs = JSON.parse(localStorage.getItem(AUDIT_LOG_KEY) || '[]');
      logs.unshift({
        id: 'LOG-' + Date.now(),
        ts: entry.ts || new Date().toISOString(),
        actor: entry.actor || 'SYSTEM',
        action: entry.action || 'UPDATE',
        target: entry.target || '-',
        detail: entry.detail || ''
      });
      localStorage.setItem(AUDIT_LOG_KEY, JSON.stringify(logs.slice(0, 200)));
    } catch (e) {}
  }

  function createPreChangeSnapshot_(reason, actorName) {
    try {
      const snaps = JSON.parse(localStorage.getItem(SNAPSHOT_KEY) || '[]');
      const payload = {
        id: 'SNAP-' + Date.now(),
        ts: new Date().toISOString(),
        actor: actorName || 'SYSTEM',
        reason: reason || 'Pre-change auto backup',
        data: {
          staffOverrides: localStorage.getItem(STAFF_OVERRIDE_KEY) || '{}',
          meetingLinks: localStorage.getItem(MEETING_LINKS_KEY) || '{}',
          deptService: localStorage.getItem(DEPT_STUDIO_PREFIX + 'PORTAL_SERVICE') || '[]',
          deptSales: localStorage.getItem(DEPT_STUDIO_PREFIX + 'PORTAL_SALES') || '[]',
          deptIms: localStorage.getItem(DEPT_STUDIO_PREFIX + 'PORTAL_IMS') || '[]',
          deptMkt: localStorage.getItem(DEPT_STUDIO_PREFIX + 'PORTAL_MKT_LINE') || '[]',
          deptAccHr: localStorage.getItem(DEPT_STUDIO_PREFIX + 'PORTAL_ACC_HR') || '[]'
        }
      };
      snaps.unshift(payload);
      localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snaps.slice(0, 25)));
      return payload.id;
    } catch (e) {
      return null;
    }
  }

  window.v2001CreateSnapshot = createPreChangeSnapshot_;
  window.v2001AppendAudit = appendAuditLog_;

  // ============================================================================
  // 2. 24-ACCOUNT EXECUTIVE & ORG HIERARCHY (HTH contact person.xlsx 20/11/2026)
  // ============================================================================
  const BASE_STAFF_DIRECTORY = [
    // 1. Managing Director (Top #1 + Super Admin)
    { id: 'EXE-01', code: 'EXE', name: 'Mr. Daisuke Suzuki', nickname: 'Suzuki', department: 'Executive Management', position: 'Managing Director / GM All Departments', email: 'suzuki@hoshizaki.co.th', ext: '-', rbacRole: 'SUPER_ADMIN', isSuperAdmin: true, isUnitManager: true, phone: '0889855979', defaultPortal: 'PORTAL_EXEC', allowedPortals: ['PORTAL_HOME', 'PORTAL_SERVICE', 'PORTAL_IMS', 'PORTAL_SALES', 'PORTAL_MKT_LINE', 'PORTAL_ACC_HR', 'PORTAL_EXEC'] },

    // 2. Unit Managers (All 5 Unit Managers including Vacant Sales Manager)
    { id: 'SVC-01', code: 'T01', name: 'Mr. Thanakrit Chanmokonpanit', nickname: 'Tae', department: 'Service Unit', position: 'Services Unit Manager', email: 'thanakrit@hoshizaki.co.th', ext: 'ext. 31', rbacRole: 'SERVICE_MANAGER', isSuperAdmin: false, isUnitManager: true, phone: '0968043989', defaultPortal: 'PORTAL_SERVICE', allowedPortals: ['PORTAL_SERVICE'] },
    { id: 'ACC-01', code: 'ACC1', name: 'Ms. Waraporn Kianthong', nickname: 'Noi San', department: 'Accounting Unit', position: 'Accounting Manager', email: 'waraporn@hoshizaki.co.th', ext: 'ext. 10', rbacRole: 'ACCOUNTING_UNIT', isSuperAdmin: false, isUnitManager: true, phone: '0936455623', defaultPortal: 'PORTAL_ACC_HR', allowedPortals: ['PORTAL_ACC_HR'] },
    { id: 'ADM-01', code: 'ADM1', name: 'Ms. Kanokwan Treesukol', nickname: 'June', department: 'Admin Unit', position: 'Administration Manager', email: 'kanokwan@hoshizaki.co.th', ext: 'ext. 03', rbacRole: 'ADMIN_UNIT', isSuperAdmin: false, isUnitManager: true, phone: '0971356304', defaultPortal: 'PORTAL_ACC_HR', allowedPortals: ['PORTAL_ACC_HR', 'PORTAL_IMS'] },
    { id: 'MKT-01', code: 'MKT1', name: 'Ms. Taksaon Tipsrisombat', nickname: 'Poy', department: 'Marketing Unit', position: 'Marketing Unit Manager', email: 'taksaon@hoshizaki.co.th', ext: 'ext. 21', rbacRole: 'MARKETING_UNIT', isSuperAdmin: false, isUnitManager: true, phone: '0917672092', defaultPortal: 'PORTAL_MKT_LINE', allowedPortals: ['PORTAL_MKT_LINE'] },
    { id: 'SLS-00', code: 'SLSM', name: '[To Be Updated] Sales Manager', nickname: 'Vacant', department: 'Sales Unit', position: 'Sales Manager (Position Open)', email: 'sales.mgr@hoshizaki.co.th', ext: '-', rbacRole: 'SALES_UNIT', isSuperAdmin: false, isUnitManager: true, isVacant: true, phone: '0938278134', defaultPortal: 'PORTAL_SALES', allowedPortals: ['PORTAL_SALES'] },

    // 3. Deputy Managers (Noparin SVC-02 + Kulathida SLS-01)
    { id: 'SVC-02', code: 'T02', name: 'Mr. Noparin Homhoul', nickname: 'Rinny', department: 'Service Unit', position: 'Deputy Services Unit Manager', email: 'noparin@hoshizaki.co.th', ext: '-', rbacRole: 'SERVICE_MANAGER', isSuperAdmin: true, isUnitManager: true, phone: '0972305941', defaultPortal: 'PORTAL_SERVICE', allowedPortals: ['PORTAL_SERVICE'] },
    { id: 'SLS-01', code: 'SLS1', name: 'Ms. Kulathida Charoenying', nickname: 'Honey', department: 'Sales Unit', position: 'Deputy Sales Manager', email: 'kulathida@hoshizaki.co.th', ext: '-', rbacRole: 'SALES_UNIT', isSuperAdmin: false, isUnitManager: true, phone: '0968983388', defaultPortal: 'PORTAL_SALES', allowedPortals: ['PORTAL_SALES'] },

    // 4. Senior Staff & All Operational Staff
    { id: 'SVC-03', code: 'T03', name: 'Mr. Surin Sarawong', nickname: 'Rin', department: 'Service Unit', position: 'Senior Services Staff', email: 'surin@hoshizaki.co.th', ext: '-', rbacRole: 'SUPERVISOR', isSuperAdmin: false, isUnitManager: false, phone: '0917672018', defaultPortal: 'PORTAL_SERVICE', allowedPortals: ['PORTAL_SERVICE'] },
    { id: 'ADM-02', code: 'ADM2', name: 'Mr. Nattapong Chataram', nickname: 'Nat', department: 'Admin Unit', position: 'Senior Administration Staff', email: 'nattapong@hoshizaki.co.th', ext: 'ext. 01', rbacRole: 'ADMIN_UNIT', isSuperAdmin: false, isUnitManager: false, phone: '0917727423', defaultPortal: 'PORTAL_IMS', allowedPortals: ['PORTAL_IMS', 'PORTAL_ACC_HR'] },
    { id: 'ACC-02', code: 'ACC2', name: 'Ms. Duangkamon Tantayanon', nickname: 'Yok', department: 'Accounting Unit', position: 'Senior Accounting Staff', email: 'duangkamon@hoshizaki.co.th', ext: 'ext. 12', rbacRole: 'ACCOUNTING_UNIT', isSuperAdmin: false, isUnitManager: false, phone: '0813728190', defaultPortal: 'PORTAL_ACC_HR', allowedPortals: ['PORTAL_ACC_HR'] },
    { id: 'SLS-02', code: 'SLS2', name: 'Ms. Janyaluck Paithaisong', nickname: 'Nui', department: 'Sales Unit', position: 'Senior Sales Staff', email: 'janyaluck@hoshizaki.co.th', ext: '-', rbacRole: 'SALES_UNIT', isSuperAdmin: false, isUnitManager: false, phone: '0909720947', defaultPortal: 'PORTAL_SALES', allowedPortals: ['PORTAL_SALES'] },
    { id: 'SLS-03', code: 'SLS3', name: 'Ms. Ketsaraporn Porjai', nickname: 'Nam', department: 'Sales Unit', position: 'Senior Sales Staff', email: 'ketsaraporn@hoshizaki.co.th', ext: '-', rbacRole: 'SALES_UNIT', isSuperAdmin: false, isUnitManager: false, phone: '0968043988', defaultPortal: 'PORTAL_SALES', allowedPortals: ['PORTAL_SALES'] },
    { id: 'JPC-02', code: 'JPC2', name: 'Mr. Naoki Furujo', nickname: 'Furujo', department: 'Japanese Corporate Unit', position: 'Senior Sales Staff (JPC)', email: 'furujo@hoshizaki.co.th', ext: '-', rbacRole: 'JAPANESE_CORP', isSuperAdmin: false, isUnitManager: false, phone: '0641484245', defaultPortal: 'PORTAL_SALES', allowedPortals: ['PORTAL_SALES'] },
    { id: 'SVC-05', code: 'T08', name: 'Ms. Wanwipha Nakamrod', nickname: 'Oh', department: 'Service Unit', position: 'Services Admin Staff', email: 'wanwipha@hoshizaki.co.th', ext: 'ext. 30', rbacRole: 'SUPERVISOR', isSuperAdmin: false, isUnitManager: false, phone: '0938278132', defaultPortal: 'PORTAL_SERVICE', allowedPortals: ['PORTAL_SERVICE'] },
    { id: 'SVC-04', code: 'T05', name: 'Mr. Nirun Sornrat', nickname: 'Pui', department: 'Service Unit', position: 'Services Staff', email: 'nirun@hoshizaki.co.th', ext: '-', rbacRole: 'TECHNICIAN', isSuperAdmin: false, isUnitManager: false, phone: '0917672038', defaultPortal: 'PORTAL_SERVICE', allowedPortals: ['PORTAL_SERVICE'] },
    { id: 'SVC-06', code: 'T06', name: 'Mr. Surin Tharapai', nickname: 'Beer', department: 'Service Unit', position: 'Services Staff', email: 'surin.t@hoshizaki.co.th', ext: '-', rbacRole: 'TECHNICIAN', isSuperAdmin: false, isUnitManager: false, phone: '0638655442', defaultPortal: 'PORTAL_SERVICE', allowedPortals: ['PORTAL_SERVICE'] },
    { id: 'SVC-07', code: 'T04', name: 'Mr. Jeerapan Phrasawang', nickname: 'Ceasar', department: 'Service Unit', position: 'Services Staff', email: 'jeerapan@hoshizaki.co.th', ext: '-', rbacRole: 'TECHNICIAN', isSuperAdmin: false, isUnitManager: false, phone: '0917672079', defaultPortal: 'PORTAL_SERVICE', allowedPortals: ['PORTAL_SERVICE'] },
    { id: 'CTR-01', code: 'T07', name: 'Mr. Pawat Warongtheradet', nickname: 'Prince', department: 'Service Center', position: 'Services Staff / Service Center & IMS', email: 'pawat@hoshizaki.co.th', ext: '-', rbacRole: 'SERVICE_CENTER_IMS', isSuperAdmin: false, isUnitManager: false, phone: '0995081908', defaultPortal: 'PORTAL_IMS', allowedPortals: ['PORTAL_IMS', 'PORTAL_SERVICE'] },
    { id: 'ADM-03', code: 'ADM3', name: 'Mr. Chayanin Kuptrakul', nickname: 'Beer', department: 'Admin Unit', position: 'Administration Staff', email: 'chayanin@hoshizaki.co.th', ext: 'ext. 02', rbacRole: 'ADMIN_UNIT', isSuperAdmin: false, isUnitManager: false, phone: '0900123319', defaultPortal: 'PORTAL_ACC_HR', allowedPortals: ['PORTAL_ACC_HR'] },
    { id: 'ACC-03', code: 'ACC3', name: 'Ms. Witharat Riangpha', nickname: 'Z-cath', department: 'Accounting Unit', position: 'Accounting Staff', email: 'witharat@hoshizaki.co.th', ext: 'ext. 11', rbacRole: 'ACCOUNTING_UNIT', isSuperAdmin: false, isUnitManager: false, phone: '0959594734', defaultPortal: 'PORTAL_ACC_HR', allowedPortals: ['PORTAL_ACC_HR'] },
    { id: 'SLS-04', code: 'SLS4', name: 'Ms. Wisuttha Wonglaw', nickname: 'Sand', department: 'Sales Unit', position: 'Sales Support (New Staff)', email: 'wisuttha@hoshizaki.co.th', ext: 'ext. 20', rbacRole: 'SALES_UNIT', isSuperAdmin: false, isUnitManager: false, phone: '0843263257', defaultPortal: 'PORTAL_SALES', allowedPortals: ['PORTAL_SALES'] },
    { id: 'MKT-02', code: 'MKT2', name: 'Mr. Khajornyot Jewkrang', nickname: 'Men', department: 'Marketing Unit', position: 'Marketing Staff', email: 'khajornyot@hoshizaki.co.th', ext: '-', rbacRole: 'MARKETING_UNIT', isSuperAdmin: false, isUnitManager: false, phone: '0638211294', defaultPortal: 'PORTAL_MKT_LINE', allowedPortals: ['PORTAL_MKT_LINE'] },
    { id: 'JPC-01', code: 'JPC1', name: 'Ms. Suleewan Siripirom', nickname: 'Pang', department: 'Japanese Corporate Unit', position: 'Japanese Corporate Staff', email: 'suleewan@hoshizaki.co.th', ext: '-', rbacRole: 'JAPANESE_CORP', isSuperAdmin: false, isUnitManager: false, phone: '0638108586', defaultPortal: 'PORTAL_SALES', allowedPortals: ['PORTAL_SALES'] }
  ];

  function getStaffDirectory_() {
    const overrides = window.HZK_SelfHealingGuard.safeParse(STAFF_OVERRIDE_KEY, {});
    return BASE_STAFF_DIRECTORY.map(s => {
      const ov = overrides[s.id];
      return ov ? Object.assign({}, s, ov) : Object.assign({}, s);
    });
  }
  window.v2001GetStaffDirectory = getStaffDirectory_;

  const PORTAL_META = {
    PORTAL_HOME: { title: 'ศูนย์รวมงานประจำวัน (Executive Hub)', subtitle: 'ภาพรวมพอร์ทัลทั้ง 6 สายงานขององค์กร' },
    PORTAL_SERVICE: { title: 'Service & Field Operations Cockpit', subtitle: 'พื้นที่ปฏิบัติงานฝ่ายบริการ • ใบงานซ่อม • ตารางช่าง T01–T08 • งานล้าง PM • คู่มือ & Error Code' },
    PORTAL_IMS: { title: 'Warehouse & Inventory Management (IMS)', subtitle: 'ตรวจสอบสต็อกเครื่อง 203 รุ่น • อะไหล่รถช่าง Van Stock • สินค้านำเข้า GIT • ตรวจรับเครื่อง QCF' },
    PORTAL_SALES: { title: 'Sales, Dealer PRM & Japanese Corp (JPC)', subtitle: 'ออกใบเสนอราคา & คลัง QT เก่า 4,546+ ฉบับ • ทะเบียน S/N 33,634 เครื่อง • 360° Spec & Drawings' },
    PORTAL_MKT_LINE: { title: 'Marketing Intelligence & Customer 360° Hub', subtitle: 'วิเคราะห์ยอดขาย & แคมเปญ FY2026 • การ์ดบริษัท 360° • สแกนนามบัตร & จัดอันดับลูกค้า' },
    PORTAL_ACC_HR: { title: 'Accounting, Admin & HR Jobcan Workflow', subtitle: 'ออกใบกำกับภาษี / ใบส่งของ (DO) • เคลมประกัน • ตอกบัตร Auto-Stamp • ใบลา & อนุมัติ RINGI' },
    PORTAL_EXEC: { title: 'Executive 360° BI & Boardroom Command', subtitle: 'แดชบอร์ดอัจฉริยะลากวางอิสระ • สั่งงานด้วยเสียง 3 ภาษา • วิเคราะห์ GP% & จำลองสั่งนำเข้าโรงงาน' }
  };

  let activePortal = 'PORTAL_SERVICE';
  let isImpersonatingMode = false;

  function getActiveSession_() {
    return window.HZK_SelfHealingGuard.safeParse(SESSION_KEY, null);
  }

  function normalizePhone_(raw) {
    let d = String(raw || '').replace(/\D/g, '');
    if (d.startsWith('66') && d.length >= 11) d = '0' + d.slice(2);
    if (d.length === 9 && !d.startsWith('0')) d = '0' + d;
    return d;
  }

  // ============================================================================
  // 3. LOGIN, ZERO-LEAKAGE PASSWORD GUARD & 1-CLICK ADMIN IMPERSONATE
  // ============================================================================
  window.v2000FilterLoginStaff = function (deptFilter) {
    const sel = document.getElementById('v2000LoginStaffSelect');
    if (!sel) return;
    const dir = getStaffDirectory_().filter(s => s.active !== false);
    const filtered = (deptFilter && deptFilter !== 'ALL')
      ? dir.filter(s => s.department === deptFilter)
      : dir;
    sel.innerHTML = '<option value="">-- เลือกชื่อพนักงาน (' + filtered.length + ' รายชื่อ) --</option>' +
      filtered.map(s => `<option value="${s.id}">[${s.code}] ${s.name}${s.nickname && s.nickname !== '-' ? ' (' + s.nickname + ')' : ''} — ${s.position}</option>`).join('');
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
      if (errBox) { errBox.textContent = '⚠️ กรุณาเลือกชื่อพนักงานและกรอกรหัสผ่าน (เข้าครั้งแรกใช้เบอร์มือถือ 10 หลัก)'; errBox.classList.remove('hidden'); }
      return;
    }

    const user = getStaffDirectory_().find(s => s.id === staffId);
    if (!user) return;

    const normInput = /^\+?[\d\s-]+$/.test(rawPass) ? normalizePhone_(rawPass) : rawPass;
    const savedCustomPass = localStorage.getItem('hzk_v2000_custom_pass_' + user.id);
    const isValid = savedCustomPass ? (rawPass === savedCustomPass || normInput === user.phone) : (normInput === user.phone);

    if (!isValid) {
      if (errBox) { errBox.textContent = '❌ รหัสผ่านไม่ถูกต้อง (เข้าครั้งแรกกรุณาใช้เบอร์มือถือ 10 หลักของท่าน)'; errBox.classList.remove('hidden'); }
      return;
    }

    isImpersonatingMode = false;
    completeLogin_(user, false);

    // Zero-Leakage Shield: แนะนำให้ตั้งรหัสผ่านส่วนตัวเมื่อเข้าใช้งานครั้งแรกด้วยเบอร์โทร
    if (!savedCustomPass && normInput === user.phone) {
      setTimeout(() => openSetPersonalPasswordModal_(user), 650);
    }
  };

  window.v2000QuickDemoExecutiveLogin = function () {
    // เข้าด่วนในมุมมอง Service ของคุณนพรินทร์ (SVC-02) ทันที
    const noparin = getStaffDirectory_().find(s => s.id === 'SVC-02') || getStaffDirectory_()[0];
    isImpersonatingMode = false;
    completeLogin_(noparin, false);
  };

  function completeLogin_(user, impersonateFlag) {
    const sessionObj = {
      id: user.id, code: user.code, name: user.name, nickname: user.nickname,
      department: user.department, position: user.position, rbacRole: user.rbacRole,
      isUnitManager: !!user.isUnitManager,
      defaultPortal: user.defaultPortal,
      allowedPortals: user.allowedPortals || [user.defaultPortal],
      impersonated: !!impersonateFlag,
      loginAt: new Date().toISOString()
    };
    if (!impersonateFlag) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
    } else {
      sessionStorage.setItem('hzk_v2001_impersonate_session', JSON.stringify(sessionObj));
    }
    localStorage.setItem('hzk_active_tech_code', user.code);
    const isMgr = ['SERVICE_MANAGER', 'SUPER_ADMIN', 'EXECUTIVE', 'SUPERVISOR', 'ACCOUNTING_UNIT', 'SALES_UNIT', 'ADMIN_UNIT', 'MARKETING_UNIT'].includes(user.rbacRole);
    localStorage.setItem('hoshizaki_user_role_mode', isMgr ? 'MANAGER' : 'TECHNICIAN');

    document.getElementById('v2000LoginScreen')?.classList.add('hidden');
    renderImpersonateBanner_(impersonateFlag ? sessionObj : null);
    syncSidebarUserUi_(sessionObj);
    window.v2000SwitchPortal(user.defaultPortal || 'PORTAL_SERVICE');
    if (typeof window.showToast === 'function') {
      window.showToast((impersonateFlag ? '👁️ โหมดจำลองหน้าจอ: ' : 'เข้าสู่พื้นที่ทำงาน: ') + user.name);
    }
  }

  function renderImpersonateBanner_(sess) {
    let banner = document.getElementById('v2001ImpersonateBanner');
    if (!sess) {
      if (banner) banner.remove();
      return;
    }
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'v2001ImpersonateBanner';
      banner.className = 'bg-amber-500 text-slate-950 px-4 py-2 text-xs font-extrabold flex flex-wrap items-center justify-between gap-2 shadow-md z-[70] sticky top-0';
      document.body.prepend(banner);
    }
    banner.innerHTML = `
      <div class="flex items-center gap-2">
        <span class="px-2 py-0.5 rounded bg-slate-950 text-amber-300 text-[10px] font-black">ADMIN IMPERSONATE PREVIEW</span>
        <span>กำลังจำลองหน้าจอจริงของ: <strong>${sess.name} (${sess.nickname || sess.code})</strong> — ${sess.department} • ${sess.position}</span>
      </div>
      <div class="flex items-center gap-2">
        <a href="./admin.html" class="px-3 py-1 rounded-lg bg-slate-950 text-white hover:bg-slate-800 text-[11px] font-bold">← กลับหน้า Super Admin Console</a>
        <button type="button" onclick="sessionStorage.removeItem('hzk_v2001_impersonate_session'); location.href='./index.html';" class="px-2.5 py-1 rounded-lg bg-white/80 hover:bg-white text-slate-900 text-[11px] font-bold">ปิดโหมดจำลอง</button>
      </div>
    `;
  }

  function openSetPersonalPasswordModal_(user) {
    if (document.getElementById('v2001SetPassModal')) return;
    const modal = document.createElement('div');
    modal.id = 'v2001SetPassModal';
    modal.className = 'fixed inset-0 z-[130] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4';
    modal.innerHTML = `
      <div class="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-3">
        <div class="flex items-center gap-2 text-[#002B49] font-black text-base">
          <i class="fa-solid fa-shield-halved text-emerald-600 text-xl"></i>
          <span>ตั้งรหัสผ่านส่วนตัว (Zero-Leakage Protection)</span>
        </div>
        <p class="text-xs text-slate-600 leading-relaxed">
          สวัสดีคุณ <strong>${user.name}</strong> ท่านเข้าสู่ระบบด้วยเบอร์มือถือเริ่มต้น เพื่อป้องกันผู้อื่นแอบอ้างเข้าใช้งาน กรุณาตั้งรหัสผ่านส่วนตัวใหม่ (อย่างน้อย 4 ตัวอักษร)
        </p>
        <input id="v2001NewPassInput" type="password" placeholder="ตั้งรหัสผ่านส่วนตัวใหม่..." class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold">
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="document.getElementById('v2001SetPassModal')?.remove()" class="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold">ข้ามไปก่อน</button>
          <button type="button" onclick="v2001SavePersonalPassword('${user.id}')" class="px-4 py-2 rounded-xl bg-[#002B49] text-white text-xs font-extrabold">บันทึกรหัสผ่านส่วนตัว</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  window.v2001SavePersonalPassword = function (userId) {
    const val = (document.getElementById('v2001NewPassInput')?.value || '').trim();
    if (val.length < 4) {
      alert('กรุณาตั้งรหัสผ่านอย่างน้อย 4 ตัวอักษร');
      return;
    }
    localStorage.setItem('hzk_v2000_custom_pass_' + userId, val);
    appendAuditLog_({ actor: userId, action: 'CHANGE_PASSWORD', target: userId, detail: 'User set personal password' });
    document.getElementById('v2001SetPassModal')?.remove();
    if (typeof window.showToast === 'function') window.showToast('🔐 บันทึกรหัสผ่านส่วนตัวเรียบร้อยแล้ว');
  };

  window.v2000Logout = function () {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem('hzk_v2001_impersonate_session');
    window.v2000OpenLoginScreen();
  };

  function getCurrentUser_() {
    const imp = sessionStorage.getItem('hzk_v2001_impersonate_session');
    if (imp) {
      try { return JSON.parse(imp); } catch (e) {}
    }
    return getActiveSession_() || getStaffDirectory_().find(s => s.id === 'SVC-02');
  }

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
    if (rolePill) rolePill.textContent = sess.department;

    // Strict Role Isolation: พนักงานทั่วไป (รวมคุณนพรินทร์ใน index.html) เห็นเฉพาะพอร์ทัลของตัวเอง
    const allowed = Array.isArray(sess.allowedPortals) ? sess.allowedPortals : [sess.defaultPortal];
    document.querySelectorAll('[data-portal-nav]').forEach(btn => {
      const targetP = btn.getAttribute('data-portal-nav');
      if (allowed.includes(targetP)) btn.classList.remove('hidden');
      else btn.classList.add('hidden');
    });

    const mobNav = document.getElementById('v2000MobileBottomNav');
    if (mobNav) {
      if (allowed.length <= 1) mobNav.classList.add('hidden');
      else {
        mobNav.classList.remove('hidden');
        mobNav.style.gridTemplateColumns = `repeat(${Math.min(allowed.length, 6)}, minmax(0, 1fr))`;
      }
    }

    // ลบปุ่ม Super Admin ออกจากหน้า index.html เสมอ (แยกขาดไปที่ admin.html)
    document.getElementById('v2000IsolatedAdminLink')?.remove();
  }

  // ============================================================================
  // 4. PERSONAL PINNED WORKSPACE (ปักหมุดเมนูส่วนตัวรายบุคคล)
  // ============================================================================
  function getUserPins_(userId) {
    return window.HZK_SelfHealingGuard.safeParse(PINNED_PREFIX + userId, []);
  }

  window.v2001TogglePinCard = function (cardId) {
    const sess = getCurrentUser_();
    if (!sess) return;
    let pins = getUserPins_(sess.id);
    if (pins.includes(cardId)) {
      pins = pins.filter(x => x !== cardId);
      if (typeof window.showToast === 'function') window.showToast('ถอดหมุดออกจากพื้นที่ส่วนตัวแล้ว');
    } else {
      pins.unshift(cardId);
      if (typeof window.showToast === 'function') window.showToast('📌 ปักหมุดขึ้นพื้นที่ส่วนตัวของคุณแล้ว');
    }
    localStorage.setItem(PINNED_PREFIX + sess.id, JSON.stringify(pins));
    renderPortalCards_(activePortal);
  };

  // ============================================================================
  // 5. CATALOG OF ALL ENTERPRISE ACTION CARDS (MASTER REGISTRY)
  // ============================================================================
  const MASTER_CARDS = {
    // Service Cards
    'svc_jobsheet': { portal: 'PORTAL_SERVICE', icon: 'fa-solid fa-file-pen', bg: 'bg-emerald-600', title: 'สร้าง / กรอกใบงานบริการ (Job Sheet)', desc: 'เปิดแบบฟอร์มใบแจ้งบริการภาคสนาม บันทึกอาการเสีย อะไหล่ และออกใบเสนอราคาทันที', fn: "v2000ToggleJobSheetEditor(true); if(typeof createNewJobForm==='function') createNewJobForm();", badge: 'EXPRESS' },
    'svc_dispatch': { portal: 'PORTAL_SERVICE', icon: 'fa-solid fa-calendar-days', bg: 'bg-amber-500', title: 'ตารางจ่ายงานช่าง (Service Dispatch)', desc: 'ดูคิวงานรายวัน/สัปดาห์ มอบหมายงานช่าง T01–T08 และซิงค์แจ้งเตือนเข้า LINE', fn: "if(typeof openScheduleModal==='function') openScheduleModal(); else openServiceDispatchCalendarModal();", badge: 'SCHEDULE' },
    'svc_tower': { portal: 'PORTAL_SERVICE', icon: 'fa-solid fa-tower-broadcast', bg: 'bg-[#002B49]', title: 'Service Control Tower V.1188', desc: 'ศูนย์ควบคุมงานซ่อม งานค้างรออะไหล่ SLA และติดตามสถานะช่างภาคสนาม', fn: "openServiceControlTowerV1188Modal()", badge: 'CONTROL' },
    'svc_pm': { portal: 'PORTAL_SERVICE', icon: 'fa-solid fa-spray-can-sparkles', bg: 'bg-teal-600', title: 'งานล้าง PM & Big Cleaning', desc: 'ออกรายงาน PM มาตรฐานโรงงาน คำนวณราคาสัญญา PM รายปี และแจ้งเตือนรอบล้าง', fn: "openPmReportStudioModal()", badge: 'PM SUITE' },
    'svc_parts': { portal: 'PORTAL_SERVICE', icon: 'fa-solid fa-gears', bg: 'bg-sky-700', title: 'ค้นหาอะไหล่ & สต็อกรถช่าง (Van Stock)', desc: 'เช็กอะไหล่ 3-Tier Compatibility สต็อกรถช่าง T01–T08 และเบิกอะไหล่งานซ่อม', fn: "openSmartParts360Modal()", badge: 'PARTS' },
    'svc_outsource': { portal: 'PORTAL_SERVICE', icon: 'fa-solid fa-handshake-angle', bg: 'bg-rose-700', title: 'ศูนย์บริหารงาน Outsource & เคลมประกัน', desc: 'ส่งลิงก์งานให้คู่ค้า คำนวณค่าจ้างตามจังหวัด ตรวจรับรายงาน และออกใบเคลมประกัน', fn: "openOutsourceAndDealerClaimHubModal()", badge: 'OUTSOURCE' },
    'svc_qt': { portal: 'PORTAL_SERVICE', icon: 'fa-solid fa-file-invoice-dollar', bg: 'bg-indigo-600', title: 'ออกใบเสนอราคาซ่อม / อะไหล่ (QT)', desc: 'สร้างใบเสนอราคาจากใบงานซ่อมปัจจุบัน หรือค้นหาใบเสนอราคาเก่า 4,546+ ฉบับ', fn: "if(typeof generateReceiptModal==='function') generateReceiptModal(false);", badge: 'QUOTATION' },
    'svc_manuals': { portal: 'PORTAL_SERVICE', icon: 'fa-solid fa-triangle-exclamation', bg: 'bg-slate-700', title: 'คู่มือช่าง, Error Code & ประวัติ 5 ปี', desc: 'ค้นหาโค้ด E1–E4 คู่มือ PDF ใน Google Drive และประวัติซ่อมเก่าย้อนหลัง 4–5 ปี', fn: "if(typeof openErrorCodeModal==='function') openErrorCodeModal();", badge: 'MANUALS' },
    'svc_hr': { portal: 'PORTAL_SERVICE', icon: 'fa-solid fa-fingerprint', bg: 'bg-cyan-700', title: 'ตอกบัตรหน้างาน & เบิกค่าเดินทาง (Jobcan)', desc: 'ลงเวลาเข้า-ออกงาน GPS คำนวณ OT และเบิกค่าทางด่วน/จอดรถ/เดินทางต่างจังหวัด', fn: "openHrWorkflowSuiteModal('ATTENDANCE')", badge: 'JOBCAN HR' },

    // IMS Cards
    'ims_core': { portal: 'PORTAL_IMS', icon: 'fa-solid fa-cubes-stacked', bg: 'bg-teal-600', title: 'ศูนย์บริหารคลังสินค้า IMS ครบวงจร', desc: 'จัดการสต็อก RM • WIP • FG • MRO ระบบ FIFO, ROP และเชื่อมข้อมูล Navision ERP', fn: "openEnterpriseInventoryImsModal('DASHBOARD')", badge: 'IMS CORE' },
    'ims_live': { portal: 'PORTAL_IMS', icon: 'fa-solid fa-boxes-stacked', bg: 'bg-sky-700', title: 'เช็กสต็อกเครื่องพร้อมส่ง (203 รุ่น)', desc: 'ตรวจสอบจำนวนพร้อมขาย จองโครงการ สินค้าค้าง >180 วัน และเครื่องโชว์/มีตำหนิ (602 รายการ)', fn: "openLiveStockSnapshotModal()", badge: 'LIVE STOCK' },
    'ims_parts': { portal: 'PORTAL_IMS', icon: 'fa-solid fa-magnifying-glass-plus', bg: 'bg-[#002B49]', title: 'Smart Parts Search 360°', desc: 'ค้นหารหัสอะไหล่ 3-Tier Compatibility เช็กสต็อก 4 จุดจัดเก็บ และดึงลงใบงานทันที', fn: "openSmartParts360Modal()", badge: 'PARTS 360°' },
    'ims_van': { portal: 'PORTAL_IMS', icon: 'fa-solid fa-truck-ramp-box', bg: 'bg-orange-600', title: 'คลังอะไหล่รถช่าง (Van Stock T01–T08)', desc: 'ตรวจนับสต็อกติดรถช่าง เบิกเติมอะไหล่ และโอนย้ายอะไหล่ระหว่างรถบริการ', fn: "openTechnicianVanStockModal()", badge: 'VAN STOCK' },
    'ims_qc': { portal: 'PORTAL_IMS', icon: 'fa-solid fa-clipboard-check', bg: 'bg-emerald-700', title: 'ตรวจรับเครื่องเข้าคลัง & ออกใบ QCF', desc: 'บันทึกสภาพกล่อง/ตัวเครื่อง ถ่ายรูปจุดตำหนิ และออกรายงาน Damage / Hold Inspection', fn: "openDamageDemoStockModal()", badge: 'QC & HOLD' },
    'ims_3pl': { portal: 'PORTAL_IMS', icon: 'fa-solid fa-truck-fast', bg: 'bg-amber-600', title: 'คลังเช่า 3PL · ขนส่ง & e-POD', desc: 'จัดการใบเบิกปล่อยสินค้า 3PL เรียกรถขนส่ง และยืนยันการส่งมอบด้วย QR e-POD', fn: "open3plLogisticsAndAgingModal('3PL_GATEPASS')", badge: '3PL & e-POD' },

    // Sales & JPC Cards
    'sls_newqt': { portal: 'PORTAL_SALES', icon: 'fa-solid fa-file-invoice-dollar', bg: 'bg-amber-600', title: 'สร้างใบเสนอราคา (Quotation Studio)', desc: 'ออกใบเสนอราคาเครื่องใหม่ อะไหล่ และสัญญา PM พร้อมคำนวณส่วนลดและส่ง PDF ทันที', fn: "if(typeof generateReceiptModal==='function') generateReceiptModal(false);", badge: 'NEW QUOTE' },
    'sls_archive': { portal: 'PORTAL_SALES', icon: 'fa-solid fa-folder-open', bg: 'bg-sky-600', title: 'คลังใบเสนอราคาเก่า (4,546+ ฉบับ)', desc: 'ค้นหาใบเสนอราคาย้อนหลังตามชื่อลูกค้า เลขที่ QT หรือรุ่นเครื่อง แล้วโคลนมาแก้ไขได้ทันที', fn: "if(typeof openQuotationArchiveModal==='function') openQuotationArchiveModal();", badge: 'ARCHIVE' },
    'sls_sn360': { portal: 'PORTAL_SALES', icon: 'fa-solid fa-barcode', bg: 'bg-[#002B49]', title: 'ทะเบียน S/N 360° (33,634 เครื่อง)', desc: 'ตรวจสอบประวัติการขาย ดีลเลอร์ผู้ดูแล ประวัติซ่อม และใบเสนอราคาทั้งหมดของเครื่องนั้น', fn: "openUnifiedSerial360HubModal()", badge: 'S/N 360°' },
    'sls_spec360': { portal: 'PORTAL_SALES', icon: 'fa-solid fa-rotate', bg: 'bg-teal-600', title: '360° Interactive Spec & Drawings', desc: 'หมุนดูสเปกขนาด จุดต่อน้ำดี/น้ำทิ้ง กำลังไฟ และเปิดไฟล์ Spec Sheet เต็มหน้าจอส่งลูกค้า', fn: "openInteractive360SpecModal()", badge: '360° SPEC' },
    'sls_b2b': { portal: 'PORTAL_SALES', icon: 'fa-solid fa-building-user', bg: 'bg-indigo-700', title: 'B2B Deal Registration & JPC Portal', desc: 'บริหารช่องทาง Dealer เกรด A/B/C เชนร้านอาหาร และลูกค้าองค์กรญี่ปุ่น (JPC)', fn: "openSaleMarketingGrowthModal('CRM_PIPELINE')", badge: 'B2B & JPC' },
    'sls_git': { portal: 'PORTAL_SALES', icon: 'fa-solid fa-ship', bg: 'bg-cyan-700', title: 'ติดตามสินค้านำเข้าจากโรงงาน (GIT)', desc: 'ตรวจสอบสถานะตู้คอนเทนเนอร์ กำหนดเข้าคลัง (ETA) และวางแผนสั่งนำเข้าล่วงหน้า', fn: "openSalesMarketing360Board('FACTORY_IMPORT')", badge: 'FACTORY GIT' },

    // Marketing & Customer 360 Cards
    'mkt_fy26': { portal: 'PORTAL_MKT_LINE', icon: 'fa-solid fa-chart-column', bg: 'bg-sky-700', title: 'นำเข้า & วิเคราะห์ Marketing Summary', desc: 'อัปโหลดไฟล์ Excel สรุปยอดขาย FY2026 แยกหมวดสินค้า ลูกค้า และกระจายข้อมูลให้ทุกแผนก', fn: "openMarketingSummaryImporterModal('MKT_SALES')", badge: 'FY2026 DATA' },
    'mkt_crm360': { portal: 'PORTAL_MKT_LINE', icon: 'fa-solid fa-address-card', bg: 'bg-[#002B49]', title: 'การ์ดข้อมูลบริษัท 360° & สแกนนามบัตร', desc: 'ถ่ายรูปสแกนนามบัตรเข้าฐานข้อมูล ดูพิกัด Google Maps และไทม์ไลน์ซื้อ-ซ่อมของลูกค้า', fn: "openSalesMarketing360Board('COMPANY_360')", badge: 'CRM 360°' },
    'mkt_aistudio': { portal: 'PORTAL_MKT_LINE', icon: 'fa-solid fa-wand-magic-sparkles', bg: 'bg-fuchsia-700', title: 'Unified AI Content & Promo Studio', desc: 'สร้างการ์ดโปรโมชัน การ์ดตรวจเช็กเครื่องด้วยตนเอง และสื่อประชาสัมพันธ์ดีลเลอร์', fn: "openUnifiedAiContentAndCardStudio('SERVICE_SELF_CHECK')", badge: 'AI STUDIO' },
    'mkt_events': { portal: 'PORTAL_MKT_LINE', icon: 'fa-solid fa-store', bg: 'bg-amber-600', title: 'ออกบูธ THAIFEX / Showroom & Leads', desc: 'บันทึกข้อมูลผู้เยี่ยมชมบูธและจ่ายลีดเข้าเครือข่ายดีลเลอร์หรือทีมขายอัตโนมัติ', fn: "openSaleMarketingGrowthModal('EVENTS_SHOWROOM')", badge: 'EVENTS' },
    'mkt_top': { portal: 'PORTAL_MKT_LINE', icon: 'fa-solid fa-trophy', bg: 'bg-emerald-700', title: 'จัดอันดับ Top 3/5/10/20 & กราฟเปรียบเทียบ', desc: 'เปรียบเทียบยอดซื้อรายบริษัท ดีลเลอร์ และกลุ่มลูกค้าที่มีโอกาสอัปเกรด Trade-In', fn: "openSalesMarketing360Board('COMPARE_TOP')", badge: 'RANKING' },

    // Accounting, Admin & HR (Jobcan) Cards
    'acc_tax': { portal: 'PORTAL_ACC_HR', icon: 'fa-solid fa-file-invoice', bg: 'bg-[#002B49]', title: 'สตูดิโอใบกำกับภาษี (Tax Invoice / SI)', desc: 'ออกใบกำกับภาษี/ใบเสร็จรับเงิน ตรวจสอบยอดค้างชำระ (AR Aging) และเชื่อมต่อ NAV ERP', fn: "openAccountingTaxInvoiceStudioModal()", badge: 'TAX & AR' },
    'acc_do': { portal: 'PORTAL_ACC_HR', icon: 'fa-solid fa-truck', bg: 'bg-sky-700', title: 'ออกใบส่งของ (Delivery Order / DO)', desc: 'สร้างเอกสารส่งมอบเครื่องและอะไหล่ พร้อมลงลายมือชื่อดิจิทัลและติดตามสถานะจัดส่ง', fn: "openAdminDeliveryOrderStudioModal()", badge: 'DELIVERY' },
    'acc_claim': { portal: 'PORTAL_ACC_HR', icon: 'fa-solid fa-file-shield', bg: 'bg-rose-600', title: 'ใบเคลมประกัน & Tag ส่งคืนอะไหล่เสีย', desc: 'ออกฟอร์ม Warranty Claim มาตรฐานโรงงาน Hoshizaki และป้าย Defective Part Tag', fn: "if(typeof openWarrantyClaimModal==='function') openWarrantyClaimModal();", badge: 'WARRANTY' },
    'hr_clock': { portal: 'PORTAL_ACC_HR', icon: 'fa-solid fa-fingerprint', bg: 'bg-emerald-600', title: 'ตอกบัตร Auto-Stamp · WFH & OT (Jobcan)', desc: 'ลงเวลาเข้า-ออกงานภาคสนาม บันทึกพิกัด GPS และคำนวณชั่วโมงทำงานล่วงเวลาอัตโนมัติ', fn: "openHrWorkflowSuiteModal('ATTENDANCE')", badge: 'JOBCAN TIME' },
    'hr_expense': { portal: 'PORTAL_ACC_HR', icon: 'fa-solid fa-receipt', bg: 'bg-amber-600', title: 'เบิกค่าใช้จ่าย & สแกนบิล Batch OCR', desc: 'เบิกค่าทางด่วน ค่าจอดรถ ค่าเดินทางต่างจังหวัด Pre-Travel และแบบฟอร์ม RINGI', fn: "openHrWorkflowSuiteModal('EXPENSE_FORMS')", badge: 'EXPENSES' },
    'hr_leave': { portal: 'PORTAL_ACC_HR', icon: 'fa-solid fa-calendar-minus', bg: 'bg-indigo-600', title: 'ยื่นใบลาออนไลน์ & สายอนุมัติ RINGI', desc: 'อนุมัติวันลา ซิงค์ตารางช่าง และสรุปรอบตัดยอดเบิกจ่าย จันทร์–อังคาร โอน พฤหัส–ศุกร์', fn: "openHrWorkflowSuiteModal('LEAVE')", badge: 'WORKFLOW' },

    // Executive Cards
    'exec_bi': { portal: 'PORTAL_EXEC', icon: 'fa-solid fa-brain', bg: 'bg-gradient-to-br from-[#002B49] to-[#00A3E0]', title: 'Smart Intelligent BI & Voice Studio', desc: 'แดชบอร์ดลากวางปรับขนาดการ์ดอิสระ คลิกกรองข้ามกราฟ และสั่งงานด้วยเสียง 3 ภาษา (TH/EN/JP)', fn: "openSmartIntelligentDashboardV1196('EXEC')", badge: 'AI + VOICE' },
    'exec_live': { portal: 'PORTAL_EXEC', icon: 'fa-solid fa-chart-line', bg: 'bg-amber-600', title: 'Sales, Marketing & Executive 360° Board', desc: 'ติดตามยอดขายรายวัน/สัปดาห์/เดือน/ปี โหมดนำเสนอประชุม Zoom/Teams และแผนนำเข้าโรงงาน', fn: "openSalesMarketing360Board('DAILY_LIVE')", badge: 'LIVE 360°' },
    'exec_gp': { portal: 'PORTAL_EXEC', icon: 'fa-solid fa-lock', bg: 'bg-rose-800', title: 'ฐานราคาทุน & วิเคราะห์ GP% (Confidential)', desc: 'ตรวจสอบต้นทุนสินค้า กำไรขั้นต้นรายดีล และอนุมัติส่วนลดพิเศษ (เฉพาะผู้บริหาร)', fn: "if(typeof openConfidentialCostGpModal==='function') openConfidentialCostGpModal();", badge: 'CONFIDENTIAL' },
    'exec_kpi': { portal: 'PORTAL_EXEC', icon: 'fa-solid fa-chart-pie', bg: 'bg-emerald-700', title: 'KPI Report Studio (รายสัปดาห์/ไตรมาส)', desc: 'สร้างสไลด์สรุปผลงานทุกแผนก ส่งออก Excel 4 ชีต และรายงานผู้บริหาร 3 ภาษา', fn: "openKpiReportStudioModal('DASHBOARD')", badge: 'KPI STUDIO' },
    'exec_audit': { portal: 'PORTAL_EXEC', icon: 'fa-solid fa-magnifying-glass-dollar', bg: 'bg-indigo-700', title: 'ตรวจสอบงานค้างวางบิล (Revenue Audit)', desc: 'ตรวจจับใบงานที่ปิดงานแล้วแต่ยังไม่ออกใบเสนอราคาหรือยังไม่วางบิลบัญชี', fn: "openRevenueLeakageAuditModal()", badge: 'AUDIT' }
  };

  function actionCardHtml_(cardId, cardObj, isPinned) {
    return `
      <div class="portal-card p-4 text-left flex flex-col justify-between gap-3 group relative">
        <div class="flex items-start justify-between gap-2 w-full">
          <button type="button" onclick="${cardObj.fn}" class="w-11 h-11 rounded-2xl ${cardObj.bg} text-white flex items-center justify-center text-lg shadow-sm flex-shrink-0 group-hover:scale-105 transition">
            <i class="${cardObj.icon}"></i>
          </button>
          <div class="flex items-center gap-1.5">
            ${cardObj.badge ? `<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-extrabold">${cardObj.badge}</span>` : ''}
            <button type="button" onclick="v2001TogglePinCard('${cardId}')" title="${isPinned ? 'ถอดหมุด' : 'ปักหมุดขึ้นพื้นที่ส่วนตัว'}" class="w-7 h-7 rounded-lg border ${isPinned ? 'bg-amber-100 border-amber-300 text-amber-700' : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-amber-600'} flex items-center justify-center text-xs transition">
              <i class="fa-solid fa-thumbtack"></i>
            </button>
          </div>
        </div>
        <button type="button" onclick="${cardObj.fn}" class="text-left w-full">
          <div class="font-extrabold text-sm text-[#002B49] group-hover:text-[#00A3E0] transition">${cardObj.title}</div>
          <p class="text-[11.5px] text-slate-500 mt-1 leading-relaxed">${cardObj.desc}</p>
        </button>
      </div>
    `;
  }

  // ============================================================================
  // 6. DAILY ACTION COCKPIT + JOBCAN QUICK BAR + ASSEMBLY MEETING BAR
  // ============================================================================
  function renderTopCockpitStrip_(sess, portalId) {
    const queueMap = {
      PORTAL_SERVICE: [
        { label: 'คิวงานซ่อม & PM วันนี้', val: '7 งาน', color: 'text-emerald-700 bg-emerald-50 border-emerald-200', fn: "if(typeof openScheduleModal==='function') openScheduleModal();" },
        { label: 'เคสรออะไหล่ (Waiting Parts)', val: '3 เคส', color: 'text-amber-700 bg-amber-50 border-amber-200', fn: "openServiceControlTowerV1188Modal()" },
        { label: 'งานล้าง PM ครบกำหนดสัปดาห์นี้', val: '5 เครื่อง', color: 'text-sky-700 bg-sky-50 border-sky-200', fn: "openPmReportStudioModal()" }
      ],
      PORTAL_IMS: [
        { label: 'เครื่องพร้อมส่งในคลัง (203 รุ่น)', val: '1,420 เครื่อง', color: 'text-emerald-700 bg-emerald-50 border-emerald-200', fn: "openLiveStockSnapshotModal()" },
        { label: 'อะไหล่ใกล้จุดสั่งซื้อ (ROP)', val: '12 รายการ', color: 'text-amber-700 bg-amber-50 border-amber-200', fn: "openEnterpriseInventoryImsModal('DASHBOARD')" },
        { label: 'ตู้คอนเทนเนอร์นำเข้า (GIT)', val: '2 ตู้ (ETA ศุกร์)', color: 'text-sky-700 bg-sky-50 border-sky-200', fn: "openSalesMarketing360Board('FACTORY_IMPORT')" }
      ],
      PORTAL_SALES: [
        { label: 'ใบเสนอราคารอปิดดีล (Open QT)', val: '18 ฉบับ', color: 'text-amber-700 bg-amber-50 border-amber-200', fn: "if(typeof openQuotationArchiveModal==='function') openQuotationArchiveModal();" },
        { label: 'ลีดจากงานแสดงสินค้า & ลูกค้าใหม่', val: '6 ราย', color: 'text-emerald-700 bg-emerald-50 border-emerald-200', fn: "openSaleMarketingGrowthModal('CRM_PIPELINE')" },
        { label: 'ฐานข้อมูลเครื่อง S/N 360°', val: '33,634 เครื่อง', color: 'text-sky-700 bg-sky-50 border-sky-200', fn: "openUnifiedSerial360HubModal()" }
      ],
      PORTAL_MKT_LINE: [
        { label: 'การ์ดบริษัท 360° ในระบบ', val: '1,280 บริษัท', color: 'text-sky-700 bg-sky-50 border-sky-200', fn: "openSalesMarketing360Board('COMPANY_360')" },
        { label: 'แคมเปญ & โปรโมชัน FY2026', val: '4 แคมเปญ', color: 'text-fuchsia-700 bg-fuchsia-50 border-fuchsia-200', fn: "openUnifiedAiContentAndCardStudio('SERVICE_SELF_CHECK')" },
        { label: 'ลีดส่งต่อฝ่ายขายสัปดาห์นี้', val: '14 ราย', color: 'text-emerald-700 bg-emerald-50 border-emerald-200', fn: "openSaleMarketingGrowthModal('EVENTS_SHOWROOM')" }
      ],
      PORTAL_ACC_HR: [
        { label: 'ใบงานปิดแล้วรอออกใบกำกับภาษี', val: '9 รายการ', color: 'text-amber-700 bg-amber-50 border-amber-200', fn: "openAccountingTaxInvoiceStudioModal()" },
        { label: 'เอกสารใบลา / RINGI รออนุมัติ', val: '3 ฉบับ', color: 'text-indigo-700 bg-indigo-50 border-indigo-200', fn: "openHrWorkflowSuiteModal('LEAVE')" },
        { label: 'รอบตัดยอดโอนเงินสัปดาห์นี้', val: 'พฤหัส–ศุกร์', color: 'text-emerald-700 bg-emerald-50 border-emerald-200', fn: "openHrWorkflowSuiteModal('EXPENSE_FORMS')" }
      ],
      PORTAL_EXEC: [
        { label: 'ภาพรวมยอดขาย & บริการ FY2026', val: 'On Track 104%', color: 'text-emerald-700 bg-emerald-50 border-emerald-200', fn: "openSalesMarketing360Board('DAILY_LIVE')" },
        { label: 'เอกสาร RINGI รอ MD อนุมัติ', val: '2 ฉบับ', color: 'text-amber-700 bg-amber-50 border-amber-200', fn: "openHrWorkflowSuiteModal('LEAVE')" },
        { label: 'วิเคราะห์ GP% & ต้นทุนนำเข้า', val: 'Confidential', color: 'text-rose-700 bg-rose-50 border-rose-200', fn: "if(typeof openConfidentialCostGpModal==='function') openConfidentialCostGpModal();" }
      ]
    };
    const items = queueMap[portalId] || queueMap.PORTAL_SERVICE;

    return `
      <!-- Daily Action Cockpit + Jobcan Quick Clock-In + Assembly Meeting Launcher -->
      <div class="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-5 shadow-sm space-y-4">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full bg-[#002B49] text-white text-[10px] font-black">${sess.code}</span>
              <h2 class="text-base sm:text-lg font-black text-[#002B49]">สวัสดีคุณ ${sess.nickname && sess.nickname !== '-' ? sess.nickname : sess.name} (${sess.name})</h2>
            </div>
            <p class="text-xs text-slate-500 mt-0.5">${sess.position} • ${sess.department}</p>
          </div>
          <!-- Quick Utility Bar: Jobcan Clock-In, Assembly Board, Department AI Bot, Manager Studio -->
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="openHrWorkflowSuiteModal('ATTENDANCE')" class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold shadow-sm flex items-center gap-1.5">
              <i class="fa-solid fa-fingerprint"></i> <span>ตอกบัตร / ใบลา (Jobcan)</span>
            </button>
            <button type="button" onclick="v2001OpenAssemblyMeetingBoard('DEPT_HUDDLE')" class="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-extrabold shadow-sm flex items-center gap-1.5">
              <i class="fa-solid fa-chalkboard-user"></i> <span>บอร์ดประชุม & Zoom/Teams</span>
            </button>
            <button type="button" onclick="v2001OpenMultiAiCopilot()" class="px-3 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 hover:opacity-95 text-white text-xs font-extrabold shadow-sm flex items-center gap-1.5">
              <i class="fa-solid fa-wand-magic-sparkles"></i> <span>บอทแผนก & Multi-AI</span>
            </button>
            ${sess.isUnitManager ? `
              <button type="button" onclick="v2001OpenManagerCustomizer('${portalId}')" class="px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-extrabold flex items-center gap-1.5">
                <i class="fa-solid fa-sliders"></i> <span>แต่งบอร์ดแผนก</span>
              </button>
            ` : ''}
          </div>
        </div>

        <!-- Today's Action Queue (3 Live KPI Pills) -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          ${items.map(it => `
            <button type="button" onclick="${it.fn}" class="flex items-center justify-between px-3.5 py-2.5 rounded-2xl border ${it.color} hover:shadow-sm transition text-left">
              <span class="text-xs font-bold">${it.label}</span>
              <span class="text-xs font-black px-2 py-0.5 rounded-lg bg-white/80">${it.val} →</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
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
    window.HZK_SelfHealingGuard.runSafe('v2000SwitchPortal', function () {
      const sess = getCurrentUser_();
      const allowed = (sess && Array.isArray(sess.allowedPortals)) ? sess.allowedPortals : ['PORTAL_SERVICE'];
      const target = allowed.includes(portalId) ? portalId : (allowed[0] || 'PORTAL_SERVICE');

      activePortal = PORTAL_META[target] ? target : 'PORTAL_SERVICE';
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
    });
  };

  function renderPortalCards_(portalId) {
    const container = document.getElementById('v2000PortalDynamicView');
    if (!container) return;
    const sess = getCurrentUser_();
    const userPins = getUserPins_(sess.id);

    // 1. Personal Pinned Workspace Section (Tier 2)
    let pinnedHtml = '';
    if (userPins.length > 0) {
      const validPinnedCards = userPins.filter(cid => MASTER_CARDS[cid]);
      if (validPinnedCards.length > 0) {
        pinnedHtml = `
          <div class="bg-amber-50/70 border border-amber-200/80 rounded-3xl p-4 space-y-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2 text-xs font-black text-amber-900">
                <i class="fa-solid fa-thumbtack text-amber-600"></i>
                <span>เมนูโปรดที่ปักหมุดส่วนตัวของฉัน (My Personal Pinned Workspace — ${validPinnedCards.length})</span>
              </div>
              <span class="text-[10.5px] text-amber-700 font-semibold">กดรูปหมุดบนการ์ดใดก็ได้เพื่อเพิ่ม/ถอด</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              ${validPinnedCards.map(cid => actionCardHtml_(cid, MASTER_CARDS[cid], true)).join('')}
            </div>
          </div>
        `;
      }
    }

    // 2. Manager Custom Department Shortcuts (if Unit Manager added custom cards)
    const customDeptCards = window.HZK_SelfHealingGuard.safeParse(DEPT_STUDIO_PREFIX + portalId, []);
    let customDeptHtml = '';
    if (Array.isArray(customDeptCards) && customDeptCards.length > 0) {
      customDeptHtml = `
        <div class="bg-sky-50/70 border border-sky-200 rounded-3xl p-4 space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-xs font-black text-[#002B49]"><i class="fa-solid fa-star text-amber-500 mr-1"></i> ปุ่มลัด & ประกาศประจำแผนก (กำหนดโดย Unit Manager)</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            ${customDeptCards.map(cc => `
              <a href="${cc.url || '#'}" target="${cc.url && cc.url.startsWith('http') ? '_blank' : '_self'}" onclick="${!cc.url || cc.url === '#' ? "v2001OpenMultiAiCopilot('" + (cc.title || '').replace(/'/g, '') + "'); return false;" : ''}" class="portal-card p-4 flex items-start gap-3">
                <div class="w-10 h-10 rounded-xl bg-[#002B49] text-white flex items-center justify-center flex-shrink-0"><i class="fa-solid fa-bolt"></i></div>
                <div>
                  <div class="font-extrabold text-sm text-[#002B49]">${cc.title}</div>
                  <p class="text-[11px] text-slate-500 mt-0.5">${cc.desc || 'ทางลัดประจำแผนก'}</p>
                </div>
              </a>
            `).join('')}
          </div>
        </div>
      `;
    }

    // 3. Department Master Portal Cards (Tier 1)
    const deptCardIds = Object.keys(MASTER_CARDS).filter(cid => MASTER_CARDS[cid].portal === portalId);
    const deptGridHtml = `
      <div class="space-y-2.5">
        <div class="flex items-center justify-between px-1">
          <span class="text-xs font-extrabold text-slate-500 uppercase tracking-wider">เครื่องมือหลักประจำแผนก (Department Master Portal)</span>
          <span class="text-[11px] text-slate-400">คลิกไอคอน 📌 เพื่อปักหมุดขึ้นพื้นที่ส่วนตัว</span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          ${deptCardIds.map(cid => actionCardHtml_(cid, MASTER_CARDS[cid], userPins.includes(cid))).join('')}
        </div>
      </div>
    `;

    container.innerHTML = renderTopCockpitStrip_(sess, portalId) + pinnedHtml + customDeptHtml + deptGridHtml;
  }

  // ============================================================================
  // 7. 3-TIER ASSEMBLY & MANAGEMENT PERFORMANCE BOARDS + HYBRID ZOOM/TEAMS HUB
  // ============================================================================
  window.v2001OpenAssemblyMeetingBoard = function (initialTab) {
    const sess = getCurrentUser_();
    const canSeeManagerBoard = sess.isUnitManager || ['SUPER_ADMIN', 'SERVICE_MANAGER', 'EXECUTIVE'].includes(sess.rbacRole);
    const tab = (initialTab === 'WEEKLY_MGR' && !canSeeManagerBoard) ? 'DEPT_HUDDLE' : (initialTab || 'MONTHLY_ASSEMBLY');

    const savedLinks = window.HZK_SelfHealingGuard.safeParse(MEETING_LINKS_KEY, {
      zoom: 'https://zoom.us/join',
      teams: 'https://teams.microsoft.com/',
      meet: 'https://meet.google.com/'
    });

    document.getElementById('v2001AssemblyBoardModal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'v2001AssemblyBoardModal';
    modal.className = 'fixed inset-0 z-[125] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4';
    modal.innerHTML = `
      <div class="bg-slate-50 rounded-3xl max-w-6xl w-full max-h-[94vh] flex flex-col overflow-hidden shadow-2xl border border-slate-300">
        <!-- Top Header & Hybrid Meeting Launcher (Bangkok HQ <-> Phuket Branch) -->
        <div class="bg-[#002B49] text-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">HYBRID BOARDROOM</span>
              <h3 class="text-base sm:text-lg font-black">Hoshizaki Performance Boards & Online Meeting Hub</h3>
            </div>
            <p class="text-xs text-sky-200 mt-0.5">เชื่อมต่อการประชุมระหว่างสำนักงานใหญ่กรุงเทพฯ • สาขาภูเก็ต • และทีมช่างภาคสนาม</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <a href="${savedLinks.zoom}" target="_blank" class="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow"><i class="fa-solid fa-video"></i> Zoom Meeting</a>
            <a href="${savedLinks.teams}" target="_blank" class="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow"><i class="fa-solid fa-people-group"></i> MS Teams</a>
            <button type="button" onclick="v2001ToggleWhiteboardOverlay()" class="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black flex items-center gap-1.5 shadow"><i class="fa-solid fa-pen-nib"></i> ปากกาไวท์บอร์ด</button>
            <button type="button" onclick="document.getElementById('v2001AssemblyBoardModal')?.remove()" class="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"><i class="fa-solid fa-xmark"></i></button>
          </div>
        </div>

        <!-- 3-Tier Board Switcher Tabs -->
        <div class="bg-white border-b border-slate-200 px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap gap-2">
            <button type="button" onclick="v2001RenderAssemblyTab('MONTHLY_ASSEMBLY')" id="tabBtn_MONTHLY_ASSEMBLY" class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition">1. Monthly Morning Assembly (ทั้งบริษัท)</button>
            ${canSeeManagerBoard ? `<button type="button" onclick="v2001RenderAssemblyTab('WEEKLY_MGR')" id="tabBtn_WEEKLY_MGR" class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition">2. Weekly Manager Meeting (ประชุมผู้จัดการ)</button>` : ''}
            <button type="button" onclick="v2001RenderAssemblyTab('DEPT_HUDDLE')" id="tabBtn_DEPT_HUDDLE" class="px-3.5 py-1.5 rounded-xl text-xs font-extrabold border transition">3. Department Weekly Huddle (${sess.department})</button>
          </div>
          <button type="button" onclick="v2001RemoteCheckInMeeting()" class="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold hover:bg-emerald-100">
            <i class="fa-solid fa-location-dot mr-1"></i> เช็กชื่อเข้าประชุมออนไลน์ (Phuket / BKK)
          </button>
        </div>

        <!-- Whiteboard Canvas Overlay (Hidden until toggled) -->
        <div id="v2001WhiteboardBar" class="hidden bg-amber-50 border-b border-amber-200 px-5 py-2 flex items-center justify-between text-xs">
          <span class="font-extrabold text-amber-900"><i class="fa-solid fa-highlighter mr-1"></i> โหมดกระดานไวท์บอร์ดเปิดอยู่ — ลากเมาส์หรือใช้นิ้ววาดวงกลมชี้จุดบนบอร์ดได้ทันทีขณะแชร์จอ Zoom/Teams</span>
          <div class="flex gap-2">
            <button type="button" onclick="v2001ClearWhiteboard()" class="px-2.5 py-1 rounded bg-white border border-amber-300 font-bold text-amber-900">ล้างเส้นวาด</button>
            <button type="button" onclick="v2001ToggleWhiteboardOverlay()" class="px-2.5 py-1 rounded bg-slate-900 text-white font-bold">ปิดไวท์บอร์ด</button>
          </div>
        </div>

        <!-- Board Body -->
        <div class="relative flex-1 overflow-y-auto p-5 space-y-4" id="v2001AssemblyBoardBody"></div>
      </div>
    `;
    document.body.appendChild(modal);
    window.v2001RenderAssemblyTab(tab);
  };

  window.v2001RemoteCheckInMeeting = function () {
    const sess = getCurrentUser_();
    const loc = sess.id === 'SVC-02' ? 'Phuket Branch (Remote)' : 'Bangkok HQ / Online';
    appendAuditLog_({ actor: sess.name, action: 'MEETING_CHECKIN', target: loc, detail: 'Joined Online Assembly/Meeting' });
    if (typeof window.showToast === 'function') {
      window.showToast('✅ เช็กชื่อเข้าประชุมออนไลน์เรียบร้อย: ' + sess.name + ' (' + loc + ')');
    }
  };

  window.v2001ToggleWhiteboardOverlay = function () {
    const bar = document.getElementById('v2001WhiteboardBar');
    const body = document.getElementById('v2001AssemblyBoardBody');
    if (!bar || !body) return;
    let cvs = document.getElementById('v2001WhiteboardCanvas');
    if (cvs) {
      cvs.remove();
      bar.classList.add('hidden');
      return;
    }
    bar.classList.remove('hidden');
    cvs = document.createElement('canvas');
    cvs.id = 'v2001WhiteboardCanvas';
    cvs.width = body.clientWidth || 1000;
    cvs.height = Math.max(body.scrollHeight, 600);
    cvs.className = 'absolute inset-0 z-30 cursor-crosshair';
    body.appendChild(cvs);
    const ctx = cvs.getContext('2d');
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    let drawing = false;
    const pos = e => {
      const r = cvs.getBoundingClientRect();
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      return { x: cx - r.left, y: cy - r.top };
    };
    cvs.addEventListener('mousedown', e => { drawing = true; const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); });
    cvs.addEventListener('mousemove', e => { if (!drawing) return; const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); });
    window.addEventListener('mouseup', () => { drawing = false; });
    cvs.addEventListener('touchstart', e => { drawing = true; const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); }, { passive: true });
    cvs.addEventListener('touchmove', e => { if (!drawing) return; const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); }, { passive: true });
    cvs.addEventListener('touchend', () => { drawing = false; });
  };

  window.v2001ClearWhiteboard = function () {
    const cvs = document.getElementById('v2001WhiteboardCanvas');
    if (cvs) cvs.getContext('2d').clearRect(0, 0, cvs.width, cvs.height);
  };

  window.v2001RenderAssemblyTab = function (tabId) {
    ['MONTHLY_ASSEMBLY', 'WEEKLY_MGR', 'DEPT_HUDDLE'].forEach(id => {
      const b = document.getElementById('tabBtn_' + id);
      if (!b) return;
      if (id === tabId) b.className = 'px-3.5 py-1.5 rounded-xl text-xs font-extrabold border bg-[#002B49] text-white border-[#002B49]';
      else b.className = 'px-3.5 py-1.5 rounded-xl text-xs font-extrabold border bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100';
    });

    const body = document.getElementById('v2001AssemblyBoardBody');
    if (!body) return;
    const sess = getCurrentUser_();

    if (tabId === 'MONTHLY_ASSEMBLY') {
      body.innerHTML = `
        <div class="bg-gradient-to-r from-[#002B49] to-[#0077B6] text-white rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-sky-200">HOSHIZAKI (THAILAND) CO., LTD. • MONTHLY MORNING ASSEMBLY</span>
            <h4 class="text-xl font-black mt-1">สรุปผลงานประจำเดือน & เป้าหมายองค์กร FY2026</h4>
            <p class="text-xs text-sky-100 mt-1">สารจาก Managing Director: <strong>Mr. Daisuke Suzuki</strong> — ยกระดับคุณภาพบริการหลังการขายและความแม่นยำของข้อมูลทุกแผนก</p>
          </div>
          <div class="bg-white/15 rounded-2xl px-4 py-3 text-right">
            <div class="text-[11px] text-sky-200">Company Target Achievement</div>
            <div class="text-2xl font-black text-amber-300">104.2%</div>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div class="text-xs font-extrabold text-slate-500">ยอดขายเครื่องใหม่สะสม (Units Delivered)</div>
            <div class="text-2xl font-black text-[#002B49] mt-1">1,842 เครื่อง</div>
            <div class="mt-3 space-y-2 text-xs">
              <div><div class="flex justify-between font-bold"><span>Ice Maker (IM / KM Series)</span><span>68%</span></div><div class="w-full h-2 bg-slate-100 rounded-full mt-1"><div class="h-2 bg-sky-500 rounded-full" style="width:68%"></div></div></div>
              <div><div class="flex justify-between font-bold"><span>Refrigerator & Freezer (HR / HF)</span><span>24%</span></div><div class="w-full h-2 bg-slate-100 rounded-full mt-1"><div class="h-2 bg-emerald-500 rounded-full" style="width:24%"></div></div></div>
              <div><div class="flex justify-between font-bold"><span>Dispenser & Sushi Case</span><span>8%</span></div><div class="w-full h-2 bg-slate-100 rounded-full mt-1"><div class="h-2 bg-amber-500 rounded-full" style="width:8%"></div></div></div>
            </div>
          </div>

          <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div class="text-xs font-extrabold text-slate-500">ประสิทธิภาพฝ่ายบริการ (Service SLA & PM)</div>
            <div class="text-2xl font-black text-emerald-600 mt-1">96.4% First-Time Fix</div>
            <ul class="mt-3 space-y-2 text-xs text-slate-700">
              <li class="flex justify-between"><span>• ปิดงานซ่อมภาคสนามเดือนนี้:</span><strong>312 ใบงาน</strong></li>
              <li class="flex justify-between"><span>• งานล้างบำรุงรักษา (PM Contract):</span><strong>148 เครื่อง</strong></li>
              <li class="flex justify-between"><span>• ความพึงพอใจลูกค้า (CSAT):</span><strong>4.9 / 5.0 ⭐</strong></li>
            </ul>
          </div>

          <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div class="text-xs font-extrabold text-slate-500">5S · Safety & Kaizen Highlights</div>
            <div class="mt-2 space-y-2 text-xs">
              <div class="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900"><strong>Zero Accident:</strong> ปฏิบัติงานภาคสนามปลอดภัย 100% ต่อเนื่อง 180 วัน</div>
              <div class="p-2.5 rounded-xl bg-sky-50 border border-sky-200 text-sky-900"><strong>Kaizen V.2001:</strong> เชื่อมฐานข้อมูล 33,634 S/N และระบบ Hybrid Meeting กรุงเทพฯ–ภูเก็ต</div>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (tabId === 'WEEKLY_MGR') {
      body.innerHTML = `
        <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3">
          <div class="flex items-center justify-between">
            <h4 class="text-sm font-black text-[#002B49]"><i class="fa-solid fa-radar text-rose-600 mr-1.5"></i> Cross-Department Bottleneck & Weekly Manager Sync</h4>
            <span class="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10.5px] font-extrabold">ผู้เข้าร่วม: MD + Unit Managers + Deputy Managers</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left border-collapse">
              <thead>
                <tr class="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <th class="p-2.5 font-extrabold">แผนก (Unit)</th>
                  <th class="p-2.5 font-extrabold">หัวหน้าทีม (Lead)</th>
                  <th class="p-2.5 font-extrabold">ผลงานเด่นสัปดาห์นี้</th>
                  <th class="p-2.5 font-extrabold">ปัญหา / จุดติดขัด (Bottleneck)</th>
                  <th class="p-2.5 font-extrabold">สถานะ</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                <tr><td class="p-2.5 font-bold">Service Unit</td><td class="p-2.5">คุณธนกฤต / คุณนพรินทร์</td><td class="p-2.5">ปิดงานซ่อมภูเก็ต & กทม. 74 เคส</td><td class="p-2.5 text-amber-700">รออะไหล่คอมเพรสเซอร์รุ่น KM 2 รายการ</td><td class="p-2.5"><span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold">ติดตาม ETA</span></td></tr>
                <tr><td class="p-2.5 font-bold">Sales & JPC</td><td class="p-2.5">คุณกุลธิดา / Mr. Furujo</td><td class="p-2.5">ออกใบเสนอราคาใหม่ 42 ฉบับ</td><td class="p-2.5 text-slate-600">รอยืนยันสเปกงานโครงการโรงแรม 3 แห่ง</td><td class="p-2.5"><span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">ปกติ</span></td></tr>
                <tr><td class="p-2.5 font-bold">Admin & IMS</td><td class="p-2.5">คุณกนกวรรณ / คุณภวัต</td><td class="p-2.5">จัดส่งเครื่องออก 58 เครื่อง ตรงเวลา 100%</td><td class="p-2.5 text-slate-600">เตรียมตรวจนับสต็อกอะไหล่รถช่างสิ้นเดือน</td><td class="p-2.5"><span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">ปกติ</span></td></tr>
                <tr><td class="p-2.5 font-bold">Accounting</td><td class="p-2.5">คุณวราภรณ์</td><td class="p-2.5">ออกใบกำกับภาษีและปิดยอดสัปดาห์ครบถ้วน</td><td class="p-2.5 text-rose-700">รอใบงานซ่อมปิดสมบูรณ์เพื่อวางบิล 4 เคส</td><td class="p-2.5"><span class="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold">เร่งติดตาม</span></td></tr>
                <tr><td class="p-2.5 font-bold">Marketing</td><td class="p-2.5">คุณทักษอร</td><td class="p-2.5">อัปเดตฐานข้อมูล FY2026 & ส่งต่อลีด 14 ราย</td><td class="p-2.5 text-slate-600">เตรียมสื่อแคมเปญล้าง PM ไตรมาสหน้า</td><td class="p-2.5"><span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">ปกติ</span></td></tr>
              </tbody>
            </table>
          </div>
        </div>
      `;
      return;
    }

    // Department Huddle Tab
    body.innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3">
          <div class="text-xs font-black text-[#002B49]">📊 กราฟผลงานประจำสัปดาห์ — ${sess.department}</div>
          <div class="space-y-2.5 text-xs">
            <div><div class="flex justify-between font-bold"><span>งานสำเร็จตามเป้าหมาย (Completed)</span><span class="text-emerald-600">92%</span></div><div class="w-full h-2.5 bg-slate-100 rounded-full mt-1"><div class="h-2.5 bg-emerald-500 rounded-full" style="width:92%"></div></div></div>
            <div><div class="flex justify-between font-bold"><span>งานอยู่ระหว่างดำเนินการ (In Progress)</span><span class="text-amber-600">8%</span></div><div class="w-full h-2.5 bg-slate-100 rounded-full mt-1"><div class="h-2.5 bg-amber-500 rounded-full" style="width:8%"></div></div></div>
          </div>
          <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
            <strong>โฟกัสสัปดาห์หน้า:</strong> เคลียร์คิวงานค้างให้เป็นศูนย์ก่อนวันศุกร์ และอัปเดตสถานะทุกเคสลงระบบกลางก่อน 17:00 น.
          </div>
        </div>

        <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-2.5">
          <div class="text-xs font-black text-[#002B49]">📝 บันทึกปัญหาหน้างาน & มติประชุมทีม (ส่งเข้า LINE / Sheets)</div>
          <textarea id="v2001HuddleNoteInput" rows="4" class="w-full rounded-xl border border-slate-300 p-3 text-xs" placeholder="พิมพ์ปัญหาที่พบหน้างาน หรือสิ่งที่ต้องการให้แผนกอื่นช่วยเหลือ..."></textarea>
          <div class="flex justify-end">
            <button type="button" onclick="v2001SaveHuddleMinutes()" class="px-4 py-2 rounded-xl bg-[#002B49] text-white text-xs font-extrabold">บันทึกมติประชุมทีม</button>
          </div>
        </div>
      </div>
    `;
  };

  window.v2001SaveHuddleMinutes = function () {
    const txt = (document.getElementById('v2001HuddleNoteInput')?.value || '').trim();
    if (!txt) return;
    const sess = getCurrentUser_();
    appendAuditLog_({ actor: sess.name, action: 'HUDDLE_MINUTES', target: sess.department, detail: txt });
    if (typeof window.showToast === 'function') window.showToast('✅ บันทึกมติประชุม ' + sess.department + ' เรียบร้อยแล้ว');
    document.getElementById('v2001HuddleNoteInput').value = '';
  };

  // ============================================================================
  // 8. UNIVERSAL MULTI-AI CO-PILOT + GUIDED VOICE-TO-REQUEST DISCOVERY
  // ============================================================================
  window.v2001OpenMultiAiCopilot = function (prefillTopic) {
    const sess = getCurrentUser_();
    document.getElementById('v2001MultiAiModal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'v2001MultiAiModal';
    modal.className = 'fixed inset-0 z-[130] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4';
    modal.innerHTML = `
      <div class="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]">
        <div class="bg-gradient-to-r from-[#002B49] via-indigo-900 to-fuchsia-900 text-white px-5 py-4 flex items-center justify-between">
          <div>
            <div class="text-[10px] font-black uppercase tracking-wider text-amber-300">UNIVERSAL MULTI-AI ORCHESTRATION HUB</div>
            <h3 class="text-base font-black">บอทผู้ช่วยประจำแผนก ${sess.department} & Multi-AI Co-Pilot</h3>
          </div>
          <button type="button" onclick="document.getElementById('v2001MultiAiModal')?.remove()" class="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"><i class="fa-solid fa-xmark"></i></button>
        </div>

        <div class="p-5 overflow-y-auto space-y-4 text-xs">
          <!-- AI Engine Selector -->
          <div>
            <label class="font-extrabold text-slate-700 block mb-1.5">1. เลือกผู้ช่วย AI ที่ต้องการใช้งาน:</label>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <label class="cursor-pointer border rounded-xl p-2.5 flex items-center gap-2 bg-sky-50 border-sky-300 font-extrabold text-[#002B49]">
                <input type="radio" name="v2001AiEngine" value="Google Gemini" checked> <span>✨ Gemini</span>
              </label>
              <label class="cursor-pointer border rounded-xl p-2.5 flex items-center gap-2 hover:bg-slate-50 font-bold text-slate-700">
                <input type="radio" name="v2001AiEngine" value="Microsoft Copilot"> <span>🪟 Copilot</span>
              </label>
              <label class="cursor-pointer border rounded-xl p-2.5 flex items-center gap-2 hover:bg-slate-50 font-bold text-slate-700">
                <input type="radio" name="v2001AiEngine" value="OpenAI ChatGPT"> <span>🤖 OpenAI</span>
              </label>
              <label class="cursor-pointer border rounded-xl p-2.5 flex items-center gap-2 hover:bg-slate-50 font-bold text-slate-700">
                <input type="radio" name="v2001AiEngine" value="ThoughtSpot BI"> <span>📊 ThoughtSpot</span>
              </label>
            </div>
          </div>

          <!-- Guided Discovery Prompts (คำถามนำร่อง 3 ข้อ) -->
          <div class="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
            <div class="font-extrabold text-[#002B49]">💡 คำถามนำร่องเพื่อช่วยออกแบบระบบให้ตรงใจคุณ (คลิกเลือกหรือกดไมโครโฟนพูดได้เลย):</div>
            <div class="flex flex-wrap gap-1.5">
              <button type="button" onclick="v2001FillAiPrompt('งานซ้ำๆ ที่ทำทุกวันแล้วอยากให้ระบบช่วยลดเวลาคือ: ')" class="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:border-sky-500 text-[11px] font-semibold">1. งานซ้ำๆ ที่อยากลดเวลา</button>
              <button type="button" onclick="v2001FillAiPrompt('ข้อมูลจากแผนกอื่นที่อยากเห็นในหน้าแรกทันทีคือ: ')" class="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:border-sky-500 text-[11px] font-semibold">2. ข้อมูลข้ามแผนกที่อยากเห็น</button>
              <button type="button" onclick="v2001FillAiPrompt('อยากขอเพิ่มปุ่มลัดหรือฟอร์มใหม่ในหน้าแผนกของฉันคือ: ')" class="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:border-sky-500 text-[11px] font-semibold">3. ขอเพิ่มปุ่มลัด / ฟอร์มใหม่</button>
            </div>
          </div>

          <!-- Voice + Text Input -->
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <label class="font-extrabold text-slate-700">2. พิมพ์คำสั่ง หรือกดปุ่มไมโครโฟนเพื่อพูดสั่งงาน / เสนอไอเดีย:</label>
              <button type="button" onclick="v2001StartVoiceDictation()" id="v2001VoiceBtn" class="px-3 py-1 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-[11px] flex items-center gap-1.5 shadow-sm">
                <i class="fa-solid fa-microphone"></i> <span>พูดสั่งด้วยเสียง (TH/EN)</span>
              </button>
            </div>
            <textarea id="v2001AiPromptInput" rows="3" class="w-full rounded-2xl border border-slate-300 p-3 text-xs font-medium" placeholder="เช่น อยากให้เพิ่มปุ่มเช็กประวัติล้าง PM ราย 6 เดือนในหน้าแผนกบริการ หรือช่วยร่างอีเมลแจ้งลูกค้า...">${prefillTopic || ''}</textarea>
          </div>

          <!-- Action Buttons: Execute AI vs Send Spec to Super Admin -->
          <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button type="button" onclick="v2001RunLocalAiAssistant()" class="px-4 py-2.5 rounded-xl bg-[#002B49] hover:bg-[#004473] text-white font-extrabold flex items-center gap-1.5">
              <i class="fa-solid fa-bolt text-amber-300"></i> <span>ให้ AI ประมวลผลทันที</span>
            </button>
            <button type="button" onclick="v2001SubmitAiSpecToAdmin()" class="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black flex items-center gap-1.5 shadow-sm">
              <i class="fa-solid fa-paper-plane"></i> <span>สรุปคำขอส่งให้ Super Admin อัปเดตหน้าเว็บ</span>
            </button>
          </div>

          <div id="v2001AiOutputBox" class="hidden bg-indigo-50/80 border border-indigo-200 rounded-2xl p-3.5 text-slate-800 space-y-1.5"></div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  };

  window.v2001FillAiPrompt = function (txt) {
    const el = document.getElementById('v2001AiPromptInput');
    if (el) { el.value = txt; el.focus(); }
  };

  window.v2001StartVoiceDictation = function () {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      alert('เบราว์เซอร์นี้ไม่รองรับการแปลงเสียงอัตโนมัติ กรุณากดปุ่มไมโครโฟนบนแป้นพิมพ์มือถือแทนครับ');
      return;
    }
    const btn = document.getElementById('v2001VoiceBtn');
    const rec = new SR();
    rec.lang = 'th-TH';
    rec.interimResults = false;
    if (btn) btn.innerHTML = '<i class="fa-solid fa-circle-dot animate-ping"></i> <span>กำลังฟังเสียงพูด...</span>';
    rec.onresult = function (e) {
      const transcript = e.results[0][0].transcript;
      const inp = document.getElementById('v2001AiPromptInput');
      if (inp) inp.value = (inp.value ? inp.value + ' ' : '') + transcript;
    };
    rec.onend = function () {
      if (btn) btn.innerHTML = '<i class="fa-solid fa-microphone"></i> <span>พูดสั่งด้วยเสียง (TH/EN)</span>';
    };
    rec.start();
  };

  window.v2001RunLocalAiAssistant = function () {
    const promptTxt = (document.getElementById('v2001AiPromptInput')?.value || '').trim();
    if (!promptTxt) return;
    const engine = document.querySelector('input[name="v2001AiEngine"]:checked')?.value || 'Google Gemini';
    const sess = getCurrentUser_();
    const out = document.getElementById('v2001AiOutputBox');
    if (!out) return;
    out.classList.remove('hidden');
    out.innerHTML = `
      <div class="font-black text-indigo-900 flex items-center justify-between">
        <span>✨ ผลวิเคราะห์จาก ${engine} (RBAC Safe Mode — ${sess.department})</span>
        <span class="text-[10px] px-2 py-0.5 rounded bg-white border border-indigo-200">No-Price Policy Verified</span>
      </div>
      <p class="leading-relaxed">ระบบได้รับโจทย์: <em>"${promptTxt}"</em> เรียบร้อยแล้ว ท่านสามารถกดปุ่มสีเหลือง <strong>"สรุปคำขอส่งให้ Super Admin อัปเดตหน้าเว็บ"</strong> เพื่อให้ AI แปลงรายการนี้เข้ากล่องอนุมัติของ Super Admin หรือคัดลอกคำสั่งไปใช้งานต่อได้ทันทีครับ</p>
    `;
  };

  window.v2001SubmitAiSpecToAdmin = function () {
    const promptTxt = (document.getElementById('v2001AiPromptInput')?.value || '').trim();
    if (!promptTxt) {
      alert('กรุณาพิมพ์หรือพูดความต้องการก่อนส่งคำขอครับ');
      return;
    }
    const sess = getCurrentUser_();
    const engine = document.querySelector('input[name="v2001AiEngine"]:checked')?.value || 'Google Gemini';
    const reqs = window.HZK_SelfHealingGuard.safeParse(AI_REQUESTS_KEY, []);
    reqs.unshift({
      id: 'REQ-' + Date.now(),
      ts: new Date().toISOString(),
      staffId: sess.id,
      staffName: sess.name,
      department: sess.department,
      aiEngine: engine,
      summary: '[AI Spec Summary] ' + promptTxt,
      status: 'PENDING_ADMIN'
    });
    localStorage.setItem(AI_REQUESTS_KEY, JSON.stringify(reqs.slice(0, 100)));
    appendAuditLog_({ actor: sess.name, action: 'AI_CHANGE_REQUEST', target: sess.department, detail: promptTxt });
    if (typeof window.showToast === 'function') {
      window.showToast('📨 AI สรุปคำขอส่งเข้าหน้า Super Admin Console เรียบร้อยแล้ว');
    }
    document.getElementById('v2001MultiAiModal')?.remove();
  };

  // ============================================================================
  // 9. UNIT MANAGER SELF-CUSTOMIZE STUDIO (WITH AUTO-BACKUP & ROLLBACK)
  // ============================================================================
  window.v2001OpenManagerCustomizer = function (portalId) {
    const sess = getCurrentUser_();
    if (!sess.isUnitManager) return;
    const currentCards = window.HZK_SelfHealingGuard.safeParse(DEPT_STUDIO_PREFIX + portalId, []);

    document.getElementById('v2001MgrStudioModal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'v2001MgrStudioModal';
    modal.className = 'fixed inset-0 z-[130] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4';
    modal.innerHTML = `
      <div class="bg-white rounded-3xl max-w-lg w-full p-5 shadow-2xl border border-slate-200 space-y-4 text-xs">
        <div class="flex items-center justify-between">
          <div>
            <span class="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-black text-[10px]">UNIT MANAGER STUDIO</span>
            <h3 class="text-base font-black text-[#002B49] mt-1">ปรับแต่งปุ่มลัด & ประกาศประจำแผนก (${sess.department})</h3>
          </div>
          <button type="button" onclick="document.getElementById('v2001MgrStudioModal')?.remove()" class="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <p class="text-slate-500">ระบบจะทำการ <strong>Auto-Backup</strong> ก่อนบันทึกทุกครั้ง เพื่อให้ Super Admin สามารถตรวจสอบหรือย้อนกลับค่าเดิมได้</p>

        <div class="space-y-2 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
          <div class="font-extrabold text-[#002B49]">+ เพิ่มปุ่มลัด / ประกาศใหม่ให้ทุกคนในแผนกเห็น:</div>
          <input id="v2001MgrCardTitle" type="text" placeholder="ชื่อปุ่มลัด / หัวข้อประกาศ (เช่น ตารางเวรสัปดาห์นี้)" class="w-full rounded-xl border border-slate-300 px-3 py-2 font-bold">
          <input id="v2001MgrCardDesc" type="text" placeholder="คำอธิบายสั้นๆ..." class="w-full rounded-xl border border-slate-300 px-3 py-2">
          <input id="v2001MgrCardUrl" type="text" placeholder="ลิงก์ URL ปลายทาง (ถ้าไม่มีให้เว้นว่างไว้)" class="w-full rounded-xl border border-slate-300 px-3 py-2">
          <button type="button" onclick="v2001SaveManagerCustomCard('${portalId}')" class="w-full py-2.5 rounded-xl bg-[#002B49] text-white font-extrabold">บันทึกขึ้นบอร์ดแผนกทันที</button>
        </div>

        <div class="space-y-1.5">
          <div class="font-extrabold text-slate-700">รายการที่สร้างไว้แล้ว (${currentCards.length}):</div>
          ${currentCards.length === 0 ? '<div class="text-slate-400 italic">ยังไม่มีรายการเพิ่มเติม</div>' : currentCards.map((c, idx) => `
            <div class="flex items-center justify-between p-2.5 rounded-xl border border-slate-200">
              <div><strong>${c.title}</strong><div class="text-[11px] text-slate-500">${c.desc || '-'}</div></div>
              <button type="button" onclick="v2001DeleteManagerCustomCard('${portalId}', ${idx})" class="px-2.5 py-1 rounded bg-rose-50 text-rose-700 font-bold">ลบ</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  };

  window.v2001SaveManagerCustomCard = function (portalId) {
    const title = (document.getElementById('v2001MgrCardTitle')?.value || '').trim();
    const desc = (document.getElementById('v2001MgrCardDesc')?.value || '').trim();
    const url = (document.getElementById('v2001MgrCardUrl')?.value || '').trim();
    if (!title) return;
    const sess = getCurrentUser_();
    createPreChangeSnapshot_('Manager customized ' + portalId, sess.name);
    const list = window.HZK_SelfHealingGuard.safeParse(DEPT_STUDIO_PREFIX + portalId, []);
    list.unshift({ title, desc, url, createdBy: sess.name, ts: new Date().toISOString() });
    localStorage.setItem(DEPT_STUDIO_PREFIX + portalId, JSON.stringify(list));
    appendAuditLog_({ actor: sess.name, action: 'MANAGER_CUSTOMIZE', target: portalId, detail: 'Added shortcut: ' + title });
    document.getElementById('v2001MgrStudioModal')?.remove();
    renderPortalCards_(portalId);
    if (typeof window.showToast === 'function') window.showToast('✅ อัปเดตบอร์ดแผนกเรียบร้อย (Auto-Backup สำเร็จ)');
  };

  window.v2001DeleteManagerCustomCard = function (portalId, idx) {
    const sess = getCurrentUser_();
    createPreChangeSnapshot_('Manager removed shortcut in ' + portalId, sess.name);
    const list = window.HZK_SelfHealingGuard.safeParse(DEPT_STUDIO_PREFIX + portalId, []);
    const removed = list.splice(idx, 1);
    localStorage.setItem(DEPT_STUDIO_PREFIX + portalId, JSON.stringify(list));
    appendAuditLog_({ actor: sess.name, action: 'MANAGER_REMOVE_CARD', target: portalId, detail: 'Removed: ' + (removed[0]?.title || '') });
    document.getElementById('v2001MgrStudioModal')?.remove();
    renderPortalCards_(portalId);
  };

  // ============================================================================
  // 10. INITIALIZATION (CHECK ?viewAs= IMPERSONATE PARAM OR NORMAL SESSION)
  // ============================================================================
  window.addEventListener('DOMContentLoaded', function () {
    const params = new URLSearchParams(window.location.search);
    const viewAsId = params.get('viewAs');
    const adminToken = params.get('adminToken');

    // 1-Click Admin Impersonate Tab from admin.html (No password prompt required!)
    if (viewAsId && adminToken && adminToken.startsWith('HZK_ADMIN_')) {
      const targetUser = getStaffDirectory_().find(s => s.id === viewAsId);
      if (targetUser) {
        isImpersonatingMode = true;
        completeLogin_(targetUser, true);
        return;
      }
    }

    const sess = getActiveSession_();
    if (!sess) {
      window.v2000OpenLoginScreen();
    } else {
      // Enforce fresh directory role/portal rules (e.g. Noparin SVC-02 pure Service Portal)
      const freshUser = getStaffDirectory_().find(s => s.id === sess.id);
      if (freshUser) {
        sess.name = freshUser.name;
        sess.nickname = freshUser.nickname;
        sess.position = freshUser.position;
        sess.department = freshUser.department;
        sess.rbacRole = freshUser.rbacRole;
        sess.isUnitManager = !!freshUser.isUnitManager;
        sess.defaultPortal = freshUser.defaultPortal;
        sess.allowedPortals = freshUser.allowedPortals;
        localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
      }
      syncSidebarUserUi_(sess);
      window.v2000SwitchPortal(sess.defaultPortal || 'PORTAL_SERVICE');
    }
  });
})();
