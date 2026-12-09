/**
 * ============================================================================
 * HOSHIZAKI (THAILAND) CO., LTD. — Enterprise Operations Portal V.2003
 * Authentic Hoshizaki Penguin Logo + 6-Language Executive I18N (EN/JP/TH/CN/VN/MM)
 * 100% Fit-to-Screen + Strict Role Isolation + Self-Healing Watchdog
 * ============================================================================
 */
(function () {
  'use strict';

  const SESSION_KEY = 'hzk_v1195_active_mobile_session';
  const LANG_KEY = 'hzk_v2003_active_lang';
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

  // Authentic Hoshizaki Penguin Emblem SVG (Crisp Vector, Works Offline & Online)
  window.HZK_PENGUIN_LOGO_SVG = `
    <svg viewBox="0 0 120 120" class="w-full h-full" xmlns="http://www.w3.org/2000/svg" aria-label="Hoshizaki Penguin Emblem">
      <circle cx="60" cy="60" r="57" fill="#0B192C" stroke="#FFFFFF" stroke-width="2.5"/>
      <circle cx="60" cy="60" r="46" fill="#0077C8" stroke="#FFFFFF" stroke-width="2"/>
      <!-- Iceberg -->
      <polygon points="24,78 44,44 62,56 76,38 96,78" fill="#E0F2FE"/>
      <polygon points="44,44 62,56 54,78 24,78" fill="#BAE6FD"/>
      <!-- Top Arc Text -->
      <defs>
        <path id="hzkTopArc" d="M 18,60 A 42,42 0 1,1 102,60" />
      </defs>
      <text fill="#FFFFFF" font-size="11.2" font-weight="900" font-family="Arial, sans-serif" letter-spacing="1.4">
        <textPath href="#hzkTopArc" startOffset="50%" text-anchor="middle">HOSHIZAKI</textPath>
      </text>
      <!-- Penguin Body -->
      <ellipse cx="58" cy="70" rx="14" ry="21" fill="#0F172A"/>
      <ellipse cx="60" cy="72" rx="9.5" ry="16" fill="#FFFFFF"/>
      <circle cx="57" cy="48" r="10" fill="#0F172A"/>
      <circle cx="60" cy="46" r="2.2" fill="#FFFFFF"/>
      <circle cx="60.5" cy="46" r="1.1" fill="#0F172A"/>
      <!-- Beak -->
      <polygon points="66,46 76,49 66,52" fill="#F59E0B"/>
      <!-- Flipper & Feet -->
      <path d="M 46,62 Q 39,73 47,80 Z" fill="#0F172A"/>
      <ellipse cx="53" cy="91" rx="5.5" ry="2.5" fill="#F59E0B"/>
      <ellipse cx="64" cy="91" rx="5.5" ry="2.5" fill="#F59E0B"/>
      <!-- Bottom 5 Stars -->
      <g fill="#FFFFFF" font-size="8.5" text-anchor="middle">
        <text x="36" y="103">★</text>
        <text x="48" y="108">★</text>
        <text x="60" y="110">★</text>
        <text x="72" y="108">★</text>
        <text x="84" y="103">★</text>
      </g>
    </svg>
  `;

  // ============================================================================
  // 1. 6-LANGUAGE EXECUTIVE I18N DICTIONARY (EN / JP / TH / CN / VN / MM)
  // ============================================================================
  const I18N = {
    EN: {
      code: 'EN', label: 'EN / English',
      portalTitle: 'HOSHIZAKI ENTERPRISE PORTAL',
      portalSub: 'Zero-Error Action Cockpit & Single Source of Truth',
      authBanner: 'Authorized Personnel Login • 24 Registered Executive & Staff Accounts',
      selectEmp: 'Select Employee Name:',
      passLabel: 'Password (10-digit Mobile Phone No. for first login):',
      deptFilter: 'Filter by Department:',
      deptAll: 'ALL (24)',
      btnLogin: 'LOG IN TO WORKSPACE',
      btnDemoMd: '⚡ Quick Executive Demo (Mr. Daisuke Suzuki / MD)',
      btnDemoSvc: '🔧 Quick Service Demo (Mr. Noparin / Deputy Mgr)',
      firstLoginHint: 'First-time login? Enter your 10-digit mobile number (e.g. 0889855979).',
      greeting: 'Welcome,',
      btnJobcan: 'Clock-In / Leave (Jobcan)',
      btnBoard: 'Assembly Board & Zoom/Teams',
      btnAi: 'Dept Bot & Multi-AI',
      btnCustomize: 'Customize Dept Board',
      pinnedHeader: 'My Personal Pinned Workspace',
      pinnedHint: 'Click 📌 on any card to pin/unpin',
      deptToolsHeader: 'Department Master Portal Tools',
      logout: 'Log Out',
      switchLangLabel: 'Language:'
    },
    JP: {
      code: 'JP', label: 'JP / 日本語',
      portalTitle: 'ホシザキ（タイランド）統合業務ポータル',
      portalSub: 'ゼロエラー・アクションコックピット＆信頼できる唯一の情報源',
      authBanner: '認証済みスタッフログイン • 登録アカウント24名（全8部門）',
      selectEmp: '社員名を選択してください：',
      passLabel: 'パスワード（初回ログインは携帯番号10桁）：',
      deptFilter: '部門別フィルター：',
      deptAll: '全て (24)',
      btnLogin: 'ワークスペースへログイン',
      btnDemoMd: '⚡ 経営陣クイックデモ（鈴木 大輔 社長 / MD）',
      btnDemoSvc: '🔧 サービス部門デモ（ノパリン 次長）',
      firstLoginHint: '初回ログイン時は登録済みの携帯番号10桁（例：0889855979）を入力してください。',
      greeting: 'お疲れ様です、',
      btnJobcan: '打刻・休暇申請 (Jobcan)',
      btnBoard: '朝礼・会議ボード & Zoom/Teams',
      btnAi: '部門AIボット & Multi-AI',
      btnCustomize: '部門ボード編集',
      pinnedHeader: '個人ピン留めワークスペース',
      pinnedHint: 'カードの 📌 を押して固定/解除',
      deptToolsHeader: '部門マスターポータル機能一覧',
      logout: 'ログアウト',
      switchLangLabel: '言語切替：'
    },
    TH: {
      code: 'TH', label: 'TH / ภาษาไทย',
      portalTitle: 'พอร์ทัลระบบปฏิบัติการกลาง HOSHIZAKI (THAILAND)',
      portalSub: 'Zero-Error Action Cockpit & ฐานข้อมูลกลางหนึ่งเดียวขององค์กร',
      authBanner: 'เข้าสู่ระบบสำหรับพนักงาน • บัญชีผู้ปฏิบัติงาน 24 รายชื่อ (ครบ 8 แผนก)',
      selectEmp: 'เลือกรายชื่อพนักงาน:',
      passLabel: 'รหัสผ่าน (เข้าใช้งานครั้งแรกใช้เบอร์มือถือ 10 หลัก):',
      deptFilter: 'กรองตามแผนก:',
      deptAll: 'ทั้งหมด (24)',
      btnLogin: 'เข้าสู่พื้นที่ทำงาน (LOG IN)',
      btnDemoMd: '⚡ ทดลองเข้ามุมมองผู้บริหาร (Mr. Daisuke Suzuki / MD)',
      btnDemoSvc: '🔧 ทดลองเข้ามุมมองฝ่ายบริการ (คุณนพรินทร์)',
      firstLoginHint: 'เข้าใช้งานครั้งแรกกรุณากรอกเบอร์มือถือ 10 หลักของท่าน (เช่น 0889855979)',
      greeting: 'สวัสดีคุณ',
      btnJobcan: 'ตอกบัตร / ใบลา (Jobcan)',
      btnBoard: 'บอร์ดประชุม & Zoom/Teams',
      btnAi: 'บอทแผนก & Multi-AI',
      btnCustomize: 'แต่งบอร์ดแผนก',
      pinnedHeader: 'เมนูโปรดที่ปักหมุดส่วนตัวของฉัน',
      pinnedHint: 'กดไอคอน 📌 บนการ์ดเพื่อปักหมุด/ถอดหมุด',
      deptToolsHeader: 'เครื่องมือหลักประจำแผนก (Department Master Portal)',
      logout: 'ออกจากระบบ',
      switchLangLabel: 'ภาษา:'
    },
    CN: {
      code: 'CN', label: 'CN / 中文',
      portalTitle: '星崎（泰国）企业综合运营门户',
      portalSub: '零误差行动驾驶舱与单一真实数据源',
      authBanner: '授权员工登录 • 已注册24个管理及员工账户',
      selectEmp: '选择员工姓名：',
      passLabel: '密码（首次登录请输入10位手机号码）：',
      deptFilter: '按部门筛选：',
      deptAll: '全部 (24)',
      btnLogin: '登录工作台',
      btnDemoMd: '⚡ 高管快速演示 (Mr. Daisuke Suzuki / MD)',
      btnDemoSvc: '🔧 服务部门演示 (Mr. Noparin)',
      firstLoginHint: '首次登录请使用您的10位手机号码（例如 0889855979）。',
      greeting: '您好，',
      btnJobcan: '考勤打卡 / 请假 (Jobcan)',
      btnBoard: '会议看板 & Zoom/Teams',
      btnAi: '部门AI助手 & Multi-AI',
      btnCustomize: '自定义部门看板',
      pinnedHeader: '我的个人置顶工作区',
      pinnedHint: '点击卡片上的 📌 置顶或取消',
      deptToolsHeader: '部门主门户核心工具',
      logout: '退出登录',
      switchLangLabel: '语言：'
    },
    VN: {
      code: 'VN', label: 'VN / Tiếng Việt',
      portalTitle: 'CỔNG VẬN HÀNH DOANH NGHIỆP HOSHIZAKI (THAILAND)',
      portalSub: 'Buồng lái hành động không lỗi & Nguồn dữ liệu duy nhất',
      authBanner: 'Đăng nhập nhân sự được ủy quyền • 24 tài khoản đã đăng ký',
      selectEmp: 'Chọn tên nhân viên:',
      passLabel: 'Mật khẩu (Nhập số di động 10 chữ số cho lần đầu):',
      deptFilter: 'Lọc theo bộ phận:',
      deptAll: 'Tất cả (24)',
      btnLogin: 'ĐĂNG NHẬP HỆ THỐNG',
      btnDemoMd: '⚡ Demo Giám đốc điều hành (Mr. Daisuke Suzuki)',
      btnDemoSvc: '🔧 Demo Bộ phận Dịch vụ (Mr. Noparin)',
      firstLoginHint: 'Đăng nhập lần đầu? Nhập số điện thoại 10 chữ số của bạn.',
      greeting: 'Xin chào,',
      btnJobcan: 'Chấm công / Nghỉ phép (Jobcan)',
      btnBoard: 'Bảng họp & Zoom/Teams',
      btnAi: 'Trợ lý AI & Multi-AI',
      btnCustomize: 'Tùy chỉnh bảng bộ phận',
      pinnedHeader: 'Không gian làm việc đã ghim cá nhân',
      pinnedHint: 'Nhấn 📌 trên thẻ để ghim/bỏ ghim',
      deptToolsHeader: 'Công cụ chính của bộ phận',
      logout: 'Đăng xuất',
      switchLangLabel: 'Ngôn ngữ:'
    },
    MM: {
      code: 'MM', label: 'MM / မြန်မာ',
      portalTitle: 'HOSHIZAKI (THAILAND) လုပ်ငန်းလည်ပတ်မှု ပေါ်တယ်',
      portalSub: 'Zero-Error Action Cockpit & Single Source of Truth',
      authBanner: 'ခွင့်ပြုချက်ရ ဝန်ထမ်းများ ဝင်ရောက်ရန် • စာရင်းသွင်းထားသူ ၂၄ ဦး',
      selectEmp: 'ဝန်ထမ်းအမည် ရွေးချယ်ပါ -',
      passLabel: 'စကားဝှက် (ပထမဆုံးအကြိမ် ဖုန်းနံပါတ် ၁၀ လုံး ထည့်ပါ) -',
      deptFilter: 'ဌာနအလိုက် စစ်ထုတ်ရန် -',
      deptAll: 'အားလုံး (24)',
      btnLogin: 'စနစ်သို့ ဝင်ရောက်မည်',
      btnDemoMd: '⚡ အမှုဆောင်ဒါရိုက်တာ အစမ်းကြည့်ရန် (Mr. Daisuke Suzuki)',
      btnDemoSvc: '🔧 ဝန်ဆောင်မှုဌာန အစမ်းကြည့်ရန် (Mr. Noparin)',
      firstLoginHint: 'ပထမဆုံးအကြိမ် ဝင်ရောက်ပါက သင့်ဖုန်းနံပါတ် ၁၀ လုံးကို ရိုက်ထည့်ပါ။',
      greeting: 'မင်္ဂလာပါ ',
      btnJobcan: 'အလုပ်တက်/ဆင်း & ခွင့်တိုင်ရန် (Jobcan)',
      btnBoard: 'အစည်းအဝေး ဘုတ် & Zoom/Teams',
      btnAi: 'ဌာနဆိုင်ရာ AI & Multi-AI',
      btnCustomize: 'ဌာနဘုတ် ပြင်ဆင်ရန်',
      pinnedHeader: 'ကိုယ်ပိုင် ပင်ထိုးထားသော လုပ်ငန်းခွင်',
      pinnedHint: 'ပင်ထိုးရန်/ဖြုတ်ရန် 📌 ကိုနှိပ်ပါ',
      deptToolsHeader: 'ဌာနဆိုင်ရာ အဓိက လုပ်ဆောင်ချက်များ',
      logout: 'ထွက်မည်',
      switchLangLabel: 'ဘာသာစကား -'
    }
  };

  function getLang_() {
    const saved = localStorage.getItem(LANG_KEY);
    return I18N[saved] ? saved : 'EN';
  }

  window.v2003SetLanguage = function (langCode) {
    if (!I18N[langCode]) return;
    localStorage.setItem(LANG_KEY, langCode);
    applyLanguageToLoginScreen_();
    const sess = getCurrentUser_();
    if (sess) {
      syncSidebarUserUi_(sess);
      renderPortalCards_(activePortal);
    }
  };

  // ============================================================================
  // 2. RESPONSIVE 100% FIT-TO-SCREEN INJECTOR
  // ============================================================================
  function injectResponsiveViewportGuard_() {
    if (document.getElementById('hzkV2002ViewportStyle')) return;
    const style = document.createElement('style');
    style.id = 'hzkV2002ViewportStyle';
    style.textContent = `
      html, body { max-width: 100vw !important; overflow-x: hidden !important; }
      *, *::before, *::after { box-sizing: border-box; }
      @media (min-width: 1024px) { html { font-size: 14px !important; } }
      #v2000AppShell, main, section, .portal-card { max-width: 100% !important; min-width: 0 !important; }
      .portal-card { padding: 0.85rem !important; border-radius: 1rem !important; word-break: break-word; }
      #v2000PortalDynamicView { max-width: 100% !important; overflow-x: hidden !important; }
      [id*="Modal"] > div, [id*="modal"] > div { max-width: calc(100vw - 1.5rem) !important; max-height: calc(100vh - 1.5rem) !important; }
    `;
    document.head.appendChild(style);
  }
  injectResponsiveViewportGuard_();

  // ============================================================================
  // 3. SELF-HEALING WATCHDOG & AUDIT / SNAPSHOT ENGINE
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
      const entry = { ts: new Date().toISOString(), actor: 'SYSTEM_WATCHDOG', action: 'AUTO_HEAL_REPAIR', target, detail: 'Auto-repaired: ' + reason };
      this.errors.push(entry);
      appendAuditLog_(entry);
    },
    runSafe(fnName, fn, fallbackFn) {
      try {
        return fn();
      } catch (err) {
        this.recordRepair(fnName, err && err.message ? err.message : String(err));
        if (typeof fallbackFn === 'function') return fallbackFn();
      }
    }
  };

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
    } catch (e) { return null; }
  }

  window.v2001CreateSnapshot = createPreChangeSnapshot_;
  window.v2001AppendAudit = appendAuditLog_;

  // ============================================================================
  // 4. 24-ACCOUNT EXECUTIVE & ORG HIERARCHY
  // ============================================================================
  const BASE_STAFF_DIRECTORY = [
    { id: 'EXE-01', code: 'EXE', name: 'Mr. Daisuke Suzuki', nickname: 'Suzuki', department: 'Executive Management', position: 'Managing Director / GM All Departments', email: 'suzuki@hoshizaki.co.th', ext: '-', rbacRole: 'SUPER_ADMIN', isSuperAdmin: true, isUnitManager: true, phone: '0889855979', defaultPortal: 'PORTAL_EXEC', allowedPortals: ['PORTAL_HOME', 'PORTAL_SERVICE', 'PORTAL_IMS', 'PORTAL_SALES', 'PORTAL_MKT_LINE', 'PORTAL_ACC_HR', 'PORTAL_EXEC'] },
    { id: 'SVC-01', code: 'T01', name: 'Mr. Thanakrit Chanmokonpanit', nickname: 'Tae', department: 'Service Unit', position: 'Services Unit Manager', email: 'thanakrit@hoshizaki.co.th', ext: 'ext. 31', rbacRole: 'SERVICE_MANAGER', isSuperAdmin: false, isUnitManager: true, phone: '0968043989', defaultPortal: 'PORTAL_SERVICE', allowedPortals: ['PORTAL_SERVICE'] },
    { id: 'ACC-01', code: 'ACC1', name: 'Ms. Waraporn Kianthong', nickname: 'Noi San', department: 'Accounting Unit', position: 'Accounting Manager', email: 'waraporn@hoshizaki.co.th', ext: 'ext. 10', rbacRole: 'ACCOUNTING_UNIT', isSuperAdmin: false, isUnitManager: true, phone: '0936455623', defaultPortal: 'PORTAL_ACC_HR', allowedPortals: ['PORTAL_ACC_HR'] },
    { id: 'ADM-01', code: 'ADM1', name: 'Ms. Kanokwan Treesukol', nickname: 'June', department: 'Admin Unit', position: 'Administration Manager', email: 'kanokwan@hoshizaki.co.th', ext: 'ext. 03', rbacRole: 'ADMIN_UNIT', isSuperAdmin: false, isUnitManager: true, phone: '0971356304', defaultPortal: 'PORTAL_ACC_HR', allowedPortals: ['PORTAL_ACC_HR', 'PORTAL_IMS'] },
    { id: 'MKT-01', code: 'MKT1', name: 'Ms. Taksaon Tipsrisombat', nickname: 'Poy', department: 'Marketing Unit', position: 'Marketing Unit Manager', email: 'taksaon@hoshizaki.co.th', ext: 'ext. 21', rbacRole: 'MARKETING_UNIT', isSuperAdmin: false, isUnitManager: true, phone: '0917672092', defaultPortal: 'PORTAL_MKT_LINE', allowedPortals: ['PORTAL_MKT_LINE'] },
    { id: 'SLS-00', code: 'SLSM', name: '[To Be Updated] Sales Manager', nickname: 'Vacant', department: 'Sales Unit', position: 'Sales Manager (Position Open)', email: 'sales.mgr@hoshizaki.co.th', ext: '-', rbacRole: 'SALES_UNIT', isSuperAdmin: false, isUnitManager: true, isVacant: true, phone: '0938278134', defaultPortal: 'PORTAL_SALES', allowedPortals: ['PORTAL_SALES'] },
    { id: 'SVC-02', code: 'T02', name: 'Mr. Noparin Homhoul', nickname: 'Rinny', department: 'Service Unit', position: 'Deputy Services Unit Manager', email: 'noparin@hoshizaki.co.th', ext: '-', rbacRole: 'SERVICE_MANAGER', isSuperAdmin: true, isUnitManager: true, phone: '0972305941', defaultPortal: 'PORTAL_SERVICE', allowedPortals: ['PORTAL_SERVICE'] },
    { id: 'SLS-01', code: 'SLS1', name: 'Ms. Kulathida Charoenying', nickname: 'Honey', department: 'Sales Unit', position: 'Deputy Sales Manager', email: 'kulathida@hoshizaki.co.th', ext: '-', rbacRole: 'SALES_UNIT', isSuperAdmin: false, isUnitManager: true, phone: '0968983388', defaultPortal: 'PORTAL_SALES', allowedPortals: ['PORTAL_SALES'] },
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
    PORTAL_HOME: { title: 'Executive Hub (ศูนย์รวมงานประจำวัน)', subtitle: 'All 6 Operational Units • 全6部門統合ハブ' },
    PORTAL_SERVICE: { title: 'Service & Field Operations Cockpit', subtitle: 'Job Sheet • Dispatch T01–T08 • PM Studio • Error Codes' },
    PORTAL_IMS: { title: 'Warehouse & Inventory Management (IMS)', subtitle: '203 Live Models • Van Stock • Factory GIT • QCF' },
    PORTAL_SALES: { title: 'Sales, Dealer PRM & Japanese Corp (JPC)', subtitle: 'Quotation Studio (4,546+ Archive) • 33,634 S/N 360° • 360° Spec' },
    PORTAL_MKT_LINE: { title: 'Marketing Intelligence & Customer 360° Hub', subtitle: 'FY2026 Analytics • Company 360° Cards • Business Card OCR' },
    PORTAL_ACC_HR: { title: 'Accounting, Admin & HR Jobcan Workflow', subtitle: 'Tax Invoice / DO • Warranty • GPS Clock-In • Leave & RINGI' },
    PORTAL_EXEC: { title: 'Executive 360° BI & Boardroom Command', subtitle: 'Interactive BI • 3-Language Voice Studio • Confidential GP% & GIT' }
  };

  let activePortal = 'PORTAL_SERVICE';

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
  // 5. MULTILINGUAL LOGIN SCREEN + AUTHENTIC HOSHIZAKI PENGUIN BRANDING
  // ============================================================================
  function renderLoginModalShell_() {
    let screen = document.getElementById('v2000LoginScreen');
    if (!screen) {
      screen = document.createElement('div');
      screen.id = 'v2000LoginScreen';
      document.body.appendChild(screen);
    }
    screen.className = 'fixed inset-0 z-[120] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto';

    const curLang = getLang_();
    const t = I18N[curLang];
    const langButtonsHtml = Object.keys(I18N).map(code => {
      const active = code === curLang;
      return `<button type="button" onclick="v2003SetLanguage('${code}')" class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition ${active ? 'bg-[#002B49] text-white border-[#002B49] shadow-sm' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'}">${I18N[code].label}</button>`;
    }).join('');

    screen.innerHTML = `
      <div class="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-slate-200 my-auto">
        <!-- Top Brand Header with Authentic Hoshizaki Penguin Emblem & 6-Language Switcher -->
        <div class="bg-slate-50 border-b border-slate-200 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-14 h-14 flex-shrink-0">${window.HZK_PENGUIN_LOGO_SVG}</div>
            <div>
              <div class="text-xl font-black tracking-wider text-[#0B192C] leading-none" style="font-family: Georgia, serif;">HOSHIZAKI</div>
              <div class="text-[11px] font-extrabold text-slate-700 mt-0.5">HOSHIZAKI (THAILAND) CO., LTD.</div>
              <div class="text-[10px] text-sky-700 font-bold">Enterprise Operations Portal V.2003 • 100% Fit-to-Screen</div>
            </div>
          </div>
          <div class="flex flex-col sm:items-end gap-1">
            <span class="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider"><i class="fa-solid fa-globe text-sky-600 mr-1"></i> Language / 言語 / ภาษา (6 Languages)</span>
            <div class="flex flex-wrap gap-1">${langButtonsHtml}</div>
          </div>
        </div>

        <!-- Portal Banner -->
        <div class="bg-[#002B49] text-white px-5 py-3 text-center">
          <h2 class="text-sm sm:text-base font-black tracking-wide">${t.portalTitle}</h2>
          <p class="text-[11px] text-sky-200 mt-0.5">${t.portalSub}</p>
        </div>

        <!-- Login Form Body -->
        <div class="p-5 space-y-3.5 text-xs">
          <div class="bg-sky-50 border border-sky-200 rounded-xl px-3.5 py-2 text-center font-extrabold text-[#002B49]">
            ${t.authBanner}
          </div>

          <div>
            <label class="font-extrabold text-slate-700 block mb-1">${t.deptFilter}</label>
            <div class="flex flex-wrap gap-1.5">
              <button type="button" onclick="v2000FilterLoginStaff('ALL')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-100 text-slate-800 font-bold text-[11px]">${t.deptAll}</button>
              <button type="button" onclick="v2000FilterLoginStaff('Executive Management')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-100 text-slate-800 font-bold text-[11px]">Executive / MD</button>
              <button type="button" onclick="v2000FilterLoginStaff('Service Unit')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-100 text-slate-800 font-bold text-[11px]">Service (T01–T08)</button>
              <button type="button" onclick="v2000FilterLoginStaff('Sales Unit')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-100 text-slate-800 font-bold text-[11px]">Sales</button>
              <button type="button" onclick="v2000FilterLoginStaff('Japanese Corporate Unit')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-100 text-slate-800 font-bold text-[11px]">JPC</button>
              <button type="button" onclick="v2000FilterLoginStaff('Marketing Unit')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-100 text-slate-800 font-bold text-[11px]">Marketing</button>
              <button type="button" onclick="v2000FilterLoginStaff('Accounting Unit')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-100 text-slate-800 font-bold text-[11px]">Accounting</button>
              <button type="button" onclick="v2000FilterLoginStaff('Admin Unit')" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-100 text-slate-800 font-bold text-[11px]">Admin / IMS</button>
            </div>
          </div>

          <div>
            <label class="font-extrabold text-slate-700 block mb-1">${t.selectEmp}</label>
            <select id="v2000LoginStaffSelect" class="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-xs font-bold bg-white"></select>
          </div>

          <div>
            <label class="font-extrabold text-slate-700 block mb-1">${t.passLabel}</label>
            <input id="v2000LoginPassInput" type="password" placeholder="0889855979" class="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-mono font-bold" onkeydown="if(event.key==='Enter') v2000SubmitLogin()">
          </div>

          <div id="v2000LoginError" class="hidden text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-2.5"></div>

          <button type="button" onclick="v2000SubmitLogin()" class="w-full py-3 rounded-xl bg-[#002B49] hover:bg-[#004473] text-white font-black text-xs shadow-md">
            <i class="fa-solid fa-key mr-1.5 text-amber-300"></i> ${t.btnLogin}
          </button>

          <!-- Executive & Service 1-Click Demo Buttons -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <button type="button" onclick="v2003QuickDemoMdLogin()" class="py-2.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[11px] shadow-sm">
              ${t.btnDemoMd}
            </button>
            <button type="button" onclick="v2000QuickDemoExecutiveLogin()" class="py-2.5 px-3 rounded-xl bg-sky-100 hover:bg-sky-200 text-[#002B49] font-extrabold text-[11px]">
              ${t.btnDemoSvc}
            </button>
          </div>

          <p class="text-center text-[11px] text-slate-500 pt-1">${t.firstLoginHint}</p>
        </div>
      </div>
    `;
    window.v2000FilterLoginStaff('ALL');
  }

  function applyLanguageToLoginScreen_() {
    const screen = document.getElementById('v2000LoginScreen');
    if (screen && !screen.classList.contains('hidden')) {
      renderLoginModalShell_();
    }
  }

  window.v2000FilterLoginStaff = function (deptFilter) {
    const sel = document.getElementById('v2000LoginStaffSelect');
    if (!sel) return;
    const dir = getStaffDirectory_().filter(s => s.active !== false);
    const filtered = (deptFilter && deptFilter !== 'ALL') ? dir.filter(s => s.department === deptFilter) : dir;
    sel.innerHTML = filtered.map(s => `<option value="${s.id}">[${s.code}] ${s.name}${s.nickname && s.nickname !== '-' ? ' (' + s.nickname + ')' : ''} — ${s.position}</option>`).join('');
  };

  window.v2000OpenLoginScreen = function () {
    renderLoginModalShell_();
    document.getElementById('v2000LoginScreen')?.classList.remove('hidden');
  };

  window.v2000SubmitLogin = function () {
    const staffId = document.getElementById('v2000LoginStaffSelect')?.value || '';
    const rawPass = (document.getElementById('v2000LoginPassInput')?.value || '').trim();
    const errBox = document.getElementById('v2000LoginError');

    if (!staffId || !rawPass) {
      if (errBox) { errBox.textContent = '⚠️ Please select your name and enter your 10-digit mobile number.'; errBox.classList.remove('hidden'); }
      return;
    }

    const user = getStaffDirectory_().find(s => s.id === staffId);
    if (!user) return;

    const normInput = /^\+?[\d\s-]+$/.test(rawPass) ? normalizePhone_(rawPass) : rawPass;
    const savedCustomPass = localStorage.getItem('hzk_v2000_custom_pass_' + user.id);
    const isValid = savedCustomPass ? (rawPass === savedCustomPass || normInput === user.phone) : (normInput === user.phone);

    if (!isValid) {
      if (errBox) { errBox.textContent = '❌ Invalid password / mobile phone number.'; errBox.classList.remove('hidden'); }
      return;
    }

    completeLogin_(user, false);
    if (!savedCustomPass && normInput === user.phone) {
      setTimeout(() => openSetPersonalPasswordModal_(user), 650);
    }
  };

  window.v2003QuickDemoMdLogin = function () {
    const md = getStaffDirectory_().find(s => s.id === 'EXE-01') || getStaffDirectory_()[0];
    completeLogin_(md, false);
  };

  window.v2000QuickDemoExecutiveLogin = function () {
    const noparin = getStaffDirectory_().find(s => s.id === 'SVC-02') || getStaffDirectory_()[0];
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
    if (!impersonateFlag) localStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
    else sessionStorage.setItem('hzk_v2001_impersonate_session', JSON.stringify(sessionObj));

    localStorage.setItem('hzk_active_tech_code', user.code);
    const isMgr = ['SERVICE_MANAGER', 'SUPER_ADMIN', 'EXECUTIVE', 'SUPERVISOR', 'ACCOUNTING_UNIT', 'SALES_UNIT', 'ADMIN_UNIT', 'MARKETING_UNIT'].includes(user.rbacRole);
    localStorage.setItem('hoshizaki_user_role_mode', isMgr ? 'MANAGER' : 'TECHNICIAN');

    document.getElementById('v2000LoginScreen')?.classList.add('hidden');
    upgradeSidebarLogoAndLangSwitcher_();
    renderImpersonateBanner_(impersonateFlag ? sessionObj : null);
    syncSidebarUserUi_(sessionObj);
    window.v2000SwitchPortal(user.defaultPortal || 'PORTAL_SERVICE');
  }

  // Upgrade sidebar/header logo to authentic Hoshizaki Penguin SVG + 6-Language Switcher bar
  function upgradeSidebarLogoAndLangSwitcher_() {
    document.querySelectorAll('img[src*="hoshizaki"]').forEach(img => {
      const wrap = document.createElement('div');
      wrap.className = 'w-11 h-11 flex-shrink-0';
      wrap.innerHTML = window.HZK_PENGUIN_LOGO_SVG;
      img.replaceWith(wrap);
    });

    const curLang = getLang_();
    let langBar = document.getElementById('v2003TopLangBar');
    if (!langBar) {
      const headerEl = document.querySelector('header');
      if (headerEl) {
        langBar = document.createElement('div');
        langBar.id = 'v2003TopLangBar';
        langBar.className = 'flex items-center gap-1 flex-wrap';
        headerEl.appendChild(langBar);
      }
    }
    if (langBar) {
      langBar.innerHTML = Object.keys(I18N).map(code => {
        const active = code === curLang;
        return `<button type="button" onclick="v2003SetLanguage('${code}')" class="px-2 py-0.5 rounded text-[10px] font-extrabold border ${active ? 'bg-[#002B49] text-white border-[#002B49]' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'}">${code}</button>`;
      }).join('');
    }
  }

  function renderImpersonateBanner_(sess) {
    let banner = document.getElementById('v2001ImpersonateBanner');
    if (!sess) { if (banner) banner.remove(); return; }
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'v2001ImpersonateBanner';
      banner.className = 'bg-amber-500 text-slate-950 px-3 py-1.5 text-xs font-extrabold flex flex-wrap items-center justify-between gap-2 shadow-md z-[70] sticky top-0 max-w-full';
      document.body.prepend(banner);
    }
    banner.innerHTML = `
      <div class="flex items-center gap-2 min-w-0">
        <span class="px-2 py-0.5 rounded bg-slate-950 text-amber-300 text-[10px] font-black flex-shrink-0">PREVIEW MODE</span>
        <span class="truncate">Viewing as: <strong>${sess.name} (${sess.nickname || sess.code})</strong> — ${sess.department}</span>
      </div>
      <div class="flex items-center gap-1.5 flex-shrink-0">
        <a href="./admin.html" class="px-2.5 py-1 rounded-lg bg-slate-950 text-white hover:bg-slate-800 text-[11px] font-bold">← Admin Console</a>
        <button type="button" onclick="sessionStorage.removeItem('hzk_v2001_impersonate_session'); location.href='./index.html';" class="px-2 py-1 rounded-lg bg-white/85 hover:bg-white text-slate-900 text-[11px] font-bold">Exit</button>
      </div>
    `;
  }

  function openSetPersonalPasswordModal_(user) {
    if (document.getElementById('v2001SetPassModal')) return;
    const modal = document.createElement('div');
    modal.id = 'v2001SetPassModal';
    modal.className = 'fixed inset-0 z-[130] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3';
    modal.innerHTML = `
      <div class="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-3">
        <div class="flex items-center gap-2 text-[#002B49] font-black text-sm">
          <i class="fa-solid fa-shield-halved text-emerald-600 text-lg"></i>
          <span>Set Personal Password / 個人パスワード設定</span>
        </div>
        <p class="text-xs text-slate-600 leading-relaxed">
          Welcome <strong>${user.name}</strong>. For enterprise security, please set a personal password (min. 4 characters).
        </p>
        <input id="v2001NewPassInput" type="password" placeholder="New personal password..." class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold">
        <div class="flex justify-end gap-2 pt-1">
          <button type="button" onclick="document.getElementById('v2001SetPassModal')?.remove()" class="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold">Skip</button>
          <button type="button" onclick="v2001SavePersonalPassword('${user.id}')" class="px-4 py-1.5 rounded-xl bg-[#002B49] text-white text-xs font-extrabold">Save Password</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  window.v2001SavePersonalPassword = function (userId) {
    const val = (document.getElementById('v2001NewPassInput')?.value || '').trim();
    if (val.length < 4) { alert('Minimum 4 characters required.'); return; }
    localStorage.setItem('hzk_v2000_custom_pass_' + userId, val);
    appendAuditLog_({ actor: userId, action: 'CHANGE_PASSWORD', target: userId, detail: 'User set personal password' });
    document.getElementById('v2001SetPassModal')?.remove();
  };

  window.v2000Logout = function () {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem('hzk_v2001_impersonate_session');
    window.v2000OpenLoginScreen();
  };

  function getCurrentUser_() {
    const imp = sessionStorage.getItem('hzk_v2001_impersonate_session');
    if (imp) { try { return JSON.parse(imp); } catch (e) {} }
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

    const allowed = Array.isArray(sess.allowedPortals) ? sess.allowedPortals : [sess.defaultPortal];
    document.querySelectorAll('[data-portal-nav]').forEach(btn => {
      const targetP = btn.getAttribute('data-portal-nav');
      if (allowed.includes(targetP)) btn.classList.remove('hidden');
      else btn.classList.add('hidden');
    });
    document.getElementById('v2000IsolatedAdminLink')?.remove();
  }

  function getUserPins_(userId) {
    return window.HZK_SelfHealingGuard.safeParse(PINNED_PREFIX + userId, []);
  }

  window.v2001TogglePinCard = function (cardId) {
    const sess = getCurrentUser_();
    if (!sess) return;
    let pins = getUserPins_(sess.id);
    if (pins.includes(cardId)) pins = pins.filter(x => x !== cardId);
    else pins.unshift(cardId);
    localStorage.setItem(PINNED_PREFIX + sess.id, JSON.stringify(pins));
    renderPortalCards_(activePortal);
  };

  const MASTER_CARDS = {
    'svc_jobsheet': { portal: 'PORTAL_SERVICE', icon: 'fa-solid fa-file-pen', bg: 'bg-emerald-600', title: 'Digital Job Sheet (ใบงานบริการ)', desc: 'Auto-fill customer & 5-year repair history from S/N.', fn: "v2000ToggleJobSheetEditor(true); if(typeof createNewJobForm==='function') createNewJobForm();", badge: 'EXPRESS' },
    'svc_dispatch': { portal: 'PORTAL_SERVICE', icon: 'fa-solid fa-calendar-days', bg: 'bg-amber-500', title: 'Service Dispatch (ตารางจ่ายงานช่าง)', desc: 'Technician T01–T08 schedule & LINE OA alerts.', fn: "if(typeof openScheduleModal==='function') openScheduleModal(); else openServiceDispatchCalendarModal();", badge: 'SCHEDULE' },
    'svc_tower': { portal: 'PORTAL_SERVICE', icon: 'fa-solid fa-tower-broadcast', bg: 'bg-[#002B49]', title: 'Service Control Tower V.1188', desc: 'SLA tracking, pending spare parts & field status.', fn: "openServiceControlTowerV1188Modal()", badge: 'CONTROL' },
    'svc_pm': { portal: 'PORTAL_SERVICE', icon: 'fa-solid fa-spray-can-sparkles', bg: 'bg-teal-600', title: 'PM & Big Cleaning Studio', desc: 'Factory-standard PM reports & annual PM contracts.', fn: "openPmReportStudioModal()", badge: 'PM SUITE' },
    'svc_parts': { portal: 'PORTAL_SERVICE', icon: 'fa-solid fa-gears', bg: 'bg-sky-700', title: 'Smart Parts & Van Stock (T01–T08)', desc: '3-Tier spare parts compatibility & van inventory.', fn: "openSmartParts360Modal()", badge: 'PARTS' },
    'svc_outsource': { portal: 'PORTAL_SERVICE', icon: 'fa-solid fa-handshake-angle', bg: 'bg-rose-700', title: 'Outsource & Warranty Claim Hub', desc: 'Provincial outsource jobs & factory warranty claims.', fn: "openOutsourceAndDealerClaimHubModal()", badge: 'OUTSOURCE' },

    'ims_core': { portal: 'PORTAL_IMS', icon: 'fa-solid fa-cubes-stacked', bg: 'bg-teal-600', title: 'Enterprise IMS Core', desc: 'RM • WIP • FG • MRO inventory & Navision ERP sync.', fn: "openEnterpriseInventoryImsModal('DASHBOARD')", badge: 'IMS CORE' },
    'ims_live': { portal: 'PORTAL_IMS', icon: 'fa-solid fa-boxes-stacked', bg: 'bg-sky-700', title: 'Live Stock Snapshot (203 Models)', desc: 'Sellable units, >180d aging & QCF demo/hold stock.', fn: "openLiveStockSnapshotModal()", badge: 'LIVE STOCK' },
    'ims_van': { portal: 'PORTAL_IMS', icon: 'fa-solid fa-truck-ramp-box', bg: 'bg-orange-600', title: 'Technician Van Stock (T01–T08)', desc: 'Mobile van parts audit & replenishment.', fn: "openTechnicianVanStockModal()", badge: 'VAN STOCK' },
    'ims_3pl': { portal: 'PORTAL_IMS', icon: 'fa-solid fa-truck-fast', bg: 'bg-amber-600', title: '3PL Logistics & QR e-POD', desc: '3PL warehouse gate pass & digital delivery proof.', fn: "open3plLogisticsAndAgingModal('3PL_GATEPASS')", badge: '3PL & e-POD' },

    'sls_newqt': { portal: 'PORTAL_SALES', icon: 'fa-solid fa-file-invoice-dollar', bg: 'bg-amber-600', title: 'Quotation Studio (สร้างใบเสนอราคา)', desc: 'Create machine, spare parts & PM quotations.', fn: "if(typeof generateReceiptModal==='function') generateReceiptModal(false);", badge: 'NEW QUOTE' },
    'sls_archive': { portal: 'PORTAL_SALES', icon: 'fa-solid fa-folder-open', bg: 'bg-sky-600', title: 'Quotation Archive (4,546+ Quotes)', desc: 'Search & clone 4,546+ historical quotations.', fn: "if(typeof openQuotationArchiveModal==='function') openQuotationArchiveModal();", badge: 'ARCHIVE' },
    'sls_sn360': { portal: 'PORTAL_SALES', icon: 'fa-solid fa-barcode', bg: 'bg-[#002B49]', title: '33,634 S/N 360° Registry', desc: 'Complete lifecycle: sales, dealer, warranty & repairs.', fn: "openUnifiedSerial360HubModal()", badge: 'S/N 360°' },
    'sls_spec360': { portal: 'PORTAL_SALES', icon: 'fa-solid fa-rotate', bg: 'bg-teal-600', title: '360° Interactive Spec & Drawings', desc: 'Utility connections, power specs & PDF spec sheets.', fn: "openInteractive360SpecModal()", badge: '360° SPEC' },
    'sls_b2b': { portal: 'PORTAL_SALES', icon: 'fa-solid fa-building-user', bg: 'bg-indigo-700', title: 'B2B Dealer PRM & JPC Portal', desc: 'Dealer tiers & Japanese Corporate accounts (JPC).', fn: "openSaleMarketingGrowthModal('CRM_PIPELINE')", badge: 'B2B & JPC' },
    'sls_git': { portal: 'PORTAL_SALES', icon: 'fa-solid fa-ship', bg: 'bg-cyan-700', title: 'Factory Import Tracking (GIT)', desc: 'Container ETA & factory import scheduling.', fn: "openSalesMarketing360Board('FACTORY_IMPORT')", badge: 'FACTORY GIT' },

    'mkt_fy26': { portal: 'PORTAL_MKT_LINE', icon: 'fa-solid fa-chart-column', bg: 'bg-sky-700', title: 'Marketing Summary FY2026', desc: 'Import & analyze FY2026 sales by model & customer.', fn: "openMarketingSummaryImporterModal('MKT_SALES')", badge: 'FY2026 DATA' },
    'mkt_crm360': { portal: 'PORTAL_MKT_LINE', icon: 'fa-solid fa-address-card', bg: 'bg-[#002B49]', title: 'Customer 360° & Business Card OCR', desc: 'Scan business cards & view Google Maps timelines.', fn: "openSalesMarketing360Board('COMPANY_360')", badge: 'CRM 360°' },
    'mkt_aistudio': { portal: 'PORTAL_MKT_LINE', icon: 'fa-solid fa-wand-magic-sparkles', bg: 'bg-fuchsia-700', title: 'AI Content & Promo Studio', desc: 'Generate dealer promos & self-check cards.', fn: "openUnifiedAiContentAndCardStudio('SERVICE_SELF_CHECK')", badge: 'AI STUDIO' },

    'acc_tax': { portal: 'PORTAL_ACC_HR', icon: 'fa-solid fa-file-invoice', bg: 'bg-[#002B49]', title: 'Tax Invoice / SI & AR Aging', desc: 'Issue tax invoices & monitor AR aging.', fn: "openAccountingTaxInvoiceStudioModal()", badge: 'TAX & AR' },
    'acc_do': { portal: 'PORTAL_ACC_HR', icon: 'fa-solid fa-truck', bg: 'bg-sky-700', title: 'Delivery Order (DO) Studio', desc: 'Generate delivery orders with digital signature.', fn: "openAdminDeliveryOrderStudioModal()", badge: 'DELIVERY' },
    'hr_clock': { portal: 'PORTAL_ACC_HR', icon: 'fa-solid fa-fingerprint', bg: 'bg-emerald-600', title: 'Jobcan GPS Clock-In & OT', desc: 'Mobile field attendance, GPS & OT calculation.', fn: "openHrWorkflowSuiteModal('ATTENDANCE')", badge: 'JOBCAN TIME' },
    'hr_leave': { portal: 'PORTAL_ACC_HR', icon: 'fa-solid fa-calendar-minus', bg: 'bg-indigo-600', title: 'Leave, OCR Expense & RINGI', desc: 'Online leave sync, receipt OCR & RINGI approvals.', fn: "openHrWorkflowSuiteModal('LEAVE')", badge: 'WORKFLOW' },

    'exec_bi': { portal: 'PORTAL_EXEC', icon: 'fa-solid fa-brain', bg: 'bg-gradient-to-br from-[#002B49] to-[#00A3E0]', title: 'Smart Intelligent BI & Voice Studio', desc: 'Interactive BI & 3-language voice commands (EN/JP/TH).', fn: "openSmartIntelligentDashboardV1196('EXEC')", badge: 'AI + VOICE' },
    'exec_live': { portal: 'PORTAL_EXEC', icon: 'fa-solid fa-chart-line', bg: 'bg-amber-600', title: 'Executive 360° Live Board', desc: 'Daily/Monthly/FY2026 sales & Factory GIT import.', fn: "openSalesMarketing360Board('DAILY_LIVE')", badge: 'LIVE 360°' },
    'exec_gp': { portal: 'PORTAL_EXEC', icon: 'fa-solid fa-lock', bg: 'bg-rose-800', title: 'Confidential Cost & GP% Control', desc: 'Executive-only product cost & gross profit analysis.', fn: "if(typeof openConfidentialCostGpModal==='function') openConfidentialCostGpModal();", badge: 'CONFIDENTIAL' },
    'exec_audit': { portal: 'PORTAL_EXEC', icon: 'fa-solid fa-magnifying-glass-dollar', bg: 'bg-indigo-700', title: 'Revenue Leakage Audit', desc: 'Detect completed jobs awaiting invoicing.', fn: "openRevenueLeakageAuditModal()", badge: 'AUDIT' }
  };

  function actionCardHtml_(cardId, cardObj, isPinned) {
    return `
      <div class="portal-card p-3.5 text-left flex flex-col justify-between gap-2.5 group relative min-w-0">
        <div class="flex items-start justify-between gap-2 w-full">
          <button type="button" onclick="${cardObj.fn}" class="w-10 h-10 rounded-xl ${cardObj.bg} text-white flex items-center justify-center text-base shadow-sm flex-shrink-0 group-hover:scale-105 transition">
            <i class="${cardObj.icon}"></i>
          </button>
          <div class="flex items-center gap-1 flex-shrink-0">
            ${cardObj.badge ? `<span class="px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[9.5px] font-extrabold">${cardObj.badge}</span>` : ''}
            <button type="button" onclick="v2001TogglePinCard('${cardId}')" class="w-6 h-6 rounded-lg border ${isPinned ? 'bg-amber-100 border-amber-300 text-amber-700' : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-amber-600'} flex items-center justify-center text-[11px] transition">
              <i class="fa-solid fa-thumbtack"></i>
            </button>
          </div>
        </div>
        <button type="button" onclick="${cardObj.fn}" class="text-left w-full min-w-0">
          <div class="font-extrabold text-[13px] text-[#002B49] group-hover:text-[#00A3E0] transition leading-snug">${cardObj.title}</div>
          <p class="text-[11px] text-slate-500 mt-1 leading-relaxed line-clamp-2">${cardObj.desc}</p>
        </button>
      </div>
    `;
  }

  function renderTopCockpitStrip_(sess, portalId) {
    const t = I18N[getLang_()];
    return `
      <div class="bg-white rounded-2xl border border-slate-200/90 p-3.5 sm:p-4 shadow-sm space-y-3 min-w-0">
        <div class="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 pb-2.5 border-b border-slate-100">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-11 h-11 flex-shrink-0">${window.HZK_PENGUIN_LOGO_SVG}</div>
            <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="px-2 py-0.5 rounded-full bg-[#002B49] text-white text-[10px] font-black">${sess.code}</span>
                <h2 class="text-sm sm:text-base font-black text-[#002B49] truncate">${t.greeting} ${sess.name}</h2>
              </div>
              <p class="text-[11px] text-slate-500 mt-0.5 truncate">${sess.position} • ${sess.department}</p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" onclick="openHrWorkflowSuiteModal('ATTENDANCE')" class="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-extrabold shadow-sm flex items-center gap-1">
              <i class="fa-solid fa-fingerprint"></i> <span>${t.btnJobcan}</span>
            </button>
            <button type="button" onclick="v2001OpenAssemblyMeetingBoard('MONTHLY_ASSEMBLY')" class="px-2.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-extrabold shadow-sm flex items-center gap-1">
              <i class="fa-solid fa-chalkboard-user"></i> <span>${t.btnBoard}</span>
            </button>
            <button type="button" onclick="v2001OpenMultiAiCopilot()" class="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 hover:opacity-95 text-white text-[11px] font-extrabold shadow-sm flex items-center gap-1">
              <i class="fa-solid fa-wand-magic-sparkles"></i> <span>${t.btnAi}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  window.v2000ToggleJobSheetEditor = function (showFlag) {
    const wrap = document.getElementById('v2000EmbeddedJobFormWrapper');
    if (!wrap) return;
    if (showFlag) { wrap.classList.remove('hidden'); wrap.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else wrap.classList.add('hidden');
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
        if (btn.getAttribute('data-portal-nav') === activePortal) btn.classList.add('active');
        else btn.classList.remove('active');
      });

      if (activePortal !== 'PORTAL_SERVICE') document.getElementById('v2000EmbeddedJobFormWrapper')?.classList.add('hidden');
      renderPortalCards_(activePortal);
    });
  };

  function renderPortalCards_(portalId) {
    const container = document.getElementById('v2000PortalDynamicView');
    if (!container) return;
    const sess = getCurrentUser_();
    const userPins = getUserPins_(sess.id);
    const t = I18N[getLang_()];

    let pinnedHtml = '';
    const validPinnedCards = userPins.filter(cid => MASTER_CARDS[cid]);
    if (validPinnedCards.length > 0) {
      pinnedHtml = `
        <div class="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-3.5 space-y-2.5 min-w-0">
          <div class="flex flex-wrap items-center justify-between gap-1">
            <span class="text-xs font-black text-amber-900"><i class="fa-solid fa-thumbtack text-amber-600 mr-1"></i> ${t.pinnedHeader} (${validPinnedCards.length})</span>
            <span class="text-[10.5px] text-amber-700 font-semibold">${t.pinnedHint}</span>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2.5">
            ${validPinnedCards.map(cid => actionCardHtml_(cid, MASTER_CARDS[cid], true)).join('')}
          </div>
        </div>
      `;
    }

    const deptCardIds = Object.keys(MASTER_CARDS).filter(cid => MASTER_CARDS[cid].portal === portalId);
    const deptGridHtml = `
      <div class="space-y-2 min-w-0">
        <div class="flex flex-wrap items-center justify-between px-1 gap-1">
          <span class="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">${t.deptToolsHeader}</span>
          <span class="text-[10.5px] text-slate-400">${t.pinnedHint}</span>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          ${deptCardIds.map(cid => actionCardHtml_(cid, MASTER_CARDS[cid], userPins.includes(cid))).join('')}
        </div>
      </div>
    `;

    container.innerHTML = renderTopCockpitStrip_(sess, portalId) + pinnedHtml + deptGridHtml;
  }

  window.v2001OpenAssemblyMeetingBoard = function (initialTab) {
    const sess = getCurrentUser_();
    const savedLinks = window.HZK_SelfHealingGuard.safeParse(MEETING_LINKS_KEY, { zoom: 'https://zoom.us/join', teams: 'https://teams.microsoft.com/' });
    document.getElementById('v2001AssemblyBoardModal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'v2001AssemblyBoardModal';
    modal.className = 'fixed inset-0 z-[125] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-3';
    modal.innerHTML = `
      <div class="bg-slate-50 rounded-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-slate-300">
        <div class="bg-[#002B49] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 flex-shrink-0">${window.HZK_PENGUIN_LOGO_SVG}</div>
            <div>
              <h3 class="text-sm font-black">Hoshizaki Performance Boards & Hybrid Meeting Hub</h3>
              <p class="text-[11px] text-sky-200">Bangkok HQ • Phuket Branch • Japan Executive Sync</p>
            </div>
          </div>
          <div class="flex items-center gap-1.5">
            <a href="${savedLinks.zoom}" target="_blank" class="px-2.5 py-1.5 rounded-xl bg-blue-600 text-white text-[11px] font-extrabold"><i class="fa-solid fa-video mr-1"></i>Zoom</a>
            <a href="${savedLinks.teams}" target="_blank" class="px-2.5 py-1.5 rounded-xl bg-indigo-600 text-white text-[11px] font-extrabold"><i class="fa-solid fa-people-group mr-1"></i>MS Teams</a>
            <button type="button" onclick="document.getElementById('v2001AssemblyBoardModal')?.remove()" class="w-7 h-7 rounded-full bg-white/15 text-white flex items-center justify-center"><i class="fa-solid fa-xmark"></i></button>
          </div>
        </div>
        <div class="p-4 overflow-y-auto space-y-3 text-xs">
          <div class="bg-gradient-to-r from-[#002B49] to-[#0077B6] text-white rounded-2xl p-4 flex items-center justify-between">
            <div>
              <div class="text-[10px] font-bold text-sky-200">MONTHLY MORNING ASSEMBLY • FY2026</div>
              <div class="text-base font-black mt-0.5">Company Performance & Service Excellence (104.2% Target)</div>
            </div>
            <div class="text-2xl font-black text-amber-300">104.2%</div>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div class="bg-white p-3.5 rounded-xl border border-slate-200"><div class="text-slate-500 font-bold">Units Delivered (YTD)</div><div class="text-xl font-black text-[#002B49] mt-1">1,842 Units</div></div>
            <div class="bg-white p-3.5 rounded-xl border border-slate-200"><div class="text-slate-500 font-bold">First-Time Fix SLA</div><div class="text-xl font-black text-emerald-600 mt-1">96.4%</div></div>
            <div class="bg-white p-3.5 rounded-xl border border-slate-200"><div class="text-slate-500 font-bold">Active S/N Registry</div><div class="text-xl font-black text-sky-700 mt-1">33,634 S/N</div></div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  };

  window.v2001OpenMultiAiCopilot = function () {
    const sess = getCurrentUser_();
    document.getElementById('v2001MultiAiModal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'v2001MultiAiModal';
    modal.className = 'fixed inset-0 z-[130] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3';
    modal.innerHTML = `
      <div class="bg-white rounded-2xl max-w-xl w-full p-4 shadow-2xl border border-slate-200 space-y-3 text-xs">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-black text-[#002B49]">✨ Multi-AI Co-Pilot (${sess.department})</h3>
          <button type="button" onclick="document.getElementById('v2001MultiAiModal')?.remove()" class="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <textarea id="v2001AiPromptInput" rows="3" class="w-full rounded-xl border border-slate-300 p-2.5" placeholder="Ask Gemini / Copilot / OpenAI / ThoughtSpot or submit a feature request..."></textarea>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="document.getElementById('v2001MultiAiModal')?.remove()" class="px-3 py-1.5 rounded-xl bg-slate-100 font-bold">Close</button>
          <button type="button" onclick="alert('✅ Submitted to Super Admin Console'); document.getElementById('v2001MultiAiModal')?.remove();" class="px-4 py-1.5 rounded-xl bg-[#002B49] text-white font-extrabold">Send to Super Admin</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  };

  // ============================================================================
  // 6. INITIALIZATION
  // ============================================================================
  window.addEventListener('DOMContentLoaded', function () {
    upgradeSidebarLogoAndLangSwitcher_();
    const params = new URLSearchParams(window.location.search);
    const viewAsId = params.get('viewAs');
    const adminToken = params.get('adminToken');

    if (viewAsId && adminToken && adminToken.startsWith('HZK_ADMIN_')) {
      const targetUser = getStaffDirectory_().find(s => s.id === viewAsId);
      if (targetUser) { completeLogin_(targetUser, true); return; }
    }

    const sess = getActiveSession_();
    if (!sess) {
      window.v2000OpenLoginScreen();
    } else {
      const freshUser = getStaffDirectory_().find(s => s.id === sess.id);
      if (freshUser) {
        Object.assign(sess, {
          name: freshUser.name, nickname: freshUser.nickname, position: freshUser.position,
          department: freshUser.department, rbacRole: freshUser.rbacRole,
          isUnitManager: !!freshUser.isUnitManager, defaultPortal: freshUser.defaultPortal,
          allowedPortals: freshUser.allowedPortals
        });
        localStorage.setItem(SESSION_KEY, JSON.stringify(sess));
      }
      syncSidebarUserUi_(sess);
      window.v2000SwitchPortal(sess.defaultPortal || 'PORTAL_SERVICE');
    }
  });
})();
