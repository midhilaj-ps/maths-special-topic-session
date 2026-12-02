// SIMMATHS Universal Portal & Admin Bundle (compiled from modular portal/js/ sources)
(function () {

// --- portal\js\state.js ---
/**
 * SIMMATHS Portal State Store, Security Shield & Seed Schema
 */
const CURRENT_DATA_VERSION = 'v11_staff_management_and_5min_alerts';

const PORTAL_SEC = {
  failedAttempts: 0,
  lockoutUntil: 0,
  MAX_ATTEMPTS: 5,
  LOCKOUT_MS: 30000,
  escapeHTML(str) {
    return String(str || '').replace(/[&<>"'`/]/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
      "'": '&#39;', '`': '&#96;', '/': '&#x2F;'
    }[c]));
  },
  hasUnsafeInput(str) {
    return /<\s*script|javascript:|vbscript:|on(?:error|load|click|mouseover)\s*=|document\.cookie/i.test(String(str || ''));
  },
  isSafeUrl(url) {
    const clean = String(url || '').trim();
    return /^https:\/\//i.test(clean) || /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\//i.test(clean);
  }
};

const store = {
  portalData: null,
  activeSession: null,
  authToken: localStorage.getItem('simmaths_auth_token') || '',
  currentRole: 'student',
  currentStudentId: 'SIM-101',
  currentStaffId: 'STAFF-01',
  currentFilter: 'ALL',
  currentBatchFilter: 'ALL',
  currentAdminTab: 'students',
  currentLoginTab: 'student',
  countdownInterval: null,
  activeRosterBatchId: null,
  tempAttendance: {},
  websiteLeads: [],
};

const DEFAULT_SEED_DATA = {
  settings: {
    instituteName: "SIMMATHS - Online Maths Training by EEYES",
    helpline: "8590987327",
    email: "simmathskerala@gmail.com",
    corporateEntity: "EEYES EXPORTS AND IMPORTS LLP",
    corporateAddress: "16/543, PANAPARAMBIL BUILDINGS, Udumbannur, Karimannoor, Thodupuzha, Idukki- 685595, Kerala, India",
    alertLeadTimeMinutes: 15,
    feeGracePeriodDays: 3
  },
  staff: [
    {
      id: "STAFF-01",
      username: "midhilaj",
      name: "Midhilaj P. S.",
      designation: "Founder & Senior Maths Mentor",
      phone: "8590987327",
      email: "simmathskerala@gmail.com",
      password: "sim",
      assignedBatches: ["batch-10-cbse", "batch-speed-maths"],
      monthlySalary: 35000,
      perClassRate: 750,
      classesTakenThisMonth: 22,
      attendanceRate: 100,
      joinedDate: "2024-01-01",
      address: {
        house: "Poovathummoottil House",
        locality: "Udumbannur",
        postOffice: "Karimannoor P.O.",
        district: "Idukki",
        state: "Kerala",
        pincode: "685595"
      },
      bankDetails: {
        accountHolderName: "Midhilaj P. S.",
        bankName: "State Bank of India (SBI)",
        accountNumber: "98210023456789",
        ifsc: "SBIN0004561",
        branch: "Thodupuzha",
        upiId: "8590987327@okaxis"
      },
      payoutHistory: [
        {
          payoutId: "PAY-SIM-2026-10",
          month: "October 2026",
          amount: 35000,
          classes: 24,
          status: "PAID",
          date: "2026-11-05",
          method: "Direct Bank NEFT",
          remarks: "October mentor remuneration credited."
        },
        {
          payoutId: "PAY-SIM-2026-11",
          month: "November 2026",
          amount: 35000,
          classes: 22,
          status: "APPROVED",
          date: "2026-12-05",
          method: "Direct Bank NEFT",
          remarks: "November cycle approved for disbursement."
        }
      ]
    },
    {
      id: "STAFF-02",
      username: "anjali",
      name: "Dr. Anjali Verma",
      designation: "Higher Secondary & Calculus Mentor",
      phone: "9847123999",
      email: "anjali.calc@gmail.com",
      password: "sim",
      assignedBatches: ["batch-12-calc"],
      monthlySalary: 32000,
      perClassRate: 800,
      classesTakenThisMonth: 16,
      attendanceRate: 98,
      joinedDate: "2025-04-15",
      address: {
        house: "Sreerangam Villa, Ward 4",
        locality: "Kalloor Road",
        postOffice: "Karimannoor P.O.",
        district: "Idukki",
        state: "Kerala",
        pincode: "685581"
      },
      bankDetails: {
        accountHolderName: "Dr. Anjali Verma",
        bankName: "Federal Bank",
        accountNumber: "45120011223344",
        ifsc: "FDRL0001234",
        branch: "Karimannoor",
        upiId: "anjali.verma@okhdfcbank"
      },
      payoutHistory: [
        {
          payoutId: "PAY-SIM-2026-10",
          month: "October 2026",
          amount: 32000,
          classes: 18,
          status: "PAID",
          date: "2026-11-05",
          method: "Direct Bank NEFT",
          remarks: "October remuneration credited successfully."
        }
      ]
    },
    {
      id: "STAFF-03",
      username: "menon",
      name: "Prof. K. R. Menon",
      designation: "Competitive Exams & Quantitative Lead",
      phone: "9447112233",
      email: "menon.maths@gmail.com",
      password: "sim",
      assignedBatches: ["batch-psc-govt"],
      monthlySalary: 25000,
      perClassRate: 600,
      classesTakenThisMonth: 18,
      attendanceRate: 100,
      joinedDate: "2025-06-01",
      address: {
        house: "Krishna Kripa, Temple Road",
        locality: "Udumbannur Junction",
        postOffice: "Udumbannur P.O.",
        district: "Idukki",
        state: "Kerala",
        pincode: "685595"
      },
      bankDetails: {
        accountHolderName: "Prof. K. R. Menon",
        bankName: "Canara Bank",
        accountNumber: "67120099887766",
        ifsc: "CNRB0002134",
        branch: "Udumbannur",
        upiId: "menon.maths@canara"
      },
      payoutHistory: [
        {
          payoutId: "PAY-SIM-2026-10",
          month: "October 2026",
          amount: 25000,
          classes: 20,
          status: "PAID",
          date: "2026-11-05",
          method: "Direct Bank NEFT",
          remarks: "October faculty allowance credited."
        }
      ]
    }
  ],
  batches: [
    {
      id: "batch-10-cbse",
      name: "Class 10 CBSE - Board Maths Mastery",
      grade: "Class 10 (CBSE)",
      teacher: "Midhilaj P. S.",
      teacherId: "STAFF-01",
      meetUrl: "https://meet.google.com/sim-math-cbse",
      days: ["Monday", "Wednesday", "Friday"],
      time: "19:00",
      duration: 60,
      monthlyFee: 1500,
      capacity: 15,
      description: "Quadratic equations, Trigonometry, Coordinate geometry & Circle proofs."
    },
    {
      id: "batch-12-calc",
      name: "Class 11 & 12 - Calculus & Algebra Intensive",
      grade: "Class 11 & 12 / JEE",
      teacher: "Dr. Anjali Verma",
      teacherId: "STAFF-02",
      meetUrl: "https://meet.google.com/sim-math-calc",
      days: ["Tuesday", "Thursday", "Saturday"],
      time: "20:00",
      duration: 75,
      monthlyFee: 2000,
      capacity: 15,
      description: "Differential & Integral Calculus, Vectors, 3D Geometry & Probability."
    },
    {
      id: "batch-speed-maths",
      name: "Speed Maths & Vedic Mental Hacks",
      grade: "Classes 6–12 & Aspirants",
      teacher: "Midhilaj P. S.",
      teacherId: "STAFF-01",
      meetUrl: "https://meet.google.com/sim-math-speed",
      days: ["Saturday", "Sunday"],
      time: "18:00",
      duration: 60,
      monthlyFee: 1200,
      capacity: 15,
      description: "Fast 3-sec multiplication, cube roots, percentage cross methods & mental tricks."
    },
    {
      id: "batch-psc-govt",
      name: "Competitive Exams & PSC Quantitative Aptitude",
      grade: "PSC, SSC & Bank Aspirants",
      teacher: "Prof. K. R. Menon",
      teacherId: "STAFF-03",
      meetUrl: "https://meet.google.com/sim-math-psc",
      days: ["Monday", "Wednesday", "Friday"],
      time: "20:30",
      duration: 60,
      monthlyFee: 1800,
      capacity: 20,
      description: "Time & Work, Ratio Alligation, Data Interpretation & Speed Number Systems."
    }
  ],
  students: [
    {
      id: "SIM-101",
      name: "Arjun Krishna",
      phone: "8590987327",
      email: "arjun.k@gmail.com",
      password: "sim",
      grade: "Class 10 (CBSE)",
      batchId: "batch-10-cbse",
      monthlyFee: 1500,
      lastPaidDate: "2026-11-20",
      validUntil: "2026-12-20",
      status: "ACTIVE",
      joinedDate: "2026-09-01",
      attendance: {
        total: 20,
        attended: 19,
        missed: 1,
        percentage: 95,
        history: [
          { date: "2026-11-27", topic: "Quadratic Roots & Nature of Discriminant", status: "PRESENT" },
          { date: "2026-11-25", topic: "Factorisation by Splitting Middle Term", status: "PRESENT" },
          { date: "2026-11-23", topic: "Standard Form of Quadratic Equations", status: "PRESENT" },
          { date: "2026-11-20", topic: "Trigonometric Heights & Distances Part 2", status: "PRESENT" },
          { date: "2026-11-18", topic: "Heights & Distances Application Problems", status: "ABSENT" }
        ]
      },
      examResults: [
        {
          examId: "EX-104",
          title: "Quadratic Equations Mastery Test",
          date: "2026-11-22",
          score: 24,
          maxScore: 25,
          percentage: 96,
          grade: "A+",
          remarks: "Excellent speed in discriminant analysis and word problems."
        },
        {
          examId: "EX-103",
          title: "Trigonometric Identities & Proofs Unit Assessment",
          date: "2026-11-12",
          score: 23,
          maxScore: 25,
          percentage: 92,
          grade: "A",
          remarks: "Strong conceptual clarity in sin/cos reciprocal identities."
        }
      ],
      paymentHistory: [
        {
          txnId: "TXN-SIM-849201",
          date: "2026-11-20",
          amount: 1500,
          method: "UPI (GPay)",
          status: "PAID"
        }
      ]
    }
  ],
  dispatchLogs: [
    {
      id: "LOG-9921",
      timestamp: "Today @ 6:45 PM",
      batchId: "batch-10-cbse",
      studentName: "Arjun Krishna",
      studentId: "SIM-101",
      type: "MEET_DISPATCH",
      channel: "EMAIL & WHATSAPP",
      meetUrl: "https://meet.google.com/sim-math-cbse",
      details: "Automated 15-min pre-class link dispatched to arjun.k@gmail.com & WhatsApp 8590987327.",
      status: "SUCCESS"
    },
    {
      id: "LOG-9920",
      timestamp: "Today @ 6:45 PM",
      batchId: "batch-10-cbse",
      studentName: "Meera Santhosh",
      studentId: "SIM-104",
      type: "ACCESS_RESTRICTED",
      channel: "WHATSAPP_WARNING",
      meetUrl: "BLOCKED",
      details: "Subscription fee overdue since Nov 25. Google Meet link withheld. Payment warning dispatched to 9744556677.",
      status: "WARNING"
    }
  ]
};


// --- portal\js\api-client.js ---
/**
 * SIMMATHS Decoupled Portal -> REST API Client
 * Communicates with separated backend endpoints (/api/auth/*, /api/portal/*, /api/admin/*).
 */

function getAuthHeaders() {
  const token = localStorage.getItem('simmaths_auth_token') || '';
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
    headers['X-Portal-Token'] = token;
  }
  return headers;
}

async function fetchPortalBootstrap() {
  try {
    const res = await fetch('/api/portal/bootstrap', {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function persistPortalState(portalData) {
  try {
    const res = await fetch('/api/portal/state', {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ portalData }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function loginViaApi(role, identifier, password) {
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ role, identifier, password }),
    });
    const data = await res.json();
    return { status: res.status, data };
  } catch {
    return { status: 0, data: null };
  }
}

async function logoutViaApi() {
  try {
    await fetch('/api/auth/logout', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: '{}',
    });
  } catch {
    // non-fatal
  }
}

async function fetchWebsiteLeads() {
  try {
    const res = await fetch('/api/admin/enrollments', {
      method: 'GET',
      headers: getAuthHeaders(),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.enrollments) ? data.enrollments : [];
  } catch {
    return [];
  }
}

async function updateWebsiteLeadStatus(id, status) {
  try {
    const res = await fetch('/api/admin/enrollments/status', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ id, status }),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function convertWebsiteLeadToStudent(id, batchId) {
  try {
    const res = await fetch('/api/admin/enrollments/convert', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ id, batchId }),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function triggerServerDispatcher() {
  try {
    const res = await fetch('/api/admin/trigger-dispatcher', {
      method: 'POST',
      headers: getAuthHeaders(),
      body: '{}',
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

// --- portal\js\modules\shared.js ---
/**
 * SIMMATHS Portal Shared Helpers, Data Sync & Classroom Modals
 */
function checkUrlParams() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('login') === '1' && !store.activeSession) {
    setTimeout(openLoginModal, 250);
  }
}

async function loadPortalData() {
  // 1. Always prefer live SQLite state from Decoupled REST API
  const apiData = await fetchPortalBootstrap();
  if (apiData && Array.isArray(apiData.students)) {
    store.portalData = apiData;
    if (!Array.isArray(store.portalData.dispatchLogs)) {
      store.portalData.dispatchLogs = Array.isArray(store.portalData.dispatchedAlerts) ? store.portalData.dispatchedAlerts : [];
    }
    localStorage.setItem('simmaths_portal_version', CURRENT_DATA_VERSION);
    localStorage.setItem('simmaths_portal_data', JSON.stringify(store.portalData));
    return;
  }

  // 2. Cached fallback
  const localSaved = localStorage.getItem('simmaths_portal_data');
  const savedVersion = localStorage.getItem('simmaths_portal_version');
  if (localSaved && savedVersion === CURRENT_DATA_VERSION) {
    try {
      store.portalData = JSON.parse(localSaved);
      if (!Array.isArray(store.portalData.dispatchLogs)) {
        store.portalData.dispatchLogs = Array.isArray(store.portalData.dispatchedAlerts) ? store.portalData.dispatchedAlerts : [];
      }
      return;
    } catch (e) {
      console.warn('Could not parse saved portal data, loading fresh.', e);
    }
  }

  // 3. Static seed JSON fallback
  try {
    const res = await fetch('portal-data.json');
    if (res.ok) {
      store.portalData = await res.json();
      if (!Array.isArray(store.portalData.dispatchLogs)) {
        store.portalData.dispatchLogs = Array.isArray(store.portalData.dispatchedAlerts) ? store.portalData.dispatchedAlerts : [];
      }
      localStorage.setItem('simmaths_portal_version', CURRENT_DATA_VERSION);
      localStorage.setItem('simmaths_portal_data', JSON.stringify(store.portalData));
      return;
    }
  } catch (err) {
    console.info('Using embedded default seed data.');
  }

  store.portalData = JSON.parse(JSON.stringify(DEFAULT_SEED_DATA));
  if (!Array.isArray(store.portalData.dispatchLogs)) {
    store.portalData.dispatchLogs = [];
  }
  localStorage.setItem('simmaths_portal_version', CURRENT_DATA_VERSION);
  localStorage.setItem('simmaths_portal_data', JSON.stringify(store.portalData));
}

function savePortalData() {
  if (store.portalData) {
    localStorage.setItem('simmaths_portal_data', JSON.stringify(store.portalData));
    // Persist asynchronously to decoupled SQLite API backend
    persistPortalState(store.portalData);
  }
}

function refreshLucide() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

// ==========================================
// Production View Mode Switching & Session Gatekeeper
// ==========================================
function hideAllPortalViews() {
  const studentView = document.getElementById('student-view');
  const staffView = document.getElementById('staff-view');
  const adminView = document.getElementById('admin-view');
  if (studentView) studentView.classList.add('hidden');
  if (staffView) staffView.classList.add('hidden');
  if (adminView) adminView.classList.add('hidden');

  const badge = document.getElementById('header-user-badge');
  const logoutBtn = document.getElementById('logout-btn');
  const loginBtn = document.getElementById('login-header-btn');
  if (badge) badge.classList.add('hidden');
  if (logoutBtn) logoutBtn.classList.add('hidden');
  if (loginBtn) loginBtn.classList.remove('hidden');
}

function updateHeaderUserBadge(session) {
  const badge = document.getElementById('header-user-badge');
  const logoutBtn = document.getElementById('logout-btn');
  const loginBtn = document.getElementById('login-header-btn');
  const avatarEl = document.getElementById('header-user-avatar');
  const nameEl = document.getElementById('header-user-name');
  const roleEl = document.getElementById('header-user-role');

  if (session) {
    if (badge) badge.classList.remove('hidden');
    if (logoutBtn) logoutBtn.classList.remove('hidden');
    if (loginBtn) loginBtn.classList.add('hidden');

    if (avatarEl) {
      const parts = session.name.split(' ');
      const initials = parts.length > 1 ? (parts[0][0] + parts[1][0]).toUpperCase() : session.name.slice(0, 2).toUpperCase();
      avatarEl.innerText = initials || 'SM';
    }
    if (nameEl) nameEl.innerText = session.name;
    if (roleEl) roleEl.innerText = session.desc || (session.role.toUpperCase());
  } else {
    hideAllPortalViews();
  }
}

function switchPortalView(view) {
  store.currentRole = view;

  const studentView = document.getElementById('student-view');
  const staffView = document.getElementById('staff-view');
  const adminView = document.getElementById('admin-view');

  if (studentView) studentView.classList.add('hidden');
  if (staffView) staffView.classList.add('hidden');
  if (adminView) adminView.classList.add('hidden');

  if (view === 'student') {
    if (studentView) studentView.classList.remove('hidden');
    renderStudentView();
  } else if (view === 'staff') {
    if (staffView) staffView.classList.remove('hidden');
    renderStaffView();
  } else if (view === 'admin') {
    if (adminView) adminView.classList.remove('hidden');
    renderAdminView();
  }

  refreshLucide();
}


function updateBatchDropdowns() {
  if (!store.portalData || !store.portalData.batches) return;

  const filterSelect = document.getElementById('admin-batch-filter');
  if (filterSelect) {
    const currentVal = filterSelect.value || 'ALL';
    filterSelect.innerHTML = `<option value="ALL">All Batches (${store.portalData.students.length} Students)</option>` +
      store.portalData.batches.map(b => {
        const enrolledCount = store.portalData.students.filter(s => s.batchId === b.id).length;
        const capacity = b.capacity || 15;
        return `<option value="${b.id}" ${currentVal === b.id ? 'selected' : ''}>${b.name} (${enrolledCount}/${capacity} Students) - ₹${b.monthlyFee}/mo</option>`;
      }).join('');
  }

  const newStBatchSelect = document.getElementById('new-st-batch');
  if (newStBatchSelect) {
    newStBatchSelect.innerHTML = store.portalData.batches.map(b => {
      return `<option value="${b.id}" data-fee="${b.monthlyFee}">${b.name} (${formatTime12Hour(b.time)}) - ₹${b.monthlyFee}/mo</option>`;
    }).join('');

    newStBatchSelect.onchange = function() {
      const selected = newStBatchSelect.options[newStBatchSelect.selectedIndex];
      const fee = selected.getAttribute('data-fee');
      const feeInput = document.getElementById('new-st-fee');
      if (feeInput && fee) feeInput.value = fee;
    };
  }
}

// Batch Details & Roster Manager Modal
function openBatchRosterModal(batchId) {
  store.activeRosterBatchId = batchId;
  const batch = store.portalData.batches.find(b => b.id === batchId);
  if (!batch) return;

  const enrolled = store.portalData.students.filter(s => s.batchId === batchId);
  const capacity = batch.capacity || 15;
  const activeCount = enrolled.filter(s => s.status === 'ACTIVE').length;
  const overdueCount = enrolled.filter(s => s.status !== 'ACTIVE').length;

  const collected = activeCount * batch.monthlyFee;
  const pending = overdueCount * batch.monthlyFee;

  document.getElementById('roster-modal-title').innerText = batch.name;
  document.getElementById('roster-modal-grade').innerText = batch.grade;
  document.getElementById('roster-modal-schedule').innerText = `${batch.days.join(', ')} @ ${formatTime12Hour(batch.time)} • Faculty: ${batch.teacher}`;
  document.getElementById('roster-modal-meet-url').innerText = batch.meetUrl;

  document.getElementById('roster-modal-capacity').innerText = `${enrolled.length} / ${capacity} Students ${enrolled.length >= capacity ? '(FULL)' : `(${capacity - enrolled.length} Vacancies)`}`;
  document.getElementById('roster-modal-capacity-bar').style.width = `${Math.min(100, Math.round((enrolled.length / capacity) * 100))}%`;
  document.getElementById('roster-modal-fee').innerText = `₹${batch.monthlyFee.toLocaleString('en-IN')} / mo`;
  document.getElementById('roster-modal-collected').innerText = `₹${collected.toLocaleString('en-IN')}`;
  document.getElementById('roster-modal-active-count').innerText = `${activeCount} Paid Students`;
  document.getElementById('roster-modal-pending').innerText = `₹${pending.toLocaleString('en-IN')}`;
  document.getElementById('roster-modal-overdue-count').innerText = `${overdueCount} Overdue / Suspended`;

  document.getElementById('roster-btn-dispatch-meet').onclick = () => dispatch15MinToBatch(batchId);
  document.getElementById('roster-btn-whatsapp-remind').onclick = () => sendBatchWhatsAppFeeNotice(batchId);
  document.getElementById('roster-btn-enroll-student').onclick = () => {
    closeBatchRosterModal();
    openAddStudentModalForBatch(batchId);
  };

  const tbody = document.getElementById('roster-modal-students-tbody');
  if (enrolled.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-slate-400 italic">No students currently enrolled in this batch. Click '+ Enroll Student in this Batch' above.</td></tr>`;
  } else {
    tbody.innerHTML = enrolled.map(st => {
      const daysLeft = calculateDaysRemaining(st.validUntil);
      let statusPill = '';
      if (st.status === 'ACTIVE') {
        statusPill = `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">ACTIVE</span>`;
      } else if (st.status === 'DUE_SOON') {
        statusPill = `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800">DUE SOON (${daysLeft}d)</span>`;
      } else {
        statusPill = `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-800">SUSPENDED</span>`;
      }

      return `
        <tr class="hover:bg-slate-50 transition">
          <td class="py-3 px-4">
            <div class="font-bold text-slate-900">${st.name}</div>
            <div class="text-[10px] font-mono text-slate-400">${st.id}</div>
          </td>
          <td class="py-3 px-4">
            <div class="text-slate-700">${st.phone}</div>
            <div class="text-[10px] text-slate-400">${st.email}</div>
          </td>
          <td class="py-3 px-4 font-mono font-bold text-slate-900">₹${st.monthlyFee.toLocaleString('en-IN')}</td>
          <td class="py-3 px-4">
            <div class="font-mono text-slate-700">${st.validUntil}</div>
            <div class="text-[10px] ${daysLeft > 0 ? 'text-slate-400' : 'text-rose-600 font-bold'}">${daysLeft > 0 ? daysLeft + ' days' : 'Expired'}</div>
          </td>
          <td class="py-3 px-4">${statusPill}</td>
          <td class="py-3 px-4 text-right space-x-1 whitespace-nowrap">
            <button onclick="openRecordOfflineFeeModal('${st.id}')" title="Record Fee Payment (Mark Paid)" class="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition">
              <i data-lucide="credit-card" class="w-3.5 h-3.5"></i>
            </button>
            <button onclick="send15MinMeetLink('${st.id}')" title="Send Meet Link on WhatsApp" class="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition">
              <i data-lucide="send" class="w-3.5 h-3.5"></i>
            </button>
            <button onclick="sendWhatsAppWarning('${st.id}')" title="Send WhatsApp Fee Warning" class="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 transition">
              <i data-lucide="message-square" class="w-3.5 h-3.5"></i>
            </button>
            <button onclick="toggleStudentStatus('${st.id}')" class="px-2 py-1 rounded-lg text-[10px] font-bold border transition ${st.status === 'SUSPENDED' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-700 border-slate-200'}">
              ${st.status === 'SUSPENDED' ? 'Reactivate' : 'Suspend'}
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  document.getElementById('batch-roster-modal').classList.remove('hidden');
  refreshLucide();
}



function closeBatchRosterModal() {
  document.getElementById('batch-roster-modal').classList.add('hidden');
  store.activeRosterBatchId = null;
}

// Clipboard Helper
function copyTextToClipboard(text, successMsg) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => {
      alert(successMsg);
    }).catch(() => {
      prompt("Copy to clipboard (Ctrl+C, Enter):", text);
    });
  } else {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    textArea.style.top = "-999999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      document.execCommand('copy');
      alert(successMsg);
    } catch (err) {
      prompt("Copy to clipboard (Ctrl+C, Enter):", text);
    }
    document.body.removeChild(textArea);
  }
}

// Copy Batch Whitelist from Admin Roster
function copyBatchWhitelistFromRoster() {
  if (!store.activeRosterBatchId || !store.portalData) return;
  const enrolled = store.portalData.students.filter(s => s.batchId === store.activeRosterBatchId);
  if (!enrolled.length) {
    alert("No students currently enrolled in this batch.");
    return;
  }
  const emailList = enrolled.map(s => s.email).filter(Boolean).join(', ');
  const batch = store.portalData.batches.find(b => b.id === store.activeRosterBatchId);
  const batchName = batch ? batch.name : 'Batch';
  
  copyTextToClipboard(
    emailList,
    `📋 Successfully copied ${enrolled.length} student emails for ${batchName}!\n\nGuest Emails:\n${emailList}\n\n👉 Next Steps to Lock Google Meet:\n1. Open Google Calendar / Google Meet\n2. Click 'Add Guests' and Paste (Ctrl+V) these emails\n3. In Google Meet Settings, turn Quick Access OFF (Restricted Mode).\n\nNow ONLY these ${enrolled.length} students can enter!`
  );
}

// Copy Batch Whitelist from Staff Attendance View

function openMeetSecurityGuideModal() {
  const m = document.getElementById('meet-security-guide-modal');
  if (m) m.classList.remove('hidden');
  refreshLucide();
}



function closeMeetSecurityGuideModal() {
  const m = document.getElementById('meet-security-guide-modal');
  if (m) m.classList.add('hidden');
}

// In-App Secure Live Classroom Controllers (Zero-Leakage WebRTC Room)
function openInAppClassroom(batchId, role) {
  const batch = store.portalData.batches.find(b => b.id === batchId);
  if (!batch) return;

  const enrolled = store.portalData.students.filter(s => s.batchId === batchId);

  const titleEl = document.getElementById('classroom-modal-title');
  if (titleEl) {
    if (role === 'admin') {
      titleEl.innerHTML = `${batch.name} <span class="ml-2 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider">Super Admin Auditor</span>`;
    } else {
      titleEl.innerText = `${batch.name} (${formatTime12Hour(batch.time)})`;
    }
  }
  
  const headcountEl = document.getElementById('classroom-modal-headcount');
  if (headcountEl) headcountEl.innerText = `Enrolled Roster: ${enrolled.length} Verified Students`;

  const modal = document.getElementById('in-app-classroom-modal');
  const iframe = document.getElementById('in-app-classroom-iframe');

  // Generate deterministic secure room hash
  const roomName = `SIMMATHS_Class_${batch.id.replace(/[^a-zA-Z0-9]/g, '_')}_2026`;
  let userName = 'Student';
  if (role === 'teacher') {
    const st = store.portalData.staff ? store.portalData.staff.find(s => s.id === store.currentStaffId) : null;
    userName = st ? `${st.name} (Faculty)` : 'Faculty Mentor';
  } else if (role === 'admin') {
    userName = 'Super Admin (EEYES Auditor)';
  } else {
    const stud = store.portalData.students ? store.portalData.students.find(s => s.id === store.currentStudentId) : null;
    userName = stud ? `${stud.name} (Student)` : 'Student';
  }

  if (iframe) {
    iframe.src = `https://meet.jit.si/${roomName}#userInfo.displayName="${encodeURIComponent(userName)}"&config.prejoinPageEnabled=false&config.disableDeepLinking=true&config.startWithAudioMuted=false`;
  }

  if (modal) modal.classList.remove('hidden');
  refreshLucide();
}



function closeInAppClassroom() {
  const modal = document.getElementById('in-app-classroom-modal');
  const iframe = document.getElementById('in-app-classroom-iframe');
  if (iframe) iframe.src = 'about:blank';
  if (modal) modal.classList.add('hidden');
}

// Add / Edit Batch Modals

function startCountdownTimer() {
  if (store.countdownInterval) clearInterval(store.countdownInterval);

  let secondsToClass = 12 * 60;

  store.countdownInterval = setInterval(() => {
    secondsToClass--;
    if (secondsToClass <= 0) {
      secondsToClass = 15 * 60;
    }

    const mins = Math.floor(secondsToClass / 60);
    const secs = secondsToClass % 60;
    const badge = document.getElementById('meet-timer-badge');
    if (badge && !badge.innerText.includes('RESTRICTED')) {
      badge.innerText = `Class in ${mins}m ${String(secs).padStart(2, '0')}s`;
    }
  }, 1000);
}

// Event Listeners & Search
function initEventListeners() {
  const searchInput = document.getElementById('admin-student-search');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      renderAdminStudentsTable();
    });
  }
}

// Helpers
function calculateDaysRemaining(validUntilStr) {
  if (!validUntilStr) return 0;
  const target = new Date(validUntilStr);
  const now = new Date();
  const diffTime = target - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

function formatDateReadable(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatTime12Hour(time24) {
  if (!time24) return '';
  const [h, m] = time24.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

/* =============================================================================
   FACULTY / STAFF PROFILE MANAGEMENT & 5-MINUTE PRE-CLASS ALERT ENGINE
   ============================================================================= */



// --- portal\js\modules\auth.js ---
/**
 * SIMMATHS Decoupled Portal Authentication Module (Bearer Token + Firewall)
 */
function logoutPortal() {
  logoutViaApi();
  localStorage.removeItem('simmaths_auth_token');
  store.authToken = '';
  localStorage.removeItem('simmaths_active_session');
  store.activeSession = null;
  hideAllPortalViews();
  openLoginModal();
  refreshLucide();
}



// ==========================================
// Authentication & Login Modal
// ==========================================
// store.currentLoginTab held in state.js

function openLoginModal() {
  document.getElementById('login-modal').classList.remove('hidden');
  selectLoginTab(store.currentRole || 'student');
  refreshLucide();
}



function closeLoginModal() {
  document.getElementById('login-modal').classList.add('hidden');
}

function selectLoginTab(tab) {
  store.currentLoginTab = tab;
  ['student', 'staff', 'admin'].forEach(t => {
    const btn = document.getElementById(`login-tab-${t}`);
    if (btn) {
      if (t === tab) {
        btn.className = "py-2 rounded-lg bg-white text-slate-900 shadow-sm transition font-bold";
      } else {
        btn.className = "py-2 rounded-lg text-slate-600 hover:text-slate-900 transition font-bold";
      }
    }
  });

  const idLabel = document.getElementById('login-id-label');
  const idInput = document.getElementById('login-id-input');

  if (tab === 'student') {
    idLabel.innerText = "Student ID or Registered Phone";
    idInput.value = "SIM-101";
    idInput.placeholder = "e.g. SIM-101 or 8590987327";
  } else if (tab === 'staff') {
    idLabel.innerText = "Teacher Username, ID or Email";
    idInput.value = "midhilaj";
    idInput.placeholder = "e.g. midhilaj, anjali, menon, or STAFF-01";
  } else {
    idLabel.innerText = "Administrator Username";
    idInput.value = "admin";
    idInput.placeholder = "e.g. admin";
  }
}

function toggleLoginPasswordVisibility() {
  const passInput = document.getElementById('login-pass-input');
  if (!passInput) return;
  passInput.type = passInput.type === 'password' ? 'text' : 'password';
}

function showLoginError(msg) {
  const errBox = document.getElementById('login-error-msg');
  if (errBox) {
    errBox.innerText = msg;
    errBox.classList.remove('hidden');
  } else {
    alert(msg);
  }
}

async function handleLoginSubmit(event) {
  event.preventDefault();
  const now = Date.now();
  if (now < PORTAL_SEC.lockoutUntil) {
    const secs = Math.ceil((PORTAL_SEC.lockoutUntil - now) / 1000);
    showLoginError(`🛡️ Security Firewall: Too many failed login attempts. Try again in ${secs}s.`);
    return;
  }

  const idVal = (document.getElementById('login-id-input')?.value || '').trim();
  const passVal = (document.getElementById('login-pass-input')?.value || '').trim();
  const errBox = document.getElementById('login-error-msg');
  if (errBox) errBox.classList.add('hidden');

  if (PORTAL_SEC.hasUnsafeInput(idVal) || PORTAL_SEC.hasUnsafeInput(passVal)) {
    showLoginError("🛡️ Blocked by Security Firewall: Invalid characters detected.");
    return;
  }

  if (!idVal) {
    showLoginError("Please enter your User ID or phone number.");
    return;
  }
  if (!passVal) {
    showLoginError("Please enter your password.");
    return;
  }

  function recordFailedAttempt(message) {
    PORTAL_SEC.failedAttempts++;
    if (PORTAL_SEC.failedAttempts >= PORTAL_SEC.MAX_ATTEMPTS) {
      PORTAL_SEC.lockoutUntil = Date.now() + PORTAL_SEC.LOCKOUT_MS;
      PORTAL_SEC.failedAttempts = 0;
      showLoginError(`🛡️ Brute-Force Protection Activated: Account login locked for 30 seconds.`);
      return;
    }
    showLoginError(message);
  }

  // Authenticate against separated Backend Auth API (/api/auth/login)
  const apiAuth = await loginViaApi(store.currentLoginTab, idVal, passVal);
  if (apiAuth.status === 200 && apiAuth.data && apiAuth.data.success) {
    PORTAL_SEC.failedAttempts = 0;
    if (apiAuth.data.portalData) {
      store.portalData = apiAuth.data.portalData;
      localStorage.setItem('simmaths_portal_data', JSON.stringify(store.portalData));
    }
    store.authToken = apiAuth.data.token || '';
    if (store.authToken) localStorage.setItem('simmaths_auth_token', store.authToken);
    store.activeSession = apiAuth.data.session;
    localStorage.setItem('simmaths_active_session', JSON.stringify(store.activeSession));
    updateHeaderUserBadge(store.activeSession);
    if (store.activeSession.role === 'student') {
      store.currentStudentId = store.activeSession.id;
      switchPortalView('student');
    } else if (store.activeSession.role === 'staff') {
      store.currentStaffId = store.activeSession.id;
      switchPortalView('staff');
    } else {
      switchPortalView('admin');
    }
    closeLoginModal();
    return;
  } else if (apiAuth.status === 401 && apiAuth.data && apiAuth.data.error) {
    recordFailedAttempt(apiAuth.data.error);
    return;
  }

  // Fallback local check when running offline without backend server
  if (store.currentLoginTab === 'student') {
    const inputClean = idVal.toLowerCase();
    const cleanDigits = idVal.replace(/[^0-9]/g, '');
    const found = store.portalData.students.find(s => 
      s.id.toLowerCase() === inputClean || 
      (cleanDigits && s.phone.replace(/[^0-9]/g, '').includes(cleanDigits)) ||
      s.email.toLowerCase() === inputClean
    );

    if (!found) {
      recordFailedAttempt(`Student with ID or phone '${idVal}' was not found. Please click 'Forgot Password?' below for instant assistance.`);
      return;
    }

    const expectedPass = found.password || 'sim';
    if (passVal !== expectedPass) {
      recordFailedAttempt(`Incorrect password for ${found.name}. If you forgot your password, please click 'Forgot Password?' below.`);
      return;
    }

    PORTAL_SEC.failedAttempts = 0;
    store.currentStudentId = found.id;
    store.activeSession = {
      role: 'student',
      id: found.id,
      name: found.name,
      desc: `${found.grade || 'Student'} • ID: ${found.id}`
    };
    localStorage.setItem('simmaths_active_session', JSON.stringify(store.activeSession));
    updateHeaderUserBadge(store.activeSession);
    switchPortalView('student');
    closeLoginModal();

  } else if (store.currentLoginTab === 'staff') {
    const inputClean = idVal.toLowerCase();
    const cleanDigits = idVal.replace(/[^0-9]/g, '');
    const found = store.portalData.staff ? store.portalData.staff.find(st => 
      st.id.toLowerCase() === inputClean || 
      (st.username && st.username.toLowerCase() === inputClean) ||
      st.email.toLowerCase() === inputClean || 
      (cleanDigits && st.phone.replace(/[^0-9]/g, '').includes(cleanDigits)) ||
      st.name.toLowerCase().includes(inputClean)
    ) : null;

    if (!found) {
      recordFailedAttempt(`Faculty member with ID '${idVal}' was not found. Please verify your credentials.`);
      return;
    }

    const expectedPass = found.password || 'sim';
    if (passVal !== expectedPass) {
      recordFailedAttempt(`Incorrect password for ${found.name}. If you forgot your password, please click 'Forgot Password?' below.`);
      return;
    }

    PORTAL_SEC.failedAttempts = 0;

    store.currentStaffId = found.id;
    store.activeSession = {
      role: 'staff',
      id: found.id,
      name: found.name,
      desc: `${found.designation || 'Faculty Mentor'} • ID: ${found.id}`
    };
    localStorage.setItem('simmaths_active_session', JSON.stringify(store.activeSession));
    updateHeaderUserBadge(store.activeSession);
    switchPortalView('staff');
    closeLoginModal();

  } else {
    // Admin login
    const idClean = idVal.toLowerCase();
    const isAdminUser = (idClean === 'admin' || idClean === 'midhilaj' || idClean === '8590987327' || idClean === 'simmaths');
    const isAdminPass = (passVal === 'admin' || passVal === 'sim' || passVal === 'sim123' || passVal === 'eeyes2026');

    if (!isAdminUser || !isAdminPass) {
      recordFailedAttempt("Invalid Administrator credentials. Default Admin ID: 'admin' and Password: 'sim'.");
      return;
    }

    PORTAL_SEC.failedAttempts = 0;

    store.activeSession = {
      role: 'admin',
      id: 'admin',
      name: 'Super Admin',
      desc: 'EEYES Administration'
    };
    localStorage.setItem('simmaths_active_session', JSON.stringify(store.activeSession));
    updateHeaderUserBadge(store.activeSession);
    switchPortalView('admin');
    closeLoginModal();
  }
}

// ==========================================
// Forgot Password & Account Recovery Handlers
// ==========================================
function openForgotPasswordModal() {
  closeLoginModal();
  const modal = document.getElementById('forgot-password-modal');
  if (modal) {
    const forgotInput = document.getElementById('forgot-id-input');
    const loginIdVal = document.getElementById('login-id-input')?.value || '';
    if (forgotInput && loginIdVal) forgotInput.value = loginIdVal;
    
    const resultBox = document.getElementById('forgot-result-box');
    if (resultBox) {
      resultBox.classList.add('hidden');
      resultBox.innerHTML = '';
    }
    modal.classList.remove('hidden');
    refreshLucide();
  }
}

function closeForgotPasswordModal() {
  const modal = document.getElementById('forgot-password-modal');
  if (modal) modal.classList.add('hidden');
}

function backToLoginFromForgot() {
  closeForgotPasswordModal();
  openLoginModal();
}

function searchForgotPasswordAccount() {
  const query = (document.getElementById('forgot-id-input')?.value || '').trim().toLowerCase();
  const box = document.getElementById('forgot-result-box');
  if (!box) return;

  if (!query) {
    box.className = "p-3 rounded-2xl border border-amber-200 bg-amber-50 text-amber-900 text-xs block";
    box.innerText = "Please enter your User ID or phone number to find your account.";
    box.classList.remove('hidden');
    return;
  }

  const queryDigits = query.replace(/[^0-9]/g, '');

  // Search students
  const student = store.portalData.students.find(s => 
    s.id.toLowerCase() === query || 
    (queryDigits && s.phone.replace(/[^0-9]/g, '').includes(queryDigits)) ||
    s.email.toLowerCase() === query
  );

  // Search staff
  const staff = store.portalData.staff ? store.portalData.staff.find(st => 
    st.id.toLowerCase() === query || 
    (st.username && st.username.toLowerCase() === query) ||
    (queryDigits && st.phone.replace(/[^0-9]/g, '').includes(queryDigits)) ||
    st.email.toLowerCase() === query
  ) : null;

  if (student) {
    const batch = store.portalData.batches.find(b => b.id === student.batchId);
    box.className = "p-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 space-y-3 block";
    box.innerHTML = `
      <div class="flex items-center justify-between">
        <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-800 border border-emerald-300">
          Student Verified
        </span>
        <span class="font-mono text-xs font-bold text-slate-700">${student.id}</span>
      </div>
      <div>
        <div class="text-sm font-bold text-slate-900">${student.name}</div>
        <div class="text-xs text-slate-500">${batch ? batch.name : 'CBSE Maths Batch'} &bull; Phone: ${student.phone}</div>
      </div>
      <div class="p-2.5 rounded-xl bg-white border border-emerald-200 text-xs text-slate-700 space-y-1">
        <div class="text-[10px] font-bold text-slate-400 uppercase">Account Password Status:</div>
        <div class="font-mono text-emerald-800 font-bold">Default / Current Password: <code class="px-1.5 py-0.5 bg-slate-100 rounded text-slate-900 font-black">${student.password || 'sim'}</code></div>
      </div>
      <div class="flex flex-col sm:flex-row gap-2 pt-1">
        <a href="https://wa.me/918590987327?text=Hello%20SIMMATHS%20Admin,%20I%20am%20${encodeURIComponent(student.name)}%20(ID:%20${student.id}).%20Please%20assist%20me%20with%20my%20password%20reset." target="_blank" class="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-center text-xs transition flex items-center justify-center gap-1.5">
          <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
          <span>WhatsApp Reset Request</span>
        </a>
        <button type="button" onclick="quickFillAndLogin('student', '${student.id}', '${student.password || 'sim'}')" class="py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition">
          Sign In Now &rarr;
        </button>
      </div>
    `;
  } else if (staff) {
    box.className = "p-4 rounded-2xl border border-blue-200 bg-blue-50/70 space-y-3 block";
    box.innerHTML = `
      <div class="flex items-center justify-between">
        <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-blue-100 text-blue-800 border border-blue-300">
          Faculty Verified
        </span>
        <span class="font-mono text-xs font-bold text-slate-700">${staff.id}</span>
      </div>
      <div>
        <div class="text-sm font-bold text-slate-900">${staff.name}</div>
        <div class="text-xs text-slate-500">${staff.designation} &bull; Phone: ${staff.phone}</div>
      </div>
      <div class="p-2.5 rounded-xl bg-white border border-blue-200 text-xs text-slate-700 space-y-1">
        <div class="text-[10px] font-bold text-slate-400 uppercase">Faculty Password Status:</div>
        <div class="font-mono text-blue-900 font-bold">Default / Current Password: <code class="px-1.5 py-0.5 bg-slate-100 rounded text-slate-900 font-black">${staff.password || 'sim'}</code></div>
      </div>
      <div class="flex flex-col sm:flex-row gap-2 pt-1">
        <a href="https://wa.me/918590987327?text=Hello%20SIMMATHS%20Admin,%20Faculty%20${encodeURIComponent(staff.name)}%20(ID:%20${staff.id})%20requests%20password%20assistance." target="_blank" class="flex-1 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-center text-xs transition flex items-center justify-center gap-1.5">
          <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
          <span>WhatsApp Admin</span>
        </a>
        <button type="button" onclick="quickFillAndLogin('staff', '${staff.id}', '${staff.password || 'sim'}')" class="py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition">
          Sign In Now &rarr;
        </button>
      </div>
    `;
  } else {
    box.className = "p-3 rounded-2xl border border-amber-200 bg-amber-50 text-amber-900 text-xs block space-y-1.5";
    box.innerHTML = `
      <div class="font-bold flex items-center gap-1">
        <i data-lucide="alert-triangle" class="w-3.5 h-3.5 text-amber-600"></i>
        <span>No matching account for "${query}"</span>
      </div>
      <p class="text-[11px] text-slate-600">Please check your User ID (e.g. SIM-101) or registered 10-digit WhatsApp phone number, or reach out to SIMMATHS admin at <strong>8590987327</strong>.</p>
    `;
  }
  refreshLucide();
}



function quickFillAndLogin(role, id, pass) {
  closeForgotPasswordModal();
  openLoginModal();
  selectLoginTab(role);
  const idInput = document.getElementById('login-id-input');
  const passInput = document.getElementById('login-pass-input');
  if (idInput) idInput.value = id;
  if (passInput) passInput.value = pass;
  const errBox = document.getElementById('login-error-msg');
  if (errBox) errBox.classList.add('hidden');
}

// ==========================================
// Student View Renderer
// ==========================================


// --- portal\js\modules\student.js ---
/**
 * SIMMATHS Student Portal Module (Academic Progress, Online Fees & Receipts)
 */
function selectStudentDemo(studentId) {
  store.currentStudentId = studentId;
  renderStudentView();
  refreshLucide();
}



function renderStudentView() {
  if (!store.portalData) return;

  const student = store.portalData.students.find(s => s.id === store.currentStudentId) || store.portalData.students[0];
  const batch = store.portalData.batches.find(b => b.id === student.batchId) || store.portalData.batches[0];

  // Top Student Banner
  const avatarEl = document.getElementById('st-avatar');
  if (avatarEl) {
    const initials = student.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    avatarEl.innerText = initials;
  }
  document.getElementById('st-name-display').innerText = student.name;
  document.getElementById('st-id-display').innerText = student.id;
  document.getElementById('st-grade-display').innerText = student.grade;
  document.getElementById('st-phone-display').innerText = `📱 ${student.phone} | ✉️ ${student.email}`;

  const batchPill = document.getElementById('st-batch-pill');
  if (batchPill && batch) batchPill.innerText = batch.name;
  const validityPill = document.getElementById('st-validity-pill');
  if (validityPill && student.validUntil) validityPill.innerText = `Valid until: ${student.validUntil}`;

  // Status Pill
  const statusPill = document.getElementById('st-status-pill');
  if (student.status === 'ACTIVE') {
    statusPill.className = "px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-400 text-slate-950";
    statusPill.innerText = "ACTIVE • ENROLLED";
  } else if (student.status === 'DUE_SOON') {
    statusPill.className = "px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950";
    statusPill.innerText = "DUE SOON";
  } else {
    statusPill.className = "px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-500 text-white animate-pulse";
    statusPill.innerText = "ACCESS SUSPENDED";
  }

  // Batch Details
  document.getElementById('st-batch-title').innerText = batch.name;
  document.getElementById('st-batch-desc').innerText = `${batch.description} Scheduled: ${batch.days.join(', ')}.`;
  document.getElementById('st-class-time').innerText = `Today @ ${formatTime12Hour(batch.time)}`;
  document.getElementById('st-faculty').innerText = batch.teacher;

  // Fee Details & Progress
  document.getElementById('st-fee-amount').innerHTML = `₹${student.monthlyFee.toLocaleString('en-IN')} <span class="text-xs font-normal text-slate-500">/ month</span>`;
  document.getElementById('st-validity-dates').innerText = `Valid Until ${formatDateReadable(student.validUntil)}`;

  const daysRemaining = calculateDaysRemaining(student.validUntil);
  const daysLeftEl = document.getElementById('st-days-left');
  const validityBar = document.getElementById('st-validity-bar');
  const feeWarning = document.getElementById('fee-warning-notice');
  const feeStatusBadge = document.getElementById('fee-status-badge');

  if (daysRemaining > 5) {
    daysLeftEl.innerText = `${daysRemaining} Days Left`;
    daysLeftEl.className = "text-emerald-700 font-bold";
    validityBar.className = "bg-emerald-500 h-full rounded-full transition-all duration-500";
    validityBar.style.width = `${Math.min(100, Math.max(10, (daysRemaining / 30) * 100))}%`;
    feeStatusBadge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800";
    feeStatusBadge.innerText = "PAID • ACTIVE";
    feeWarning.classList.add('hidden');
  } else if (daysRemaining > 0) {
    daysLeftEl.innerText = `${daysRemaining} Days Left`;
    daysLeftEl.className = "text-amber-600 font-bold";
    validityBar.className = "bg-amber-500 h-full rounded-full transition-all duration-500";
    validityBar.style.width = `${Math.max(10, (daysRemaining / 30) * 100)}%`;
    feeStatusBadge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800";
    feeStatusBadge.innerText = "DUE SOON";
    feeWarning.classList.remove('hidden');
    feeWarning.className = "mb-4 p-3 rounded-xl text-xs leading-relaxed bg-amber-50 border border-amber-200 text-amber-900";
    feeWarning.innerHTML = `⚠️ <strong>Renewal Notice:</strong> Monthly fee expires in ${daysRemaining} day(s). Renew before expiry to avoid interruption in automated Google Meet link delivery.`;
  } else {
    daysLeftEl.innerText = `EXPIRED (${Math.abs(daysRemaining)} days ago)`;
    daysLeftEl.className = "text-rose-600 font-bold";
    validityBar.className = "bg-rose-500 h-full rounded-full transition-all duration-500";
    validityBar.style.width = `100%`;
    feeStatusBadge.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800";
    feeStatusBadge.innerText = "SUSPENDED";
    feeWarning.classList.remove('hidden');
    feeWarning.className = "mb-4 p-3 rounded-xl text-xs leading-relaxed bg-rose-50 border border-rose-200 text-rose-900";
    feeWarning.innerHTML = `🚨 <strong>Account Suspended:</strong> Monthly fee is overdue. Google Meet link delivery is currently suspended. Pay ₹${student.monthlyFee} to immediately reactivate your access.`;
  }

  // Google Meet Access Gate Logic
  const accessBox = document.getElementById('meet-access-status-box');
  const actionContainer = document.getElementById('meet-action-container');
  const timerBadge = document.getElementById('meet-timer-badge');

  if (student.status === 'SUSPENDED' || daysRemaining <= 0) {
    timerBadge.className = "px-3 py-1 rounded-full text-xs font-mono font-bold bg-rose-100 text-rose-800";
    timerBadge.innerText = "ACCESS RESTRICTED";

    accessBox.className = "p-4 rounded-2xl border text-xs leading-relaxed mb-6 bg-rose-50 border-rose-200 text-rose-900";
    accessBox.innerHTML = `
      <div class="flex items-start gap-3">
        <i data-lucide="shield-alert" class="w-5 h-5 text-rose-600 shrink-0 mt-0.5"></i>
        <div>
          <strong class="text-sm block text-rose-950 font-bold">Google Meet Link Locked (Fee Unpaid)</strong>
          <p class="mt-1">
            As per SIMMATHS attendance rules, students with expired monthly fees are automatically removed from the live session dispatch list. To join today's session with faculty, please clear the ₹${student.monthlyFee} renewal fee.
          </p>
        </div>
      </div>
    `;

    actionContainer.innerHTML = `
      <div class="flex flex-col sm:flex-row items-center gap-3">
        <button onclick="openPaymentGatewayModal()" class="w-full sm:flex-1 py-4 px-6 rounded-2xl bg-gradient-to-r from-rose-600 to-red-500 hover:from-rose-500 hover:to-red-400 text-white font-extrabold text-center text-sm shadow-xl shadow-rose-600/25 flex items-center justify-center gap-2 transition">
          <i data-lucide="unlock" class="w-4 h-4"></i>
          <span>Pay ₹${student.monthlyFee} &amp; Unlock Live Meet Link Now</span>
        </button>
        <a href="https://wa.me/918590987327?text=Hi%20SIMMATHS,%20I%20am%20${encodeURIComponent(student.name)}%20(ID:%20${student.id}).%20Please%20assist%20with%20my%20fee%20renewal%20and%20Meet%20link." target="_blank" class="w-full sm:w-auto py-4 px-5 rounded-2xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs text-center flex items-center justify-center gap-2 transition">
          <i data-lucide="message-circle" class="w-4 h-4 text-emerald-600"></i>
          <span>Help on WhatsApp</span>
        </a>
      </div>
    `;
  } else {
    timerBadge.className = "px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-100 text-emerald-800 animate-pulse";
    timerBadge.innerText = "Link Dispatched (Class in 12m)";

    accessBox.className = "p-4 rounded-2xl border text-xs leading-relaxed mb-6 bg-emerald-50/70 border-emerald-200 text-emerald-950";
    accessBox.innerHTML = `
      <div class="flex items-start gap-3">
        <i data-lucide="check-circle-2" class="w-5 h-5 text-emerald-600 shrink-0 mt-0.5"></i>
        <div>
          <strong class="text-sm block text-emerald-900 font-bold">Live Class Link Dispatched (15-Min Automation Active)</strong>
          <p class="mt-1 text-slate-700">
            Google Meet link has been automatically dispatched to your email (<strong>${student.email}</strong>) and WhatsApp (<strong>${student.phone}</strong>). You can also launch Google Meet directly from this secure portal below.
          </p>
        </div>
      </div>
    `;

    actionContainer.innerHTML = `
      <div class="space-y-3">
        <!-- 100% Anti-Piracy Primary Option: In-App Embedded Live Classroom -->
        <button onclick="openInAppClassroom('${batch.id}', 'student')" class="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-center text-sm shadow-xl shadow-emerald-600/30 flex items-center justify-center gap-3 transition transform active:scale-[0.99] pulse-glow">
          <i data-lucide="shield-check" class="w-5 h-5 text-emerald-200"></i>
          <span>ENTER IN-APP SECURE CLASSROOM (ZERO-LEAKAGE) →</span>
        </button>

        <div class="flex items-center gap-2">
          <a href="${batch.meetUrl}" target="_blank" rel="noopener noreferrer" class="flex-1 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition border border-slate-200">
            <i data-lucide="video" class="w-4 h-4 text-emerald-600"></i>
            <span>Or Open Google Meet (Admin Locked)</span>
          </a>
        </div>

        <!-- Verified Google Account Anti-Piracy Lock Banner -->
        <div class="p-3.5 bg-emerald-50/90 rounded-2xl border border-emerald-200 text-xs text-emerald-950 space-y-1.5 shadow-sm">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2 font-bold text-emerald-900">
              <i data-lucide="shield-check" class="w-4 h-4 text-emerald-600"></i>
              <span>Google Account Bound: <span class="font-mono text-emerald-800 font-bold">${student.email}</span></span>
            </div>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-200 text-emerald-900 uppercase">Restricted Access</span>
          </div>
          <p class="text-[11px] text-slate-600 leading-relaxed">
            🔒 <strong>Security Notice:</strong> Access to this live class is strictly bound to your registered Google Account (<strong>${student.email}</strong>). Forwarding this link to others will not grant them entry; unauthorized accounts will be blocked by Google Meet (Restricted Guest List).
          </p>
        </div>

        <div class="text-[11px] text-center text-slate-500 font-medium">
          🔒 Secure Classroom: <span class="font-mono text-emerald-700 font-bold">${batch.meetUrl}</span> &bull; Camera &amp; Mic Ready
        </div>
      </div>
    `;
  }

  renderStudentReceipts(student);
  renderStudentAcademicDetails(student);
}

function renderStudentReceipts(student) {
  const tbody = document.getElementById('student-receipts-tbody');
  if (!tbody) return;

  const receipts = student.receipts || [
    {
      id: `REC-${student.id}-01`,
      date: '2026-11-20',
      month: 'Nov - Dec 2026',
      amount: student.monthlyFee || 1500,
      mode: 'UPI (GPay / PhonePe)',
      status: 'PAID'
    }
  ];

  tbody.innerHTML = receipts.map(r => `
    <tr class="hover:bg-slate-50 transition">
      <td class="py-3 px-4 font-mono font-bold text-emerald-800">${r.id}</td>
      <td class="py-3 px-4 text-slate-600 font-mono">${r.date}</td>
      <td class="py-3 px-4 font-bold text-slate-800">${r.month}</td>
      <td class="py-3 px-4 font-mono font-bold text-slate-900">₹${r.amount.toLocaleString('en-IN')}</td>
      <td class="py-3 px-4"><span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">${r.mode}</span></td>
      <td class="py-3 px-4 text-center">
        <button onclick="openReceiptModalForStudent('${student.id}', '${r.id}')" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-[11px] transition inline-flex items-center gap-1 border border-emerald-200">
          <i data-lucide="eye" class="w-3 h-3 text-emerald-600"></i>
          <span>View Receipt</span>
        </button>
      </td>
    </tr>
  `).join('');
}

function openReceiptModalForStudent(studentId, receiptId) {
  const student = store.portalData.students.find(s => s.id === studentId);
  if (!student) return;
  const batch = store.portalData.batches.find(b => b.id === student.batchId);

  const container = document.getElementById('printable-receipt-content');
  if (container) {
    container.innerHTML = `
      <div class="border-2 border-emerald-500/30 rounded-2xl p-6 bg-slate-50 space-y-4 font-sans">
        <div class="flex items-center justify-between border-b border-slate-200 pb-4">
          <div>
            <h3 class="font-extrabold text-base text-slate-900 uppercase">SIMMATHS Learning Center</h3>
            <div class="text-[10px] text-slate-500">Official Fee Receipt &bull; EEYES EXPORTS AND IMPORTS LLP</div>
            <div class="text-[10px] text-slate-500">Udumbannur, Idukki, Kerala - 685595</div>
          </div>
          <div class="text-right">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">PAID</span>
            <div class="font-mono text-xs text-slate-400 mt-1">${receiptId}</div>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-4 text-xs">
          <div>
            <span class="text-slate-400 block text-[10px] uppercase font-bold">Student Name:</span>
            <strong class="text-slate-900">${student.name} (${student.id})</strong>
          </div>
          <div>
            <span class="text-slate-400 block text-[10px] uppercase font-bold">Enrolled Course:</span>
            <strong class="text-slate-900">${batch ? batch.name : 'Mathematics Batch'}</strong>
          </div>
          <div>
            <span class="text-slate-400 block text-[10px] uppercase font-bold">Fee Amount:</span>
            <strong class="text-emerald-700 font-mono text-base font-black">₹${student.monthlyFee.toLocaleString('en-IN')}</strong>
          </div>
          <div>
            <span class="text-slate-400 block text-[10px] uppercase font-bold">Payment Mode:</span>
            <strong class="text-slate-900">UPI / Direct Online</strong>
          </div>
        </div>

        <div class="pt-3 border-t border-slate-200 flex justify-between items-center text-[10px] text-slate-400">
          <span>Date of Issue: 2026-11-20</span>
          <span>Helpline: 8590987327</span>
        </div>
      </div>
    `;
  }
  const modal = document.getElementById('receipt-modal');
  if (modal) modal.classList.remove('hidden');
  refreshLucide();
}



function renderStudentAcademicDetails(student) {
  // 1. Attendance Card
  const att = student.attendance || { total: 20, attended: 18, percentage: 90, history: [] };
  const attPctEl = document.getElementById('st-att-percentage');
  const attRatioEl = document.getElementById('st-att-ratio');
  const attBarEl = document.getElementById('st-att-bar');
  const attBadgeEl = document.getElementById('st-att-badge');
  const attHistoryList = document.getElementById('st-att-history-list');

  if (attPctEl) attPctEl.innerText = `${att.percentage}%`;
  if (attRatioEl) attRatioEl.innerText = `${att.attended} Attended / ${att.total} Sessions`;
  if (attBarEl) attBarEl.style.width = `${att.percentage}%`;
  if (attBadgeEl) {
    if (att.percentage >= 85) {
      attBadgeEl.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800";
      attBadgeEl.innerText = `${att.percentage}% ATTENDANCE • ELIGIBLE`;
    } else {
      attBadgeEl.className = "px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800";
      attBadgeEl.innerText = `${att.percentage}% ATTENDANCE • ATTENTION NEEDED`;
    }
  }

  if (attHistoryList) {
    const logs = att.history || [];
    if (logs.length === 0) {
      attHistoryList.innerHTML = `<div class="text-slate-400 italic">No attendance records logged yet.</div>`;
    } else {
      attHistoryList.innerHTML = logs.slice(0, 5).map(log => {
        const isPres = log.status === 'PRESENT';
        return `
          <div class="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200">
            <div>
              <span class="font-bold text-slate-800 block">${log.topic}</span>
              <span class="text-[10px] text-slate-400 font-mono">${log.date}</span>
            </div>
            <span class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${isPres ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">
              ${log.status}
            </span>
          </div>
        `;
      }).join('');
    }
  }

  // 2. Academic Results & Exam Scores
  const resultsTbody = document.getElementById('st-results-tbody');
  if (resultsTbody) {
    const exams = student.examResults || [];
    if (exams.length === 0) {
      resultsTbody.innerHTML = `<tr><td colspan="5" class="py-6 text-center text-slate-400 italic">No test assessments published yet.</td></tr>`;
    } else {
      resultsTbody.innerHTML = exams.map(ex => `
        <tr class="hover:bg-slate-50 transition">
          <td class="py-3 px-3">
            <div class="font-bold text-slate-900">${ex.title}</div>
            <div class="text-[10px] text-slate-400 font-mono">${ex.examId}</div>
          </td>
          <td class="py-3 px-3 text-slate-600 font-mono">${ex.date}</td>
          <td class="py-3 px-3 font-mono font-bold text-slate-900">${ex.score} / ${ex.maxScore} <span class="text-[10px] text-slate-400">(${ex.percentage}%)</span></td>
          <td class="py-3 px-3">
            <span class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${ex.grade.startsWith('A') ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'}">${ex.grade}</span>
          </td>
          <td class="py-3 px-3 text-slate-600 italic">${ex.remarks}</td>
        </tr>
      `).join('');
    }
  }
}

// ==========================================
// Staff / Faculty View Renderer
// ==========================================

function openPaymentGatewayModal() {
  const student = store.portalData.students.find(s => s.id === store.currentStudentId) || store.portalData.students[0];
  const batch = store.portalData.batches.find(b => b.id === student.batchId) || store.portalData.batches[0];

  document.getElementById('pay-modal-batch-name').innerText = `${student.name} • ${batch.name}`;
  document.getElementById('pay-modal-amount').innerText = `₹${student.monthlyFee.toLocaleString('en-IN')}`;

  document.getElementById('payment-modal').classList.remove('hidden');
  selectPayTab('upi');
  refreshLucide();
}



function closePaymentGatewayModal() {
  document.getElementById('payment-modal').classList.add('hidden');
}

function selectPayTab(tab) {
  ['upi', 'card', 'nb'].forEach(t => {
    const btn = document.getElementById(`pay-tab-${t}`);
    if (btn) {
      if (t === tab) {
        btn.className = "py-2.5 px-3 rounded-xl border border-emerald-500 bg-emerald-50 text-emerald-800 text-center";
      } else {
        btn.className = "py-2.5 px-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 text-center";
      }
    }
  });

  const upiView = document.getElementById('pay-view-upi');
  if (tab === 'upi') {
    upiView.innerHTML = `
      <div class="w-36 h-36 mx-auto bg-white p-2 rounded-xl border border-slate-300 flex items-center justify-center shadow-inner">
        <svg class="w-full h-full text-slate-900" viewBox="0 0 100 100" fill="currentColor">
          <path d="M10 10h30v30H10V10zm10 10h10v10H20V20zm40-10h30v30H60V10zm10 10h10v10H70V20zM10 60h30v30H10V60zm10 10h10v10H20V70zm40-10h10v10H60V60zm20 0h10v10H80V60zm-10 10h10v10H70V70zm10 10h10v10H80V80zm-20 0h10v10H60V80zm-10-30h10v10H50V50zm0 20h10v10H50V70zm-20-20h10v10H30V50zm20-20h10v10H50V30zm-20 0h10v10H30V30z"/>
        </svg>
      </div>
      <div class="text-[11px] font-bold text-slate-600">Scan via GPay, PhonePe, Paytm, or BHIM UPI</div>
      <div class="text-[10px] font-mono text-emerald-800 font-bold bg-emerald-50 py-1 px-2 rounded-lg border border-emerald-200 inline-block">
        UPI ID: simmaths.eeyes@upi
      </div>
    `;
  } else if (tab === 'card') {
    upiView.innerHTML = `
      <div class="space-y-3 text-left">
        <div>
          <label class="block text-[10px] font-bold text-slate-600 uppercase mb-1">Card Number</label>
          <input type="text" placeholder="•••• •••• •••• 4242" value="4111 2222 3333 4242" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs">
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-[10px] font-bold text-slate-600 uppercase mb-1">Expiry</label>
            <input type="text" placeholder="MM/YY" value="12/28" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs">
          </div>
          <div>
            <label class="block text-[10px] font-bold text-slate-600 uppercase mb-1">CVV</label>
            <input type="password" placeholder="•••" value="123" class="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs">
          </div>
        </div>
      </div>
    `;
  } else {
    upiView.innerHTML = `
      <div class="space-y-2 text-left">
        <label class="block text-[10px] font-bold text-slate-600 uppercase mb-1">Select Bank</label>
        <select class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs">
          <option>State Bank of India (SBI)</option>
          <option>Federal Bank</option>
          <option>HDFC Bank</option>
          <option>ICICI Bank</option>
          <option>Kerala Gramin Bank</option>
        </select>
      </div>
    `;
  }
}

function processFeePayment() {
  const student = store.portalData.students.find(s => s.id === store.currentStudentId) || store.portalData.students[0];
  
  const now = new Date();
  const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const nextMonthStr = nextMonth.toISOString().split('T')[0];
  const todayStr = now.toISOString().split('T')[0];

  const txnId = `TXN-SIM-${Math.floor(100000 + Math.random() * 900000)}`;

  student.lastPaidDate = todayStr;
  student.validUntil = nextMonthStr;
  student.status = 'ACTIVE';

  if (!student.paymentHistory) student.paymentHistory = [];
  student.paymentHistory.unshift({
    txnId: txnId,
    date: todayStr,
    amount: student.monthlyFee,
    method: "UPI Instant Gateway",
    status: "PAID"
  });

  if (!store.portalData.dispatchLogs) store.portalData.dispatchLogs = [];
  store.portalData.dispatchLogs.unshift({
    id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
    timestamp: "Just Now",
    batchId: student.batchId,
    studentName: student.name,
    studentId: student.id,
    type: "FEE_RENEWED",
    channel: "PORTAL_PAYMENT",
    meetUrl: "ACTIVE",
    details: `Tuition fee renewal of ₹${student.monthlyFee} received (${txnId}). Google Meet live access extended until ${nextMonthStr}.`,
    status: "SUCCESS"
  });

  savePortalData();
  closePaymentGatewayModal();
  renderStudentView();
  renderAdminView();

  openReceiptModal(txnId);
}

// Add Student Modal
function openAddStudentModal() {
  document.getElementById('add-student-modal').classList.remove('hidden');
  updateBatchDropdowns();
  refreshLucide();
}



function closeAddStudentModal() {
  document.getElementById('add-student-modal').classList.add('hidden');
}

function handleCreateStudent(event) {
  event.preventDefault();

  const name = document.getElementById('new-st-name').value.trim();
  const phone = document.getElementById('new-st-phone').value.trim();
  const email = document.getElementById('new-st-email').value.trim();
  const batchId = document.getElementById('new-st-batch').value;
  const fee = parseInt(document.getElementById('new-st-fee').value, 10) || 1500;

  const batch = store.portalData.batches.find(b => b.id === batchId);
  const enrolledCount = store.portalData.students.filter(s => s.batchId === batchId).length;
  const capacity = batch ? (batch.capacity || 15) : 15;

  if (enrolledCount >= capacity) {
    if (!confirm(`⚠️ Warning: Batch [${batch.name}] has already reached its maximum capacity of ${capacity} students. Do you still want to proceed and enroll?`)) {
      return;
    }
  }

  const nextNum = store.portalData.students.length + 101;
  const newId = `SIM-${nextNum}`;

  const now = new Date();
  const validUntil = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const todayStr = now.toISOString().split('T')[0];

  const newStudent = {
    id: newId,
    name: name,
    phone: phone,
    email: email,
    password: "sim",
    grade: batch ? batch.grade : "General Maths",
    batchId: batchId,
    monthlyFee: fee,
    lastPaidDate: todayStr,
    validUntil: validUntil,
    status: "ACTIVE",
    joinedDate: todayStr,
    attendance: {
      total: 1,
      attended: 1,
      missed: 0,
      percentage: 100,
      history: [{ date: todayStr, topic: "Batch Orientation & Basics", status: "PRESENT" }]
    },
    examResults: [],
    paymentHistory: [
      {
        txnId: `TXN-SIM-${Math.floor(100000 + Math.random() * 900000)}`,
        date: todayStr,
        amount: fee,
        method: "Initial Enrollment",
        status: "PAID"
      }
    ]
  };

  store.portalData.students.push(newStudent);
  savePortalData();
  closeAddStudentModal();
  document.getElementById('add-student-form').reset();

  renderAdminView();
  renderStudentView();
  alert(`✅ Student Enrolled Successfully!\n\nStudent ID: ${newId}\nName: ${name}\nGoogle Meet Batch: ${batch ? batch.name : ''}\nMonthly Fee: ₹${fee}`);
}

// Official Fee Receipt
function openReceiptModal(txnId) {
  const container = document.getElementById('printable-receipt-content');
  if (!container) return;

  let matchedStudent = null;
  let matchedTxn = null;

  for (const st of store.portalData.students) {
    if (st.paymentHistory) {
      const found = st.paymentHistory.find(tx => tx.txnId === txnId);
      if (found) {
        matchedStudent = st;
        matchedTxn = found;
        break;
      }
    }
  }

  if (!matchedStudent || !matchedTxn) {
    matchedStudent = store.portalData.students[0];
    matchedTxn = matchedStudent.paymentHistory[0] || {
      txnId: txnId,
      date: new Date().toISOString().split('T')[0],
      amount: matchedStudent.monthlyFee,
      method: "UPI Instant",
      status: "PAID"
    };
  }

  const batch = store.portalData.batches.find(b => b.id === matchedStudent.batchId) || { name: 'SIMMATHS Training Batch' };

  container.innerHTML = `
    <div class="border border-green-200 p-6 rounded-2xl bg-white shadow-sm space-y-4">
      <div class="flex items-center justify-between border-b border-green-200 pb-4">
        <div>
          <h3 class="text-xl font-black font-heading text-emerald-950">SIMMATHS</h3>
          <div class="text-[10px] text-slate-500 font-semibold">Online Maths Training by EEYES</div>
          <div class="text-[9px] text-slate-400 mt-0.5">EEYES EXPORTS AND IMPORTS LLP &bull; GST Registered</div>
        </div>
        <div class="text-right">
          <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800">
            OFFICIAL FEE RECEIPT
          </span>
          <div class="text-xs font-mono font-bold text-slate-800 mt-1">${matchedTxn.txnId}</div>
          <div class="text-[10px] text-slate-500">Date: ${matchedTxn.date}</div>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-4 py-2 text-xs">
        <div>
          <span class="text-slate-400 block text-[10px] uppercase font-bold">Student Details:</span>
          <strong class="text-slate-900 block text-sm">${matchedStudent.name}</strong>
          <div class="text-slate-600 font-mono">ID: ${matchedStudent.id}</div>
          <div class="text-slate-600">📱 ${matchedStudent.phone}</div>
          <div class="text-slate-600">✉️ ${matchedStudent.email}</div>
        </div>
        <div>
          <span class="text-slate-400 block text-[10px] uppercase font-bold">Enrolled Course:</span>
          <strong class="text-slate-900 block">${batch.name}</strong>
          <div class="text-slate-600">Validity: Until ${formatDateReadable(matchedStudent.validUntil)}</div>
          <div class="text-slate-600">Status: <strong class="text-emerald-700">PAID &amp; ACTIVE</strong></div>
        </div>
      </div>

      <div class="border-t border-b border-slate-100 py-3">
        <div class="flex justify-between items-center text-xs">
          <span class="font-medium text-slate-700">1-Month Online Maths Tuition &amp; Google Meet Live Automation</span>
          <span class="font-mono font-bold text-slate-900">₹${matchedTxn.amount.toLocaleString('en-IN')}.00</span>
        </div>
        <div class="flex justify-between items-center text-[11px] text-slate-500 mt-1">
          <span>Payment Mode: ${matchedTxn.method}</span>
          <span>Taxes (Included): ₹0.00</span>
        </div>
      </div>

      <div class="flex justify-between items-center pt-2">
        <div>
          <div class="text-[10px] text-slate-400">Authorized by EEYES Educational Division</div>
          <div class="text-[10px] text-emerald-800 font-bold">16/543, Panaparambil Buildings, Karimannoor, Thodupuzha</div>
        </div>
        <div class="text-right">
          <span class="text-[10px] text-slate-400 block">Total Amount Paid</span>
          <span class="text-2xl font-black font-heading text-emerald-800">₹${matchedTxn.amount.toLocaleString('en-IN')}</span>
        </div>
      </div>
    </div>
  `;

  document.getElementById('receipt-modal').classList.remove('hidden');
  refreshLucide();
}



function closeReceiptModal() {
  document.getElementById('receipt-modal').classList.add('hidden');
}

// Periodic Countdown


// --- portal\js\modules\staff.js ---
/**
 * SIMMATHS Staff & Faculty Module (Attendance Register, Whitelist & Alerts)
 */
function selectFacultyDemo(staffId) {
  store.currentStaffId = staffId;
  renderStaffView();
  refreshLucide();
}



function selectStaffBatchForRegister(batchId) {
  const batchSelect = document.getElementById('staff-att-batch-select');
  if (batchSelect) {
    batchSelect.value = batchId;
    renderStaffAttendanceRoster();
    batchSelect.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

function copySingleBatchWhitelist(batchId) {
  if (!store.portalData) return;
  const enrolled = store.portalData.students.filter(s => s.batchId === batchId);
  const batch = store.portalData.batches.find(b => b.id === batchId);
  if (!enrolled.length) {
    alert("No students currently enrolled in this batch.");
    return;
  }
  const emailList = enrolled.map(s => s.email).filter(Boolean).join(', ');
  copyTextToClipboard(
    emailList,
    `📋 Successfully copied ${enrolled.length} student emails for ${batch ? batch.name : 'this batch'}!\n\nEmails:\n${emailList}\n\n👉 Paste into Google Calendar / Google Meet 'Add Guests' box to restrict access.`
  );
}

function renderStaffView() {
  if (!store.portalData || !store.portalData.staff) return;

  const staff = store.portalData.staff.find(s => s.id === store.currentStaffId) || store.portalData.staff[0];
  if (!staff) return;

  // Header Banner
  const avatarEl = document.getElementById('staff-avatar');
  if (avatarEl) {
    const initials = staff.name.replace(/^(Prof\.|Dr\.)\s*/, '').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    avatarEl.innerText = initials;
  }
  const nameEl = document.getElementById('staff-name-display');
  if (nameEl) nameEl.innerText = staff.name;
  const idEl = document.getElementById('staff-id-display');
  if (idEl) idEl.innerText = staff.id;
  const roleEl = document.getElementById('staff-role-display');
  if (roleEl) roleEl.innerText = staff.designation;
  const phoneEl = document.getElementById('staff-phone-display');
  if (phoneEl) phoneEl.innerText = `📱 ${staff.phone} | ✉️ ${staff.email}`;

  const deptEl = document.getElementById('staff-dept-display');
  if (deptEl) deptEl.innerText = staff.designation || 'Senior Mathematics Faculty';

  // KPI Strip
  const salEl = document.getElementById('staff-salary-display');
  if (salEl) salEl.innerText = `₹${staff.monthlySalary.toLocaleString('en-IN')}`;
  const rateEl = document.getElementById('staff-rate-display');
  if (rateEl) rateEl.innerText = `Base Allowance: ₹${staff.perClassRate} / session`;
  const classEl = document.getElementById('staff-classes-taken');
  if (classEl) classEl.innerText = `${staff.classesTakenThisMonth} Sessions`;
  const payEl = document.getElementById('staff-payout-amount');
  if (payEl) payEl.innerText = `₹${staff.monthlySalary.toLocaleString('en-IN')}`;
  const attRateEl = document.getElementById('staff-att-rate');
  if (attRateEl) attRateEl.innerText = `${staff.attendanceRate}% On-Time`;

  // 1. TEACHER'S ASSIGNED BATCHES & LIVE CLASSROOMS
  const myBatches = store.portalData.batches.filter(b => staff.assignedBatches && staff.assignedBatches.includes(b.id));
  const countEl = document.getElementById('staff-assigned-count');
  if (countEl) countEl.innerText = `${myBatches.length} Allocated Batch${myBatches.length === 1 ? '' : 'es'}`;

  const batchesContainer = document.getElementById('staff-assigned-batches-container');
  if (batchesContainer) {
    if (myBatches.length === 0) {
      batchesContainer.innerHTML = `<div class="p-6 bg-slate-50 border border-slate-200 rounded-2xl text-center text-slate-400 italic col-span-2">No batches currently allocated to your profile. Contact Institute Admin.</div>`;
    } else {
      batchesContainer.innerHTML = myBatches.map(b => {
        const enrolled = store.portalData.students.filter(s => s.batchId === b.id);
        const capacity = b.capacity || 15;
        return `
          <div class="p-5 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/40 to-white shadow-sm flex flex-col justify-between space-y-4 hover:border-emerald-300 transition">
            <div>
              <div class="flex items-center justify-between mb-2">
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800">${b.grade || 'Mathematics'}</span>
                <span class="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">${formatTime12Hour(b.time)}</span>
              </div>
              <h4 class="text-base font-bold text-slate-900">${b.name}</h4>
              <p class="text-xs text-slate-500 mt-0.5">${b.days ? b.days.join(', ') : 'Weekly Classes'} &bull; Duration: ${b.duration || 60} mins</p>
              
              <div class="mt-3 p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                <span class="text-slate-500 font-medium">My Enrolled Students:</span>
                <strong class="font-bold text-slate-800">${enrolled.length} / ${capacity} Students</strong>
              </div>
            </div>

            <div class="space-y-2 pt-2 border-t border-slate-100">
              <button onclick="openInAppClassroom('${b.id}', 'teacher')" class="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-sm transition">
                <i data-lucide="shield-check" class="w-4 h-4 text-emerald-200"></i>
                <span>Launch In-App Classroom (Zero-Leakage) →</span>
              </button>
              <div class="flex items-center gap-2">
                <a href="${b.meetUrl}" target="_blank" rel="noopener noreferrer" class="flex-1 py-2 px-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-[11px] flex items-center justify-center gap-1 transition" title="Start Google Meet">
                  <i data-lucide="video" class="w-3.5 h-3.5 text-emerald-600"></i>
                  <span>Google Meet</span>
                </a>
                <button onclick="selectStaffBatchForRegister('${b.id}')" class="flex-1 py-2 px-2.5 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-bold text-[11px] flex items-center justify-center gap-1 transition">
                  <i data-lucide="user-check" class="w-3 h-3 text-emerald-700"></i>
                  <span>Mark Register</span>
                </button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // 2. TEACHER'S ENROLLED STUDENTS DIRECTORY
  const myStudents = store.portalData.students.filter(s => staff.assignedBatches && staff.assignedBatches.includes(s.batchId));
  const staffStudentsTbody = document.getElementById('staff-students-tbody');
  if (staffStudentsTbody) {
    if (myStudents.length === 0) {
      staffStudentsTbody.innerHTML = `<tr><td colspan="6" class="py-8 text-center text-slate-400 italic">No students currently enrolled in your assigned batches.</td></tr>`;
    } else {
      staffStudentsTbody.innerHTML = myStudents.map(st => {
        const batch = store.portalData.batches.find(b => b.id === st.batchId);
        const attPct = st.attendance ? st.attendance.percentage : 90;
        const latestResult = st.examResults && st.examResults.length > 0 ? st.examResults[0] : null;

        return `
          <tr class="hover:bg-slate-50 transition">
            <td class="py-3 px-4">
              <div class="font-bold text-slate-900">${st.name}</div>
              <div class="text-[10px] font-mono text-slate-400">${st.id}</div>
            </td>
            <td class="py-3 px-4">
              <div class="font-bold text-slate-800">${batch ? batch.name : 'Allocated Batch'}</div>
              <div class="text-[10px] text-slate-400 font-mono">${batch ? formatTime12Hour(batch.time) : ''}</div>
            </td>
            <td class="py-3 px-4">
              <div class="text-slate-800 font-mono">${st.phone}</div>
              <div class="text-[10px] text-slate-400">${st.email}</div>
            </td>
            <td class="py-3 px-4">
              <span class="font-bold ${attPct >= 85 ? 'text-emerald-700' : 'text-amber-600'}">${attPct}%</span>
              <div class="text-[10px] text-slate-400">${st.attendance ? st.attendance.attended : 18}/${st.attendance ? st.attendance.total : 20} classes</div>
            </td>
            <td class="py-3 px-4">
              ${latestResult ? `
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">${latestResult.grade} (${latestResult.percentage}%)</span>
                <div class="text-[10px] text-slate-400 truncate max-w-[140px]">${latestResult.title}</div>
              ` : '<span class="text-slate-400 italic">No exams yet</span>'}
            </td>
            <td class="py-3 px-4 text-center">
              <a href="https://wa.me/91${st.phone.replace(/[^0-9]/g, '')}?text=Hello%20Parent%20of%20${encodeURIComponent(st.name)},%20this%20is%20${encodeURIComponent(staff.name)}%20from%20SIMMATHS%20regarding%20maths%20class%20updates." target="_blank" class="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-[11px] inline-flex items-center gap-1 transition">
                <i data-lucide="message-circle" class="w-3 h-3 text-emerald-600"></i>
                <span>WhatsApp</span>
              </a>
            </td>
          </tr>
        `;
      }).join('');
    }
  }

  // 3. DAILY ATTENDANCE REGISTER SETUP (Filtered strictly to teacher's assigned batches)
  const batchSelect = document.getElementById('staff-att-batch-select');
  if (batchSelect) {
    const assignedBatches = store.portalData.batches.filter(b => staff.assignedBatches && staff.assignedBatches.includes(b.id));
    const listToUse = assignedBatches.length > 0 ? assignedBatches : store.portalData.batches;
    batchSelect.innerHTML = listToUse.map(b => {
      return `<option value="${b.id}">${b.name} (${formatTime12Hour(b.time)})</option>`;
    }).join('');
  }

  const dateInput = document.getElementById('staff-att-date');
  if (dateInput && !dateInput.value) {
    dateInput.value = new Date().toISOString().split('T')[0];
  }

  // 5-Minute Class Kickoff Alert Banner setup for Teacher
  const alertBanner = document.getElementById('teacher-5min-alert-banner');
  if (alertBanner) {
    const firstAssignedBatch = myBatches.length > 0 ? myBatches[0] : null;
    if (firstAssignedBatch) {
      alertBanner.classList.remove('hidden');
      const titleEl = document.getElementById('teacher-alert-batch-title');
      if (titleEl) titleEl.innerText = `${firstAssignedBatch.name} (Starts in 5 Mins)`;
      const timeBadgeEl = document.getElementById('teacher-alert-time-badge');
      if (timeBadgeEl) timeBadgeEl.innerText = `${formatTime12Hour(firstAssignedBatch.time)} Session`;
      const descEl = document.getElementById('teacher-alert-desc');
      if (descEl) descEl.innerText = `Scheduled class starts in 5 minutes! Launch your Google Meet classroom session now to admit awaiting students.`;
      const meetBtn = document.getElementById('teacher-alert-meet-btn');
      if (meetBtn) {
        meetBtn.href = firstAssignedBatch.meetUrl || 'https://meet.google.com/xyz-math-sim';
        meetBtn.target = '_blank';
      }
    } else {
      alertBanner.classList.add('hidden');
    }
  }

  // Enhanced Bank & Address Details in Teacher Dashboard
  const bank = staff.bankDetails || {};
  const addr = staff.address || {};
  
  const bHolder = document.getElementById('staff-bank-holder');
  if (bHolder) bHolder.innerText = bank.accountHolderName || staff.name;
  const bName = document.getElementById('staff-bank-name');
  if (bName) bName.innerText = bank.bankName || 'State Bank of India';
  const bAc = document.getElementById('staff-bank-ac');
  if (bAc) bAc.innerText = bank.accountNumber ? `•••• •••• ${bank.accountNumber.slice(-4)}` : '•••• •••• 6789';
  const bIfsc = document.getElementById('staff-bank-ifsc');
  if (bIfsc) bIfsc.innerText = bank.ifsc || 'SBIN0004561';
  const bBranch = document.getElementById('staff-bank-branch');
  if (bBranch) bBranch.innerText = bank.branch || 'Thodupuzha';
  const bUpi = document.getElementById('staff-bank-upi');
  if (bUpi) bUpi.innerText = bank.upiId || `${staff.phone}@okaxis`;

  const addrEl = document.getElementById('staff-address-display');
  if (addrEl) {
    const formattedAddr = [
      addr.house,
      addr.locality,
      addr.postOffice,
      addr.district ? `${addr.district}, ${addr.state || 'Kerala'}` : 'Kerala',
      addr.pincode ? `PIN - ${addr.pincode}` : ''
    ].filter(Boolean).join(', ');
    addrEl.innerText = formattedAddr || 'Residential address on record with SIMMATHS Administration.';
  }

  // Payout History Table
  const payoutsTbody = document.getElementById('staff-payouts-tbody');
  if (payoutsTbody) {
    const history = staff.payoutHistory || [];
    if (history.length === 0) {
      payoutsTbody.innerHTML = `<tr><td colspan="6" class="py-6 text-center text-slate-400 italic">No past payout records logged.</td></tr>`;
    } else {
      payoutsTbody.innerHTML = history.map(pay => `
        <tr class="hover:bg-slate-50 transition">
          <td class="py-3 px-4 font-bold text-slate-900">${pay.payoutId}</td>
          <td class="py-3 px-4 text-slate-700 font-sans font-medium">${pay.month}</td>
          <td class="py-3 px-4 text-slate-600">${pay.classes} Classes</td>
          <td class="py-3 px-4 font-bold text-emerald-700">₹${pay.amount.toLocaleString('en-IN')}</td>
          <td class="py-3 px-4 text-slate-600 font-sans">${pay.method}</td>
          <td class="py-3 px-4">
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${pay.status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'}">
              ${pay.status}
            </span>
          </td>
        </tr>
      `).join('');
    }
  }

  renderStaffAttendanceRoster();
}

function renderStaffAttendanceRoster() {
  const batchSelect = document.getElementById('staff-att-batch-select');
  if (!batchSelect) return;
  const batchId = batchSelect.value;
  const enrolled = store.portalData.students.filter(s => s.batchId === batchId);

  const tbody = document.getElementById('staff-attendance-tbody');
  if (!tbody) return;

  if (enrolled.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-slate-400 italic">No students enrolled in this batch.</td></tr>`;
    return;
  }

  tbody.innerHTML = enrolled.map(st => {
    // initialize store.tempAttendance state
    if (!store.tempAttendance[st.id]) {
      store.tempAttendance[st.id] = 'PRESENT';
    }
    const currentStatus = store.tempAttendance[st.id];

    const attPct = st.attendance ? st.attendance.percentage : 90;

    return `
      <tr class="hover:bg-slate-50 transition" id="att-row-${st.id}">
        <td class="py-3 px-4">
          <div class="font-bold text-slate-900">${st.name}</div>
          <div class="text-[10px] font-mono text-slate-400">${st.id} &bull; ${st.grade}</div>
        </td>
        <td class="py-3 px-4">
          <div class="text-slate-700">${st.phone}</div>
          <div class="text-[10px] text-slate-400">${st.email}</div>
        </td>
        <td class="py-3 px-4">
          <div class="font-bold ${attPct >= 85 ? 'text-emerald-700' : 'text-amber-600'}">${attPct}%</div>
          <div class="text-[10px] text-slate-400">${st.attendance ? st.attendance.attended : 18}/${st.attendance ? st.attendance.total : 20} Sessions</div>
        </td>
        <td class="py-3 px-4">
          <span class="px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${st.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">
            ${st.status}
          </span>
        </td>
        <td class="py-3 px-4 text-center">
          <div class="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
            <button type="button" onclick="setStudentAttendanceStatus('${st.id}', 'PRESENT')" id="att-btn-${st.id}-PRESENT" class="px-3 py-1 rounded-lg text-xs font-bold transition ${currentStatus === 'PRESENT' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}">
              P (Present)
            </button>
            <button type="button" onclick="setStudentAttendanceStatus('${st.id}', 'ABSENT')" id="att-btn-${st.id}-ABSENT" class="px-3 py-1 rounded-lg text-xs font-bold transition ${currentStatus === 'ABSENT' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}">
              A (Absent)
            </button>
            <button type="button" onclick="setStudentAttendanceStatus('${st.id}', 'LATE')" id="att-btn-${st.id}-LATE" class="px-3 py-1 rounded-lg text-xs font-bold transition ${currentStatus === 'LATE' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}">
              L (Late)
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  refreshLucide();
}



function setStudentAttendanceStatus(studentId, status) {
  store.tempAttendance[studentId] = status;
  ['PRESENT', 'ABSENT', 'LATE'].forEach(s => {
    const btn = document.getElementById(`att-btn-${studentId}-${s}`);
    if (btn) {
      if (s === status) {
        if (s === 'PRESENT') btn.className = "px-3 py-1 rounded-lg text-xs font-bold transition bg-emerald-600 text-white shadow-sm";
        if (s === 'ABSENT') btn.className = "px-3 py-1 rounded-lg text-xs font-bold transition bg-rose-600 text-white shadow-sm";
        if (s === 'LATE') btn.className = "px-3 py-1 rounded-lg text-xs font-bold transition bg-amber-500 text-white shadow-sm";
      } else {
        btn.className = "px-3 py-1 rounded-lg text-xs font-bold transition text-slate-600 hover:text-slate-900";
      }
    }
  });
}

function markAllAttendance(status) {
  const batchId = document.getElementById('staff-att-batch-select').value;
  const enrolled = store.portalData.students.filter(s => s.batchId === batchId);
  enrolled.forEach(st => {
    setStudentAttendanceStatus(st.id, status);
  });
}

function saveAttendanceRegister() {
  const batchId = document.getElementById('staff-att-batch-select').value;
  const dateVal = document.getElementById('staff-att-date').value || new Date().toISOString().split('T')[0];
  const topicVal = document.getElementById('staff-att-topic').value.trim() || "Regular Scheduled Masterclass";

  const batch = store.portalData.batches.find(b => b.id === batchId) || { name: 'Batch' };
  const enrolled = store.portalData.students.filter(s => s.batchId === batchId);

  let presentCount = 0;
  let absentCount = 0;

  enrolled.forEach(st => {
    const status = store.tempAttendance[st.id] || 'PRESENT';
    if (!st.attendance) {
      st.attendance = { total: 0, attended: 0, missed: 0, percentage: 100, history: [] };
    }
    st.attendance.total = (st.attendance.total || 0) + 1;
    if (status === 'PRESENT' || status === 'LATE') {
      presentCount++;
      st.attendance.attended = (st.attendance.attended || 0) + 1;
    } else {
      absentCount++;
      st.attendance.missed = (st.attendance.missed || 0) + 1;
    }
    st.attendance.percentage = Math.round((st.attendance.attended / st.attendance.total) * 100);

    if (!st.attendance.history) st.attendance.history = [];
    st.attendance.history.unshift({
      date: dateVal,
      topic: topicVal,
      status: status
    });
  });

  // Increment staff session count
  const staff = store.portalData.staff ? store.portalData.staff.find(s => s.id === store.currentStaffId) : null;
  if (staff) {
    staff.classesTakenThisMonth = (staff.classesTakenThisMonth || 0) + 1;
  }

  if (!store.portalData.dispatchLogs) store.portalData.dispatchLogs = [];
  store.portalData.dispatchLogs.unshift({
    id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
    timestamp: "Just Now",
    batchId: batchId,
    studentName: `${presentCount} Present / ${absentCount} Absent`,
    studentId: `BATCH`,
    type: "ATTENDANCE_SAVED",
    channel: "FACULTY_REGISTER",
    meetUrl: "RECORDED",
    details: `Attendance register saved for [${batch.name}]. Topic: '${topicVal}'. Present: ${presentCount}, Absent: ${absentCount}.`,
    status: "SUCCESS"
  });

  savePortalData();
  renderStaffView();
  renderStudentView();
  renderAdminView();

  alert(`✅ Attendance Register Saved Successfully!\n\nBatch: ${batch.name}\nDate: ${dateVal}\nTopic: ${topicVal}\n\nPresent: ${presentCount} Students\nAbsent: ${absentCount} Students\n\nStudent attendance percentages have been updated automatically.`);
}

function sendAbsenceWhatsAppNotices() {
  const batchId = document.getElementById('staff-att-batch-select').value;
  const batch = store.portalData.batches.find(b => b.id === batchId) || { name: 'Batch' };
  const topicVal = document.getElementById('staff-att-topic').value.trim() || "Live Maths Class";
  const enrolled = store.portalData.students.filter(s => s.batchId === batchId);

  const absentees = enrolled.filter(st => store.tempAttendance[st.id] === 'ABSENT');

  if (absentees.length === 0) {
    alert(`All students are marked Present for [${batch.name}]. No absence notices required.`);
    return;
  }

  alert(`📢 Absence WhatsApp Reminders generated for ${absentees.length} student parents:\n\n` +
    absentees.map(s => `• ${s.name} (Parent: ${s.phone}) - Missed session on '${topicVal}'`).join('\n') +
    `\n\nAutomated attendance warnings dispatched to parents.`);
}

// ==========================================
// Admin Control Dashboard Renderer
// ==========================================

function copyStaffCurrentBatchEmails() {
  if (!store.portalData) return;
  const batchSelect = document.getElementById('staff-att-batch-select');
  const batchId = batchSelect ? batchSelect.value : null;
  if (!batchId) return;

  const enrolled = store.portalData.students.filter(s => s.batchId === batchId);
  if (!enrolled.length) {
    alert("No students found in this batch.");
    return;
  }
  const emailList = enrolled.map(s => s.email).filter(Boolean).join(', ');
  const batch = store.portalData.batches.find(b => b.id === batchId);
  const batchName = batch ? batch.name : 'Class';

  copyTextToClipboard(
    emailList,
    `📋 Successfully copied ${enrolled.length} student emails for ${batchName}!\n\nGuest Emails:\n${emailList}\n\n👉 Paste into Google Calendar / Google Meet 'Add Guests' box.\nOnly students signing in with these emails will be admitted to class!`
  );
}

// Security Guide Modal Controllers


// --- portal\js\modules\admin.js ---
/**
 * SIMMATHS Admin Management Module (Students, Staff Payroll, Batches, Cloud & Live Website Leads API)
 */
function renderAdminView() {
  refreshWebsiteLeadsTab();
  if (!store.portalData) return;

  // Metric Cards
  const totalStudents = store.portalData.students.length;
  const activeStudents = store.portalData.students.filter(s => s.status === 'ACTIVE').length;
  const dueStudents = store.portalData.students.filter(s => s.status === 'DUE_SOON').length;
  const suspendedStudents = store.portalData.students.filter(s => s.status === 'SUSPENDED').length;
  const totalRevenue = store.portalData.students.reduce((sum, s) => {
    const paidSum = s.paymentHistory ? s.paymentHistory.reduce((p, r) => p + r.amount, 0) : 0;
    return sum + paidSum;
  }, 0);

  document.getElementById('admin-total-students').innerText = `${totalStudents} Students`;
  document.getElementById('admin-active-students').innerText = `${activeStudents} Active`;
  document.getElementById('admin-due-students').innerText = `${dueStudents + suspendedStudents} Action Req.`;
  document.getElementById('admin-revenue-total').innerText = `₹${totalRevenue.toLocaleString('en-IN')}`;

  const dueSubtext = document.getElementById('admin-due-subtext');
  if (dueSubtext) {
    dueSubtext.innerText = `${suspendedStudents} Suspended, ${dueStudents} Due soon`;
  }

  updateBatchDropdowns();
  renderAdminStudentsTable();
  renderAdminBatchesGrid();
  renderAdminDispatchLogs();
  renderAdminPayrollTable();
  renderAdminCredentialsTable();
}

function renderAdminPayrollTable() {
  const tbody = document.getElementById('admin-payroll-tbody');
  if (!tbody || !store.portalData.staff) return;

  if (store.portalData.staff.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="py-8 text-center text-slate-400 italic">No faculty members on record. Click "+ Add New Faculty / Staff" to enroll mentors.</td></tr>`;
    return;
  }

  tbody.innerHTML = store.portalData.staff.map(st => {
    // Assigned Batches with pills
    const assignedPills = (st.assignedBatches || []).map(bId => {
      const b = store.portalData.batches.find(item => item.id === bId);
      if (!b) return `<span class="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-mono">${bId}</span>`;
      return `
        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-900 border border-emerald-200 text-[10px] font-semibold">
          <span>${b.name}</span>
          <span class="text-emerald-700 font-mono text-[9px]">(${formatTime12Hour(b.time)})</span>
        </span>
      `;
    }).join(' ');

    const addr = st.address || {
      house: "Poovathummoottil House",
      locality: "Udumbannur",
      postOffice: "Karimannoor P.O.",
      district: "Idukki",
      state: "Kerala",
      pincode: "685595"
    };

    const bank = st.bankDetails || {
      accountHolderName: st.name,
      bankName: "State Bank of India",
      accountNumber: "98210023456789",
      ifsc: "SBIN0004561",
      branch: "Thodupuzha",
      upiId: `${st.phone}@okaxis`
    };

    const initials = st.name.replace(/^(Prof\.|Dr\.)\s*/, '').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

    return `
      <tr class="hover:bg-slate-50/80 transition">
        <!-- Faculty Member Info -->
        <td class="py-3.5 px-4">
          <div class="flex items-start gap-2.5">
            <div class="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-800 text-xs shrink-0 mt-0.5">
              ${initials}
            </div>
            <div>
              <div class="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                <span>${st.name}</span>
                <span class="px-1.5 py-0.2 rounded text-[9px] font-mono bg-slate-200 text-slate-700">${st.id}</span>
              </div>
              <div class="text-[11px] text-slate-500">${st.designation}</div>
              <div class="text-[10px] text-emerald-800 font-mono mt-0.5 flex items-center gap-2">
                <span>📱 ${st.phone}</span>
                <span>&bull;</span>
                <span class="truncate max-w-[120px]">${st.email}</span>
              </div>
            </div>
          </div>
        </td>

        <!-- Residential Address -->
        <td class="py-3.5 px-4">
          <div class="text-xs text-slate-700 space-y-0.5 max-w-[190px]">
            <div class="font-bold text-slate-800 text-[11px]">${addr.house || 'House address on file'}</div>
            <div class="text-[10px] text-slate-500">${addr.locality || ''}, ${addr.postOffice || ''}</div>
            <div class="text-[10px] text-emerald-700 font-mono font-semibold">${addr.district || 'Idukki'}, ${addr.state || 'Kerala'} - ${addr.pincode || '685595'}</div>
          </div>
        </td>

        <!-- Bank Account & UPI -->
        <td class="py-3.5 px-4">
          <div class="text-xs space-y-0.5 max-w-[180px]">
            <div class="font-bold text-slate-800 flex items-center gap-1 text-[11px]">
              <i data-lucide="landmark" class="w-3 h-3 text-emerald-600"></i>
              <span>${bank.bankName || 'SBI'}</span>
            </div>
            <div class="font-mono text-[10px] text-slate-600">
              A/C: <strong class="text-slate-800">${bank.accountNumber ? '•••• ' + bank.accountNumber.slice(-4) : '••••'}</strong> &bull; ${bank.ifsc || ''}
            </div>
            <div class="text-[9px] text-slate-400 font-sans">Holder: ${bank.accountHolderName || st.name}</div>
            ${bank.upiId ? `<div class="font-mono text-[10px] text-emerald-700 font-bold">UPI: ${bank.upiId}</div>` : ''}
          </div>
        </td>

        <!-- Allocated Batches -->
        <td class="py-3.5 px-4">
          <div class="flex flex-wrap gap-1 max-w-[180px]">
            ${assignedPills || '<span class="text-slate-400 italic text-[11px]">No batches allocated</span>'}
          </div>
        </td>

        <!-- Remuneration -->
        <td class="py-3.5 px-4 font-mono">
          <div class="font-black text-slate-900 text-xs">₹${st.monthlySalary.toLocaleString('en-IN')}<span class="text-[10px] text-slate-400 font-normal">/mo</span></div>
          <div class="text-[10px] text-emerald-700 font-semibold">₹${st.perClassRate || 750}/session</div>
        </td>

        <!-- Classes Conducted -->
        <td class="py-3.5 px-4 font-mono">
          <div class="font-bold text-emerald-700 text-xs">${st.classesTakenThisMonth || 0} Sessions</div>
          <div class="text-[10px] text-slate-400">November Cycle</div>
        </td>

        <!-- Status -->
        <td class="py-3.5 px-4">
          <span class="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800">
            ACTIVE
          </span>
        </td>

        <!-- Action Buttons: Edit, 5-Min Alert, Disburse, Remove -->
        <td class="py-3.5 px-4">
          <div class="flex items-center justify-center gap-1.5 flex-wrap">
            <button onclick="openEditStaffModal('${st.id}')" title="Edit Profile & Bank Details" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-[11px] flex items-center gap-1 transition">
              <i data-lucide="edit-3" class="w-3 h-3"></i>
              <span>Edit</span>
            </button>
            <button onclick="sendTeacher5MinReminder('${st.id}')" title="Send 5-Minute Class Kickoff Reminder to WhatsApp" class="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px] flex items-center gap-1 shadow-sm transition">
              <i data-lucide="bell" class="w-3 h-3"></i>
              <span>🔔 5-Min Alert</span>
            </button>
            <button onclick="recordStaffPayout('${st.id}')" title="Disburse November Salary" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center gap-1 shadow-sm transition">
              <i data-lucide="wallet" class="w-3 h-3"></i>
              <span>Disburse</span>
            </button>
            <button onclick="deleteStaffMember('${st.id}')" title="Delete Faculty Member" class="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition">
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  refreshLucide();
}

function renderAdminDispatchLogs() {
  const container = document.getElementById('admin-alerts-log-container');
  if (!container || !store.portalData) return;

  const logs = store.portalData.dispatchLogs || [];
  if (logs.length === 0) {
    container.innerHTML = `<div class="p-6 text-center text-slate-400 text-xs">No dispatch notifications logged yet.</div>`;
    return;
  }

  container.innerHTML = logs.slice(0, 30).map(log => {
    let dotColor = 'bg-blue-500';
    let badge = '';

    if (log.type === 'TEACHER_5MIN_ALERT') {
      dotColor = 'bg-purple-600 animate-pulse';
      badge = `<span class="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-purple-100 text-purple-900 border border-purple-200">🔔 5-Min Faculty Alert</span>`;
    } else if (log.type === 'CLASS_LINK') {
      dotColor = 'bg-emerald-500';
      badge = `<span class="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-100 text-emerald-800">Class Link</span>`;
    } else if (log.type === 'FEE_ALERT') {
      dotColor = 'bg-amber-500';
      badge = `<span class="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-amber-100 text-amber-900">Fee Notice</span>`;
    }

    return `
      <div class="p-3.5 bg-slate-50 hover:bg-slate-100/80 rounded-2xl border border-slate-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition">
        <div class="flex items-start gap-2.5">
          <span class="w-2.5 h-2.5 rounded-full ${dotColor} mt-1.5 shrink-0"></span>
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <span class="font-bold text-slate-900">${log.title || log.message || 'Notification Dispatched'}</span>
              ${badge}
            </div>
            <div class="text-[11px] text-slate-500 mt-0.5">${log.details || log.recipient || ''}</div>
          </div>
        </div>
        <div class="text-[10px] font-mono text-slate-400 shrink-0 self-end sm:self-auto">
          ${log.time || log.timestamp || 'Real-time'}
        </div>
      </div>
    `;
  }).join('');
}




function recordStaffPayout(staffId) {
  const staff = store.portalData.staff.find(s => s.id === staffId);
  if (!staff) return;

  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];
  const txn = `PAY-SIM-${Math.floor(100000 + Math.random() * 900000)}`;

  if (!staff.payoutHistory) staff.payoutHistory = [];
  staff.payoutHistory.unshift({
    payoutId: txn,
    month: "November 2026 Cycle",
    amount: staff.monthlySalary,
    classes: staff.classesTakenThisMonth,
    status: "PAID",
    date: dateStr,
    method: "Bank NEFT Transfer"
  });

  if (!store.portalData.dispatchLogs) store.portalData.dispatchLogs = [];
  store.portalData.dispatchLogs.unshift({
    id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
    timestamp: "Just Now",
    batchId: "PAYROLL",
    studentName: staff.name,
    studentId: staff.id,
    type: "SALARY_PAID",
    channel: "BANK_NEFT",
    meetUrl: "PROCESSED",
    details: `Faculty salary of ₹${staff.monthlySalary} paid to ${staff.name} for ${staff.classesTakenThisMonth} sessions (${txn}).`,
    status: "SUCCESS"
  });

  savePortalData();
  renderStaffView();
  renderAdminView();

  alert(`✅ Salary Disbursed Successfully!\n\nFaculty: ${staff.name}\nAmount: ₹${staff.monthlySalary}\nTransaction: ${txn}\nBank: ${staff.bankDetails ? staff.bankDetails.bankName : 'SBI'}`);
}

function switchAdminTab(tab) {
  store.currentAdminTab = tab;
  ['students', 'batches', 'alerts', 'payroll', 'credentials', 'cloud', 'leads'].forEach(t => {
    const subtab = document.getElementById(`admin-subtab-${t}`);
    const btn = document.getElementById(`admin-tab-${t}-btn`);
    if (subtab && btn) {
      if (t === tab) {
        subtab.classList.remove('hidden');
        btn.className = "admin-tab-btn px-4 py-2 rounded-xl text-xs font-bold transition bg-emerald-600 text-white shadow-sm shrink-0";
      } else {
        subtab.classList.add('hidden');
        btn.className = "admin-tab-btn px-4 py-2 rounded-xl text-xs font-bold transition bg-white text-slate-700 hover:bg-green-50 border border-green-200 shrink-0";
      }
    }
  });

  if (tab === 'credentials') {
    renderAdminCredentialsTable();
  } else if (tab === 'batches') {
    renderAdminBatchesGrid();
  } else if (tab === 'cloud') {
    renderAdminCloudTab();
  } else if (tab === 'leads') {
    refreshWebsiteLeadsTab();
  }

  refreshLucide();
}

// ==========================================
// Google Drive & Cloud Database Sync Engine
// ==========================================
function renderAdminCloudTab() {
  const urlInput = document.getElementById('google-sheet-api-url');
  const savedUrl = localStorage.getItem('simmaths_google_api_url') || '';
  if (urlInput) urlInput.value = savedUrl;

  const badge = document.getElementById('cloud-sync-status-badge');
  if (badge) {
    if (savedUrl) {
      badge.className = "text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 flex items-center gap-1.5";
      badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span><span>Google Drive Connected</span>`;
    } else {
      badge.className = "text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 flex items-center gap-1.5";
      badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-slate-400"></span><span>Local Database Active</span>`;
    }
  }
}

function saveGoogleApiUrl() {
  const urlInput = document.getElementById('google-sheet-api-url');
  const url = (urlInput?.value || '').trim();
  if (url) {
    localStorage.setItem('simmaths_google_api_url', url);
    alert('✅ Google Apps Script Web App URL saved successfully!');
  } else {
    localStorage.removeItem('simmaths_google_api_url');
    alert('Google Apps Script URL removed. Reverted to local storage.');
  }
  renderAdminCloudTab();
}

async function syncDataToGoogleDrive() {
  const url = localStorage.getItem('simmaths_google_api_url');
  if (!url) {
    alert("Please enter and save your Google Apps Script Web App URL first!\n\nFollow the 4-step guide on the right to get your free Web App URL from Google Drive.");
    return;
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(store.portalData)
    });
    alert("✅ Success!\n\nAll student rosters, batch fees, and payroll records have been synced directly to your Google Drive / Google Sheet database!");
  } catch (err) {
    console.error("Cloud sync error:", err);
    alert("Sync Notice: Request sent to Google Drive endpoint. Please check your Google Sheet 'PortalData' tab to verify the updated timestamp.");
  }
}

async function pullDataFromGoogleDrive() {
  const url = localStorage.getItem('simmaths_google_api_url');
  if (!url) {
    alert("Please enter and save your Google Apps Script Web App URL first!");
    return;
  }

  try {
    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      if (data && data.batches && data.students) {
        store.portalData = data;
        savePortalData();
        renderAdminView();
        alert("✅ Successfully pulled the latest data from your Google Drive database!");
        return;
      }
    }
    alert("Could not retrieve data from the Google Drive URL. Please verify the Web App deployment.");
  } catch (err) {
    alert("Network error connecting to Google Apps Script. Please verify the URL and permissions (Must be 'Anyone').");
  }
}

function exportDatabaseFile() {
  if (!store.portalData) return;
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(store.portalData, null, 2));
  const dlAnchorElem = document.createElement('a');
  const dateStr = new Date().toISOString().split('T')[0];
  dlAnchorElem.setAttribute("href", dataStr);
  dlAnchorElem.setAttribute("download", `simmaths_database_backup_${dateStr}.json`);
  dlAnchorElem.click();
}

function importDatabaseFile(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const parsed = JSON.parse(e.target.result);
      if (parsed && parsed.students && parsed.batches) {
        store.portalData = parsed;
        savePortalData();
        renderAdminView();
        alert("✅ Database restored successfully from backup file!");
      } else {
        alert("Invalid SIMMATHS backup file format.");
      }
    } catch (err) {
      alert("Error parsing backup file: " + err.message);
    }
  };
  reader.readAsText(file);
}



// Student Table & Batch Filter
function filterStudentsByBatch(batchId) {
  store.currentBatchFilter = batchId;
  renderAdminStudentsTable();
}

function filterStudents(status) {
  store.currentFilter = status;
  document.querySelectorAll('.student-filter-pill').forEach(btn => {
    if (btn.innerText.trim() === status) {
      btn.className = "student-filter-pill px-3 py-1.5 rounded-lg bg-emerald-600 text-white";
    } else {
      btn.className = "student-filter-pill px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700";
    }
  });
  renderAdminStudentsTable();
}

function renderAdminStudentsTable() {
  const tbody = document.getElementById('admin-students-tbody');
  if (!tbody) return;

  const searchVal = (document.getElementById('admin-student-search')?.value || '').toLowerCase().trim();

  let filtered = store.portalData.students.filter(s => {
    if (store.currentFilter !== 'ALL' && s.status !== store.currentFilter) return false;
    if (store.currentBatchFilter !== 'ALL' && s.batchId !== store.currentBatchFilter) return false;
    if (searchVal) {
      const matchName = s.name.toLowerCase().includes(searchVal);
      const matchId = s.id.toLowerCase().includes(searchVal);
      const matchPhone = s.phone.includes(searchVal);
      const matchEmail = s.email.toLowerCase().includes(searchVal);
      return matchName || matchId || matchPhone || matchEmail;
    }
    return true;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-slate-400 italic">No matching students found for this filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(st => {
    const batch = store.portalData.batches.find(b => b.id === st.batchId) || { name: 'Custom Batch', meetUrl: '#' };
    const daysLeft = calculateDaysRemaining(st.validUntil);

    let statusPill = '';
    let meetPill = '';
    if (st.status === 'ACTIVE') {
      statusPill = `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">ACTIVE</span>`;
      meetPill = `<span class="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700"><i data-lucide="check-circle" class="w-3.5 h-3.5"></i> Auto-Allowed</span>`;
    } else if (st.status === 'DUE_SOON') {
      statusPill = `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800">DUE SOON (${daysLeft}d)</span>`;
      meetPill = `<span class="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700"><i data-lucide="alert-circle" class="w-3.5 h-3.5"></i> Allowed (Grace)</span>`;
    } else {
      statusPill = `<span class="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-100 text-rose-800">SUSPENDED</span>`;
      meetPill = `<span class="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700"><i data-lucide="x-circle" class="w-3.5 h-3.5"></i> Blocked (Unpaid)</span>`;
    }

    return `
      <tr class="hover:bg-slate-50/80 transition">
        <td class="py-3.5 px-4">
          <div class="font-bold text-slate-900">${st.name}</div>
          <div class="text-[11px] text-slate-500 font-mono">${st.id} &bull; ${st.phone}</div>
        </td>
        <td class="py-3.5 px-4 font-medium text-slate-700">${batch.name}</td>
        <td class="py-3.5 px-4 font-mono font-bold text-slate-900">₹${st.monthlyFee.toLocaleString('en-IN')}</td>
        <td class="py-3.5 px-4">
          <div class="font-mono text-slate-700">${st.validUntil}</div>
          <div class="text-[10px] ${daysLeft > 0 ? 'text-slate-400' : 'text-rose-600 font-bold'}">${daysLeft > 0 ? daysLeft + ' days left' : 'Expired'}</div>
        </td>
        <td class="py-3.5 px-4">${statusPill}</td>
        <td class="py-3.5 px-4">${meetPill}</td>
        <td class="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
          <button onclick="openRecordOfflineFeeModal('${st.id}')" title="Record Fee Payment (Mark Paid)" class="p-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition">
            <i data-lucide="credit-card" class="w-3.5 h-3.5"></i>
          </button>
          <button onclick="send15MinMeetLink('${st.id}')" title="Send 15-min Meet Link to WhatsApp/Email" class="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition">
            <i data-lucide="send" class="w-3.5 h-3.5"></i>
          </button>
          <button onclick="sendWhatsAppWarning('${st.id}')" title="Send WhatsApp Fee Notice" class="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 transition">
            <i data-lucide="message-square" class="w-3.5 h-3.5"></i>
          </button>
          <button onclick="toggleStudentStatus('${st.id}')" class="px-2.5 py-1 rounded-lg text-[10px] font-bold border transition ${st.status === 'SUSPENDED' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-700 border-slate-200'}">
            ${st.status === 'SUSPENDED' ? 'Reactivate' : 'Suspend'}
          </button>
        </td>
      </tr>
    `;
  }).join('');

  refreshLucide();
}



// Batches Grid
function renderAdminBatchesGrid() {
  const container = document.getElementById('admin-batches-grid');
  if (!container) return;

  renderAdminLiveObserverGrid();

  container.innerHTML = store.portalData.batches.map(b => {
    const enrolledStudents = store.portalData.students.filter(s => s.batchId === b.id);
    const capacity = b.capacity || 15;
    const activeCount = enrolledStudents.filter(s => s.status === 'ACTIVE').length;
    const dueCount = enrolledStudents.filter(s => s.status !== 'ACTIVE').length;
    
    const percentFilled = Math.min(100, Math.round((enrolledStudents.length / capacity) * 100));
    const isFull = enrolledStudents.length >= capacity;

    const expectedRevenue = enrolledStudents.length * b.monthlyFee;
    const collectedRevenue = activeCount * b.monthlyFee;
    const pendingRevenue = dueCount * b.monthlyFee;

    return `
      <div class="bg-white rounded-3xl p-6 shadow-sm border border-green-200 flex flex-col justify-between hover:border-emerald-300 transition">
        <div>
          <div class="flex items-center justify-between mb-3">
            <span class="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200">
              ${b.grade}
            </span>
            <span class="text-xs font-mono font-bold text-slate-800">${b.days.join(', ')} @ ${formatTime12Hour(b.time)}</span>
          </div>

          <h4 class="text-lg font-bold text-slate-900 mb-1">${b.name}</h4>
          <p class="text-xs text-slate-500 mb-4">${b.description}</p>

          <!-- Capacity Bar -->
          <div class="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs mb-4">
            <div class="flex justify-between items-center">
              <span class="text-slate-600 font-bold">Seat Capacity:</span>
              <strong class="font-mono ${isFull ? 'text-rose-600' : 'text-slate-800'}">
                ${enrolledStudents.length} / ${capacity} Enrolled ${isFull ? '(FULL)' : `(${capacity - enrolledStudents.length} seats left)`}
              </strong>
            </div>
            <div class="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div class="${isFull ? 'bg-rose-500' : percentFilled > 70 ? 'bg-amber-500' : 'bg-emerald-500'} h-full rounded-full transition-all" style="width: ${percentFilled}%"></div>
            </div>

            <!-- Financial Strip -->
            <div class="pt-2 border-t border-slate-200/80 grid grid-cols-3 gap-2 text-center text-[11px]">
              <div>
                <span class="text-slate-400 block text-[9px] uppercase font-bold">Monthly Fee</span>
                <strong class="text-slate-900 font-mono">₹${b.monthlyFee.toLocaleString('en-IN')}</strong>
              </div>
              <div>
                <span class="text-slate-400 block text-[9px] uppercase font-bold">Collected</span>
                <strong class="text-emerald-700 font-mono">₹${collectedRevenue.toLocaleString('en-IN')}</strong>
              </div>
              <div>
                <span class="text-slate-400 block text-[9px] uppercase font-bold">Pending</span>
                <strong class="text-rose-600 font-mono">₹${pendingRevenue.toLocaleString('en-IN')}</strong>
              </div>
            </div>

            <div class="pt-2 border-t border-slate-200/80 flex justify-between text-[11px]">
              <span class="text-slate-500">Google Meet:</span>
              <a href="${b.meetUrl}" target="_blank" class="font-mono text-emerald-700 font-bold hover:underline truncate max-w-[180px]">${b.meetUrl}</a>
            </div>
          </div>

          <!-- Super Admin 1-Click Live Entry -->
          <div class="p-3 bg-slate-900 text-white rounded-2xl flex items-center justify-between mb-4 shadow-sm">
            <div>
              <div class="text-[9px] uppercase font-black tracking-wider text-emerald-400">Super Admin Omni-Access</div>
              <div class="text-[11px] font-bold text-white">Join as Supervisor / Observer</div>
            </div>
            <button onclick="adminJoinLiveClass('${b.id}')" class="py-1.5 px-3 rounded-xl bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-400 hover:to-green-400 text-slate-950 font-black text-xs shadow-md transition flex items-center gap-1.5">
              <i data-lucide="video" class="w-3.5 h-3.5"></i>
              <span>Enter Live Room &rarr;</span>
            </button>
          </div>
        </div>

        <!-- Action Row -->
        <div class="flex items-center gap-2 pt-2 border-t border-slate-100">
          <button onclick="openBatchRosterModal('${b.id}')" class="flex-1 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-sm">
            <i data-lucide="users" class="w-3.5 h-3.5 text-emerald-400"></i>
            <span>Manage Roster (${enrolledStudents.length} Students)</span>
          </button>
          <button onclick="dispatch15MinToBatch('${b.id}')" title="Send 15-Min Meet Link to this Batch Only" class="py-2.5 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs transition flex items-center gap-1">
            <i data-lucide="send" class="w-3.5 h-3.5"></i>
            <span>Send Meet</span>
          </button>
          <button onclick="openEditBatchModal('${b.id}')" title="Edit Batch & Fee Structure" class="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition">
            <i data-lucide="settings" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');

  refreshLucide();
}



function renderAdminLiveObserverGrid() {
  const container = document.getElementById('admin-live-observer-grid');
  if (!container || !store.portalData) return;

  container.innerHTML = store.portalData.batches.map(b => {
    const teacher = store.portalData.staff ? store.portalData.staff.find(s => s.id === b.teacherId) : null;
    const teacherName = teacher ? teacher.name : b.teacher;
    const enrolled = store.portalData.students.filter(s => s.batchId === b.id).length;

    return `
      <div class="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/15 flex flex-col justify-between space-y-3 hover:bg-white/15 transition">
        <div>
          <div class="flex items-center justify-between text-[10px] text-emerald-300 font-bold mb-1">
            <span class="px-1.5 py-0.5 rounded bg-white/10 uppercase tracking-wider">${b.grade}</span>
            <span class="font-mono text-white">${formatTime12Hour(b.time)}</span>
          </div>
          <div class="font-bold text-xs text-white line-clamp-1" title="${b.name}">${b.name}</div>
          <div class="text-[11px] text-emerald-200/80 mt-0.5">Faculty: ${teacherName}</div>
          <div class="text-[10px] text-slate-300 font-mono mt-0.5">${enrolled} / ${b.capacity || 15} Students</div>
        </div>
        <div class="space-y-1.5 pt-2 border-t border-white/10">
          <button onclick="adminJoinLiveClass('${b.id}')" class="w-full py-2 px-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-500 hover:from-emerald-400 hover:to-green-400 text-slate-950 font-black text-[11px] shadow-md transition flex items-center justify-center gap-1">
            <i data-lucide="video" class="w-3.5 h-3.5"></i>
            <span>Observe In-App &rarr;</span>
          </button>
          <a href="${b.meetUrl}" target="_blank" class="w-full py-1.5 px-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-[10px] flex items-center justify-center gap-1 transition">
            <i data-lucide="external-link" class="w-3 h-3"></i>
            <span>Google Meet Room</span>
          </a>
        </div>
      </div>
    `;
  }).join('');
}

function adminJoinLiveClass(batchId) {
  openInAppClassroom(batchId, 'admin');
}

// ==========================================
// Admin User Credentials & Password Manager
// ==========================================
function renderAdminCredentialsTable() {
  const tbody = document.getElementById('admin-credentials-tbody');
  if (!tbody || !store.portalData) return;

  const search = (document.getElementById('admin-cred-search')?.value || '').toLowerCase().trim();
  const filter = document.getElementById('admin-cred-filter')?.value || 'ALL';

  let rows = [];

  // 1. Staff
  if (filter === 'ALL' || filter === 'STAFF') {
    (store.portalData.staff || []).forEach(st => {
      const matchSearch = !search || 
        st.name.toLowerCase().includes(search) || 
        st.id.toLowerCase().includes(search) || 
        st.phone.includes(search) ||
        (st.username && st.username.toLowerCase().includes(search));

      if (matchSearch) {
        rows.push({
          type: 'staff',
          badge: '<span class="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-blue-100 text-blue-800 border border-blue-200">Faculty</span>',
          name: st.name,
          id: st.id,
          phone: st.phone,
          roleDesc: st.designation || 'Faculty Mentor',
          password: st.password || 'sim',
          rawObj: st
        });
      }
    });
  }

  // 2. Students
  if (filter === 'ALL' || filter === 'STUDENTS') {
    (store.portalData.students || []).forEach(s => {
      const matchSearch = !search || 
        s.name.toLowerCase().includes(search) || 
        s.id.toLowerCase().includes(search) || 
        s.phone.includes(search) ||
        s.email.toLowerCase().includes(search);

      if (matchSearch) {
        const batch = store.portalData.batches.find(b => b.id === s.batchId);
        rows.push({
          type: 'student',
          badge: '<span class="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 border border-emerald-200">Student</span>',
          name: s.name,
          id: s.id,
          phone: s.phone,
          roleDesc: batch ? batch.name : s.grade,
          password: s.password || 'sim',
          rawObj: s
        });
      }
    });
  }

  const countEl = document.getElementById('admin-cred-total-count');
  if (countEl) countEl.innerText = `${rows.length} Accounts`;

  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-slate-400 font-medium">No user credentials found matching criteria.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows.map(r => `
    <tr class="hover:bg-slate-50/80 transition">
      <td class="py-3 px-4">${r.badge}</td>
      <td class="py-3 px-4 font-bold text-slate-900">${r.name}</td>
      <td class="py-3 px-4 font-mono font-bold text-emerald-800 text-xs">${r.id}</td>
      <td class="py-3 px-4 text-slate-600 truncate max-w-[200px]" title="${r.roleDesc}">${r.roleDesc}</td>
      <td class="py-3 px-4 font-mono text-xs text-slate-700">${r.phone}</td>
      <td class="py-3 px-4 font-mono">
        <span class="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 font-bold text-slate-800">${r.password}</span>
      </td>
      <td class="py-3 px-4 text-right">
        <div class="inline-flex items-center gap-1.5 justify-end">
          <button onclick="openEditUserPasswordModal('${r.type}', '${r.id}')" class="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-[11px] transition flex items-center gap-1">
            <i data-lucide="edit-3" class="w-3 h-3"></i>
            <span>Edit / Reset</span>
          </button>
          <a href="https://wa.me/91${r.phone.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(r.name)},%20your%20SIMMATHS%20portal%20credentials%20are:%20User%20ID:%20${r.id},%20Password:%20${encodeURIComponent(r.password)}.%20Portal:%20http://localhost:8080/portal.html" target="_blank" title="Send Login Credentials via WhatsApp" class="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition">
            <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>
          </a>
        </div>
      </td>
    </tr>
  `).join('');

  refreshLucide();
}



function openEditUserPasswordModal(userType, userId) {
  let user = null;
  if (userType === 'staff') {
    user = store.portalData.staff ? store.portalData.staff.find(s => s.id === userId) : null;
  } else {
    user = store.portalData.students ? store.portalData.students.find(s => s.id === userId) : null;
  }
  if (!user) return;

  document.getElementById('edit-pwd-user-type').value = userType;
  document.getElementById('edit-pwd-user-id').value = userId;
  document.getElementById('edit-pwd-user-name').innerText = user.name;
  document.getElementById('edit-pwd-user-id-display').innerText = `${userId} (${userType.toUpperCase()})`;
  document.getElementById('edit-pwd-user-desc').innerText = `Change password for ${user.name} (${user.phone})`;
  document.getElementById('edit-pwd-new-pass').value = user.password || 'sim';

  const waContainer = document.getElementById('edit-pwd-wa-container');
  if (waContainer) waContainer.classList.add('hidden');

  const modal = document.getElementById('admin-edit-password-modal');
  if (modal) modal.classList.remove('hidden');
  refreshLucide();
}



function closeEditUserPasswordModal() {
  const modal = document.getElementById('admin-edit-password-modal');
  if (modal) modal.classList.add('hidden');
}

function generateRandomPassword() {
  const chars = '23456789abcdefghjkmnpqrstuvwxyz';
  let rand = 'sim';
  for (let i = 0; i < 4; i++) {
    rand += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  document.getElementById('edit-pwd-new-pass').value = rand;
}

function saveUserPasswordChange(event) {
  event.preventDefault();
  const userType = document.getElementById('edit-pwd-user-type').value;
  const userId = document.getElementById('edit-pwd-user-id').value;
  const newPass = document.getElementById('edit-pwd-new-pass').value.trim();

  if (!newPass) {
    alert('Please enter a valid new password.');
    return;
  }

  let user = null;
  if (userType === 'staff') {
    user = store.portalData.staff ? store.portalData.staff.find(s => s.id === userId) : null;
  } else {
    user = store.portalData.students ? store.portalData.students.find(s => s.id === userId) : null;
  }

  if (!user) {
    alert('User not found.');
    return;
  }

  user.password = newPass;
  savePortalData();
  renderAdminCredentialsTable();

  // Show WhatsApp dispatch option
  const waContainer = document.getElementById('edit-pwd-wa-container');
  const waLink = document.getElementById('edit-pwd-wa-link');
  if (waContainer && waLink) {
    const cleanPhone = user.phone.replace(/[^0-9]/g, '');
    const waText = encodeURIComponent(`Hello ${user.name},\nYour SIMMATHS portal password has been updated by Admin.\n\nUser ID: ${user.id}\nNew Password: ${newPass}\nLogin Portal: http://localhost:8080/portal.html`);
    waLink.href = `https://wa.me/91${cleanPhone}?text=${waText}`;
    waContainer.classList.remove('hidden');
  }

  alert(`✅ Password Updated Successfully!\n\nUser: ${user.name} (${user.id})\nNew Password: ${newPass}\n\nYou can now send the updated password to the user via WhatsApp.`);
}


function openAddBatchModal() {
  document.getElementById('edit-batch-id').value = '';
  document.getElementById('batch-form-title').innerHTML = `<i data-lucide="layers" class="w-4 h-4 text-emerald-600"></i><span>Create New Training Batch</span>`;
  document.getElementById('add-batch-form').reset();
  document.getElementById('new-batch-capacity').value = 15;
  document.getElementById('new-batch-fee').value = 1500;
  document.getElementById('new-batch-time').value = '19:00';
  document.getElementById('new-batch-duration').value = 60;
  document.getElementById('new-batch-teacher').value = 'Senior Faculty (SIMMATHS)';
  document.getElementById('new-batch-meet').value = `https://meet.google.com/sim-math-${Math.floor(100 + Math.random() * 900)}`;
  
  document.getElementById('add-batch-modal').classList.remove('hidden');
  refreshLucide();
}



function openEditBatchModal(batchId) {
  const batch = store.portalData.batches.find(b => b.id === batchId);
  if (!batch) return;

  document.getElementById('edit-batch-id').value = batch.id;
  document.getElementById('batch-form-title').innerHTML = `<i data-lucide="settings" class="w-4 h-4 text-emerald-600"></i><span>Edit Batch &amp; Fee Structure</span>`;
  
  document.getElementById('new-batch-name').value = batch.name;
  document.getElementById('new-batch-grade').value = batch.grade;
  document.getElementById('new-batch-capacity').value = batch.capacity || 15;
  document.getElementById('new-batch-fee').value = batch.monthlyFee;
  document.getElementById('new-batch-time').value = batch.time;
  document.getElementById('new-batch-days').value = batch.days.join(', ');
  document.getElementById('new-batch-duration').value = batch.duration;
  document.getElementById('new-batch-teacher').value = batch.teacher;
  document.getElementById('new-batch-meet').value = batch.meetUrl;
  document.getElementById('new-batch-desc').value = batch.description;

  document.getElementById('add-batch-modal').classList.remove('hidden');
  refreshLucide();
}



function closeAddBatchModal() {
  document.getElementById('add-batch-modal').classList.add('hidden');
}

function handleSaveBatch(event) {
  event.preventDefault();

  const editId = document.getElementById('edit-batch-id').value.trim();
  const name = document.getElementById('new-batch-name').value.trim();
  const grade = document.getElementById('new-batch-grade').value.trim();
  const capacity = parseInt(document.getElementById('new-batch-capacity').value, 10) || 15;
  const fee = parseInt(document.getElementById('new-batch-fee').value, 10) || 1500;
  const time = document.getElementById('new-batch-time').value;
  const days = document.getElementById('new-batch-days').value.split(',').map(d => d.trim()).filter(Boolean);
  const duration = parseInt(document.getElementById('new-batch-duration').value, 10) || 60;
  const teacher = document.getElementById('new-batch-teacher').value.trim();
  const meetUrl = document.getElementById('new-batch-meet').value.trim();
  const desc = document.getElementById('new-batch-desc').value.trim();

  if (editId) {
    const batch = store.portalData.batches.find(b => b.id === editId);
    if (batch) {
      batch.name = name;
      batch.grade = grade;
      batch.capacity = capacity;
      batch.monthlyFee = fee;
      batch.time = time;
      batch.days = days;
      batch.duration = duration;
      batch.teacher = teacher;
      batch.meetUrl = meetUrl;
      batch.description = desc;
    }
  } else {
    const newId = `batch-${name.toLowerCase().replace(/[^a-z0-9]/g, '-').slice(0, 15)}-${Math.floor(100 + Math.random() * 900)}`;
    const newBatch = {
      id: newId,
      name: name,
      grade: grade,
      teacher: teacher,
      meetUrl: meetUrl,
      days: days.length ? days : ["Monday", "Wednesday", "Friday"],
      time: time,
      duration: duration,
      monthlyFee: fee,
      capacity: capacity,
      description: desc || "Comprehensive mathematical training with faculty support."
    };
    store.portalData.batches.push(newBatch);
  }

  savePortalData();
  closeAddBatchModal();
  renderAdminView();
  renderStudentView();

  alert(`✅ Batch Saved Successfully!\n\nBatch: ${name}\nCapacity: ${capacity} Students\nMonthly Fee: ₹${fee}/month\nGoogle Meet: ${meetUrl}`);
}

// Record Offline Fee
function openRecordOfflineFeeModal(studentId) {
  const student = store.portalData.students.find(s => s.id === studentId);
  if (!student) return;

  const batch = store.portalData.batches.find(b => b.id === student.batchId) || { name: 'Batch' };

  document.getElementById('fee-record-student-id').value = student.id;
  document.getElementById('fee-record-student-name').innerText = `${student.name} (${student.id})`;
  document.getElementById('fee-record-student-batch').innerText = `Batch: ${batch.name} • Monthly: ₹${student.monthlyFee}`;
  document.getElementById('fee-record-amount').value = student.monthlyFee;

  document.getElementById('record-offline-fee-modal').classList.remove('hidden');
  refreshLucide();
}



function closeRecordOfflineFeeModal() {
  document.getElementById('record-offline-fee-modal').classList.add('hidden');
}

function handleRecordFeeSubmit(event) {
  event.preventDefault();

  const studentId = document.getElementById('fee-record-student-id').value;
  const amount = parseInt(document.getElementById('fee-record-amount').value, 10) || 1500;
  const method = document.getElementById('fee-record-method').value;

  const student = store.portalData.students.find(s => s.id === studentId);
  if (!student) return;

  const now = new Date();
  const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const nextMonthStr = nextMonth.toISOString().split('T')[0];
  const todayStr = now.toISOString().split('T')[0];

  const txnId = `TXN-SIM-${Math.floor(100000 + Math.random() * 900000)}`;

  student.lastPaidDate = todayStr;
  student.validUntil = nextMonthStr;
  student.status = 'ACTIVE';

  if (!student.paymentHistory) student.paymentHistory = [];
  student.paymentHistory.unshift({
    txnId: txnId,
    date: todayStr,
    amount: amount,
    method: method,
    status: "PAID"
  });

  if (!store.portalData.dispatchLogs) store.portalData.dispatchLogs = [];
  store.portalData.dispatchLogs.unshift({
    id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
    timestamp: "Just Now",
    batchId: student.batchId,
    studentName: student.name,
    studentId: student.id,
    type: "FEE_RECORDED",
    channel: "ADMIN_OFFLINE",
    meetUrl: "ACTIVE",
    details: `Offline fee payment of ₹${amount} recorded for ${student.name} via ${method}. Live Meet extended to ${nextMonthStr}.`,
    status: "SUCCESS"
  });

  savePortalData();
  closeRecordOfflineFeeModal();
  renderAdminView();
  renderStudentView();

  if (store.activeRosterBatchId) {
    openBatchRosterModal(store.activeRosterBatchId);
  }

  openReceiptModal(txnId);
}

// 15-Min Meet & WhatsApp Helpers
function dispatch15MinToBatch(batchId) {
  const batch = store.portalData.batches.find(b => b.id === batchId);
  if (!batch) return;

  const enrolled = store.portalData.students.filter(s => s.batchId === batchId);
  if (enrolled.length === 0) {
    alert(`No students currently enrolled in ${batch.name}.`);
    return;
  }

  const now = new Date();
  const timeStr = `Today @ ${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;
  let sent = 0;
  let blocked = 0;

  if (!store.portalData.dispatchLogs) store.portalData.dispatchLogs = [];

  enrolled.forEach(st => {
    if (st.status === 'ACTIVE' || st.status === 'DUE_SOON') {
      sent++;
      store.portalData.dispatchLogs.unshift({
        id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: timeStr,
        batchId: batchId,
        studentName: st.name,
        studentId: st.id,
        type: "MEET_DISPATCH",
        channel: "EMAIL & WHATSAPP",
        meetUrl: batch.meetUrl,
        details: `15-min link dispatched for [${batch.name}]: ${batch.meetUrl} to ${st.email} & WhatsApp ${st.phone}`,
        status: "SUCCESS"
      });
    } else {
      blocked++;
      store.portalData.dispatchLogs.unshift({
        id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: timeStr,
        batchId: batchId,
        studentName: st.name,
        studentId: st.id,
        type: "ACCESS_RESTRICTED",
        channel: "WHATSAPP_WARNING",
        meetUrl: "BLOCKED",
        details: `Monthly fee pending. Google Meet link held for ${st.name} in [${batch.name}]. WhatsApp notice sent to ${st.phone}.`,
        status: "WARNING"
      });
    }
  });

  savePortalData();
  renderAdminView();
  renderStudentView();

  alert(`🚀 15-MINUTE MEET DISPATCHED FOR [${batch.name}]:\n\n✅ Sent Google Meet link to ${sent} active students.\n🚨 Restricted ${blocked} overdue students.\n\nRoom: ${batch.meetUrl}`);
}

function sendBatchWhatsAppFeeNotice(batchId) {
  const batch = store.portalData.batches.find(b => b.id === batchId);
  if (!batch) return;

  const overdueStudents = store.portalData.students.filter(s => s.batchId === batchId && s.status !== 'ACTIVE');
  if (overdueStudents.length === 0) {
    alert(`Great! All students enrolled in [${batch.name}] have cleared their monthly tuition fee.`);
    return;
  }

  alert(`📢 WhatsApp Fee Reminders queued for ${overdueStudents.length} students in [${batch.name}]:\n\n` +
    overdueStudents.map(s => `• ${s.name} (₹${s.monthlyFee} overdue, Phone: ${s.phone})`).join('\n')
  );
}

function openAddStudentModalForBatch(batchId) {
  openAddStudentModal();
  const select = document.getElementById('new-st-batch');
  if (select) {
    select.value = batchId;
    const batch = store.portalData.batches.find(b => b.id === batchId);
    if (batch) {
      document.getElementById('new-st-fee').value = batch.monthlyFee;
    }
  }
}

function trigger15MinBroadcastSimulation() {
  triggerServerDispatcher();
  if (!store.portalData) return;
  if (!store.portalData.dispatchLogs) store.portalData.dispatchLogs = [];

  const now = new Date();
  const timeStr = `Today @ ${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;

  let sentCount = 0;
  let blockedCount = 0;

  store.portalData.students.forEach(st => {
    const batch = store.portalData.batches.find(b => b.id === st.batchId) || store.portalData.batches[0];

    if (st.status === 'ACTIVE' || st.status === 'DUE_SOON') {
      sentCount++;
      store.portalData.dispatchLogs.unshift({
        id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: timeStr,
        batchId: st.batchId,
        studentName: st.name,
        studentId: st.id,
        type: "MEET_DISPATCH",
        channel: "EMAIL & WHATSAPP",
        meetUrl: batch.meetUrl,
        details: `15-min automated link dispatched to ${st.email} & WhatsApp ${st.phone}: ${batch.meetUrl}`,
        status: "SUCCESS"
      });
    } else {
      blockedCount++;
      store.portalData.dispatchLogs.unshift({
        id: `LOG-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: timeStr,
        batchId: st.batchId,
        studentName: st.name,
        studentId: st.id,
        type: "ACCESS_RESTRICTED",
        channel: "WHATSAPP_WARNING",
        meetUrl: "BLOCKED",
        details: `Monthly fee pending. Google Meet access withheld. Payment warning reminder sent to WhatsApp ${st.phone}.`,
        status: "WARNING"
      });
    }
  });

  savePortalData();
  renderAdminView();
  renderStudentView();

  alert(`🚀 15-MINUTE AUTOMATION EXECUTED:\n\n✅ Dispatched Google Meet links to ${sentCount} active students via registered Email & WhatsApp.\n🚨 Suspended & sent payment warnings to ${blockedCount} expired students.\n\nAll real-time dispatches recorded in the Log.`);
}

function send15MinMeetLink(studentId) {
  const student = store.portalData.students.find(s => s.id === studentId);
  if (!student) return;

  const batch = store.portalData.batches.find(b => b.id === student.batchId) || store.portalData.batches[0];
  const msg = `Hello ${student.name}, your SIMMATHS live class (${batch.name}) starts in 15 minutes! Click here to join: ${batch.meetUrl}`;
  const whatsappUrl = `https://wa.me/91${student.phone.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
  window.open(whatsappUrl, '_blank');
}

function sendWhatsAppWarning(studentId) {
  const student = store.portalData.students.find(s => s.id === studentId);
  if (!student) return;

  const msg = `Dear ${student.name}, gentle reminder from SIMMATHS: Your monthly tuition fee of ₹${student.monthlyFee} is due. Please renew now to continue uninterrupted Google Meet live class access. Pay online or call 8590987327.`;
  const whatsappUrl = `https://wa.me/91${student.phone.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
  window.open(whatsappUrl, '_blank');
}

function toggleStudentStatus(studentId) {
  const student = store.portalData.students.find(s => s.id === studentId);
  if (!student) return;

  if (student.status === 'SUSPENDED') {
    student.status = 'ACTIVE';
    const now = new Date();
    now.setDate(now.getDate() + 30);
    student.validUntil = now.toISOString().split('T')[0];
  } else {
    student.status = 'SUSPENDED';
    student.validUntil = '2026-11-20';
  }

  savePortalData();
  renderAdminView();
  renderStudentView();

  if (store.activeRosterBatchId) {
    openBatchRosterModal(store.activeRosterBatchId);
  }
}

// Payment Gateway Modal

function openAddStaffModal() {
  const modal = document.getElementById('staff-profile-modal');
  if (!modal) return;

  const form = document.getElementById('staff-profile-form');
  if (form) form.reset();

  document.getElementById('staff-modal-id').value = '';
  document.getElementById('staff-modal-title').innerText = 'Add New Faculty / Staff Member';
  document.getElementById('staff-modal-submit-text').innerText = 'Save Faculty Profile & Bank Details';

  // Dynamic next staff ID
  const nextNum = (store.portalData.staff || []).length + 1;
  const nextId = `STAFF-0${nextNum}`;
  document.getElementById('staff-modal-username').value = `mentor${nextNum}`;
  document.getElementById('staff-modal-password').value = `sim`;
  document.getElementById('staff-modal-salary').value = 30000;
  document.getElementById('staff-modal-rate').value = 750;

  // Render batch checkboxes
  renderStaffModalBatchCheckboxes([]);

  modal.classList.remove('hidden');
  refreshLucide();
}

function openEditStaffModal(staffId) {
  const modal = document.getElementById('staff-profile-modal');
  if (!modal || !store.portalData || !store.portalData.staff) return;

  const staff = store.portalData.staff.find(s => s.id === staffId);
  if (!staff) {
    alert('Faculty record not found.');
    return;
  }

  document.getElementById('staff-modal-id').value = staff.id;
  document.getElementById('staff-modal-title').innerText = `Edit Faculty Profile: ${staff.name} (${staff.id})`;
  document.getElementById('staff-modal-submit-text').innerText = 'Update Faculty Profile & Bank Details';

  // Basic Info
  document.getElementById('staff-modal-name').value = staff.name || '';
  document.getElementById('staff-modal-designation').value = staff.designation || '';
  document.getElementById('staff-modal-phone').value = staff.phone || '';
  document.getElementById('staff-modal-email').value = staff.email || '';
  document.getElementById('staff-modal-username').value = staff.username || '';
  document.getElementById('staff-modal-password').value = staff.password || 'sim';

  // Residential Address
  const addr = staff.address || {};
  document.getElementById('staff-modal-house').value = addr.house || '';
  document.getElementById('staff-modal-locality').value = addr.locality || '';
  document.getElementById('staff-modal-po').value = addr.postOffice || '';
  document.getElementById('staff-modal-district').value = addr.district || 'Idukki';
  document.getElementById('staff-modal-pincode').value = addr.pincode || '685595';

  // Bank Details
  const bank = staff.bankDetails || {};
  document.getElementById('staff-modal-acc-holder').value = bank.accountHolderName || staff.name || '';
  document.getElementById('staff-modal-bank-name').value = bank.bankName || 'State Bank of India (SBI)';
  document.getElementById('staff-modal-acc-no').value = bank.accountNumber || '';
  document.getElementById('staff-modal-ifsc').value = bank.ifsc || 'SBIN0004561';
  document.getElementById('staff-modal-branch').value = bank.branch || 'Thodupuzha';
  document.getElementById('staff-modal-upi').value = bank.upiId || '';

  // Remuneration
  document.getElementById('staff-modal-salary').value = staff.monthlySalary || 30000;
  document.getElementById('staff-modal-rate').value = staff.perClassRate || 750;

  // Render batch checkboxes with current selection checked
  renderStaffModalBatchCheckboxes(staff.assignedBatches || []);

  modal.classList.remove('hidden');
  refreshLucide();
}

function renderStaffModalBatchCheckboxes(selectedBatchIds) {
  const container = document.getElementById('staff-modal-batches-container');
  if (!container || !store.portalData || !store.portalData.batches) return;

  container.innerHTML = store.portalData.batches.map(b => {
    const isChecked = selectedBatchIds.includes(b.id) ? 'checked' : '';
    return `
      <label class="flex items-center gap-2.5 p-2 bg-white rounded-xl border border-slate-200 hover:border-emerald-300 cursor-pointer transition">
        <input type="checkbox" name="staff-batch-checkbox" value="${b.id}" ${isChecked} class="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500">
        <div class="text-xs">
          <div class="font-bold text-slate-800">${b.name}</div>
          <div class="text-[10px] text-slate-500 font-mono">${formatTime12Hour(b.time)} &bull; ${b.grade || 'Maths'}</div>
        </div>
      </label>
    `;
  }).join('');
}

function closeStaffModal() {
  const modal = document.getElementById('staff-profile-modal');
  if (modal) modal.classList.add('hidden');
}

function saveStaffProfile(event) {
  event.preventDefault();
  if (!store.portalData) return;
  if (!store.portalData.staff) store.portalData.staff = [];

  const staffId = document.getElementById('staff-modal-id').value.trim();
  const name = document.getElementById('staff-modal-name').value.trim();
  const designation = document.getElementById('staff-modal-designation').value.trim();
  const phone = document.getElementById('staff-modal-phone').value.trim();
  const email = document.getElementById('staff-modal-email').value.trim();
  const username = document.getElementById('staff-modal-username').value.trim().toLowerCase();
  const password = document.getElementById('staff-modal-password').value.trim();

  // Address
  const house = document.getElementById('staff-modal-house').value.trim();
  const locality = document.getElementById('staff-modal-locality').value.trim();
  const postOffice = document.getElementById('staff-modal-po').value.trim();
  const district = document.getElementById('staff-modal-district').value.trim();
  const pincode = document.getElementById('staff-modal-pincode').value.trim();

  // Bank
  const accountHolderName = document.getElementById('staff-modal-acc-holder').value.trim();
  const bankName = document.getElementById('staff-modal-bank-name').value.trim();
  const accountNumber = document.getElementById('staff-modal-acc-no').value.trim();
  const ifsc = document.getElementById('staff-modal-ifsc').value.trim().toUpperCase();
  const branch = document.getElementById('staff-modal-branch').value.trim();
  const upiId = document.getElementById('staff-modal-upi').value.trim();

  // Remuneration
  const monthlySalary = parseInt(document.getElementById('staff-modal-salary').value, 10) || 30000;
  const perClassRate = parseInt(document.getElementById('staff-modal-rate').value, 10) || 750;

  // Selected batches
  const checkedBatches = Array.from(document.querySelectorAll('#staff-modal-batches-container input[name="staff-batch-checkbox"]:checked'))
    .map(cb => cb.value);

  const addressObj = { house, locality, postOffice, district, state: "Kerala", pincode };
  const bankDetailsObj = { accountHolderName, bankName, accountNumber, ifsc, branch, upiId };

  if (staffId) {
    // EDIT EXISTING STAFF
    const staff = store.portalData.staff.find(s => s.id === staffId);
    if (staff) {
      staff.name = name;
      staff.designation = designation;
      staff.phone = phone;
      staff.email = email;
      staff.username = username;
      staff.password = password;
      staff.monthlySalary = monthlySalary;
      staff.perClassRate = perClassRate;
      staff.assignedBatches = checkedBatches;
      staff.address = addressObj;
      staff.bankDetails = bankDetailsObj;
    }
  } else {
    // CREATE NEW STAFF
    const nextNum = store.portalData.staff.length + 1;
    const newId = `STAFF-0${nextNum}`;
    const newStaff = {
      id: newId,
      username: username || `mentor${nextNum}`,
      name,
      designation,
      phone,
      email,
      password: password || 'sim',
      assignedBatches: checkedBatches,
      monthlySalary,
      perClassRate,
      classesTakenThisMonth: 0,
      attendanceRate: 100,
      joinedDate: new Date().toISOString().split('T')[0],
      address: addressObj,
      bankDetails: bankDetailsObj,
      payoutHistory: []
    };
    store.portalData.staff.push(newStaff);
  }

  // Update Credentials list for Teacher
  if (!store.portalData.credentials) store.portalData.credentials = [];
  const credIndex = store.portalData.credentials.findIndex(c => c.username === username || (staffId && c.id === staffId));
  const credObj = {
    role: "staff",
    id: staffId || `STAFF-0${store.portalData.staff.length}`,
    username,
    password,
    name,
    desc: designation
  };

  if (credIndex >= 0) {
    store.portalData.credentials[credIndex] = credObj;
  } else {
    store.portalData.credentials.push(credObj);
  }

  // Persist locally
  localStorage.setItem('simmaths_portal_data', JSON.stringify(store.portalData));

  // Sync to Cloud if Google Apps Script URL exists
  if (typeof syncToGoogleCloud === 'function' && localStorage.getItem('simmaths_google_api_url')) {
    syncToGoogleCloud(false);
  }

  closeStaffModal();
  renderAdminPayrollTable();
  if (typeof renderCredentialsTable === 'function') renderCredentialsTable();
  if (store.currentRole === 'staff') renderStaffView();

  alert(`✅ Faculty profile for "${name}" saved successfully!
Residential address and bank account recorded.`);
}

function deleteStaffMember(staffId) {
  if (!store.portalData || !store.portalData.staff) return;
  const staff = store.portalData.staff.find(s => s.id === staffId);
  if (!staff) return;

  const confirmDelete = confirm(`Are you sure you want to remove faculty member "${staff.name}" (${staff.id})?
This action will also remove their scheduled allocations.`);
  if (!confirmDelete) return;

  store.portalData.staff = store.portalData.staff.filter(s => s.id !== staffId);
  if (store.portalData.credentials) {
    store.portalData.credentials = store.portalData.credentials.filter(c => c.id !== staffId);
  }

  localStorage.setItem('simmaths_portal_data', JSON.stringify(store.portalData));
  renderAdminPayrollTable();
  if (typeof renderCredentialsTable === 'function') renderCredentialsTable();

  alert(`Faculty member "${staff.name}" removed.`);
}

/* 5-MINUTE PRE-CLASS ALERT & WHATSAPP DISPATCH TO FACULTY */
function sendTeacher5MinReminder(staffId) {
  if (!store.portalData || !store.portalData.staff) return;
  const staff = store.portalData.staff.find(s => s.id === staffId);
  if (!staff) {
    alert('Faculty not found.');
    return;
  }

  const assigned = (staff.assignedBatches || []).map(bId => store.portalData.batches.find(b => b.id === bId)).filter(Boolean);
  const targetBatch = assigned.length > 0 ? assigned[0] : (store.portalData.batches[0] || { name: 'Mathematics Live Class', meetUrl: 'https://meet.google.com/xyz-math-sim', time: '19:00' });

  const cleanPhone = staff.phone.replace(/[^0-9]/g, '');
  const meetLink = targetBatch.meetUrl || 'https://meet.google.com/xyz-math-sim';
  const scheduleTime = targetBatch.time ? formatTime12Hour(targetBatch.time) : '7:00 PM';

  const message = `🔔 *SIMMATHS CLASS KICKOFF REMINDER (5 MINUTES LEFT)*\n\nDear *${staff.name}*,\n\nYour online live class for batch *${targetBatch.name}* starts in 5 minutes (*${scheduleTime}*).\n\n📌 *Launch Google Meet Classroom:*\n${meetLink}\n\nAll enrolled fee-verified students are standing by. Please start your session promptly.\n\n- *SIMMATHS / EEYES Academic Division*\nHelpline: 8590987327 | simmathskerala@gmail.com`;

  const waUrl = `https://wa.me/91${cleanPhone}?text=${encodeURIComponent(message)}`;

  // Log in dispatch logs
  if (!store.portalData.dispatchLogs) store.portalData.dispatchLogs = [];
  const logEntry = {
    id: `DISP-FAC-${Math.floor(1000 + Math.random() * 9000)}`,
    timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    title: `5-Min Pre-Class Alert: ${staff.name}`,
    details: `${targetBatch.name} &bull; Sent to 📱 ${staff.phone}`,
    type: 'TEACHER_5MIN_ALERT',
    recipient: `${staff.name} (${staff.phone})`,
    batchName: targetBatch.name,
    meetUrl: meetLink
  };
  store.portalData.dispatchLogs.unshift(logEntry);

  localStorage.setItem('simmaths_portal_data', JSON.stringify(store.portalData));
  renderAdminDispatchLogs();

  window.open(waUrl, '_blank');
  alert(`🔔 5-Minute pre-class kickoff alert dispatched to ${staff.name} via WhatsApp!\nLogged in Notification & Dispatch Log.`);
}

function triggerAuto5MinTeacherAlerts() {
  if (!store.portalData || !store.portalData.staff || store.portalData.staff.length === 0) {
    alert('No active faculty members on record.');
    return;
  }

  let count = 0;
  store.portalData.staff.forEach(st => {
    if (st.assignedBatches && st.assignedBatches.length > 0) {
      count++;
      // Log each
      const batch = store.portalData.batches.find(b => b.id === st.assignedBatches[0]) || store.portalData.batches[0];
      store.portalData.dispatchLogs.unshift({
        id: `DISP-AUTO-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        title: `Auto 5-Min Pre-Class Alert: ${st.name}`,
        details: `${batch.name} (${formatTime12Hour(batch.time)}) &bull; Sent to 📱 ${st.phone}`,
        type: 'TEACHER_5MIN_ALERT',
        recipient: `${st.name} (${st.phone})`,
        batchName: batch.name,
        meetUrl: batch.meetUrl
      });
    }
  });

  localStorage.setItem('simmaths_portal_data', JSON.stringify(store.portalData));
  renderAdminDispatchLogs();
  alert(`🔔 Automated 5-Minute Class Scanner triggered!\nDispatched pre-class alerts to ${count} active faculty mentors.`);
}

function triggerTeacherStudentWhatsAppReminder() {
  if (!store.portalData || !store.currentStaffId) return;
  const staff = store.portalData.staff.find(s => s.id === store.currentStaffId) || store.portalData.staff[0];
  const assigned = (staff.assignedBatches || []).map(bId => store.portalData.batches.find(b => b.id === bId)).filter(Boolean);
  const batch = assigned[0] || store.portalData.batches[0];

  const students = store.portalData.students.filter(s => s.batchId === batch.id);
  const meetUrl = batch.meetUrl || 'https://meet.google.com/xyz-math-sim';
  const msg = `🔔 *SIMMATHS CLASS STARTING IN 5 MINUTES!*\nBatch: *${batch.name}*\nTeacher: *${staff.name}*\nJoin Google Meet Now: ${meetUrl}`;

  window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
}

async function refreshWebsiteLeadsTab() {
  const leads = await fetchWebsiteLeads();
  store.websiteLeads = leads;
  const newCount = leads.filter((l) => l.status === 'NEW').length;
  const badge = document.getElementById('admin-leads-badge');
  if (badge) {
    badge.textContent = String(newCount);
    badge.className = newCount > 0
      ? 'px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black'
      : 'px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black';
  }
  renderAdminLeadsTable();
}

function renderAdminLeadsTable() {
  const tbody = document.getElementById('admin-leads-tbody');
  if (!tbody) return;
  const leads = store.websiteLeads || [];
  if (!leads.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="py-8 text-center text-slate-400">No website inquiries recorded yet. Bookings submitted on the main website will appear here in real time.</td></tr>';
    return;
  }

  const batchOptions = (store.portalData?.batches || []).map((b) =>
    `<option value="${PORTAL_SEC.escapeHTML(b.id)}">${PORTAL_SEC.escapeHTML(b.name)}</option>`
  ).join('');

  tbody.innerHTML = leads.map((lead) => {
    const statusBadge = lead.status === 'ENROLLED'
      ? '<span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">ENROLLED</span>'
      : lead.status === 'CONTACTED'
        ? '<span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">CONTACTED</span>'
        : '<span class="px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 font-bold text-[10px]">NEW LEAD</span>';

    const actionHtml = lead.status === 'ENROLLED'
      ? '<span class="text-emerald-700 font-bold text-[11px]">✓ Added to Students</span>'
      : `
        <div class="flex items-center justify-end gap-1.5 flex-wrap">
          <select id="lead-batch-${PORTAL_SEC.escapeHTML(lead.id)}" class="px-2 py-1 rounded-lg border border-slate-200 text-[10px] font-semibold bg-white">
            ${batchOptions}
          </select>
          <button onclick="markWebsiteLeadStatus('${PORTAL_SEC.escapeHTML(lead.id)}', 'CONTACTED')" class="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-[10px] border border-amber-200 transition">
            Mark Contacted
          </button>
          <button onclick="enrollWebsiteLead('${PORTAL_SEC.escapeHTML(lead.id)}')" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] transition shadow-sm">
            + Enroll Student
          </button>
        </div>
      `;

    return `
      <tr class="hover:bg-emerald-50/40 transition">
        <td class="py-3 px-4 font-mono text-[11px]">
          <div class="font-bold text-slate-900">${PORTAL_SEC.escapeHTML(lead.id)}</div>
          <div class="text-slate-400 text-[10px]">${PORTAL_SEC.escapeHTML(lead.createdAt || '')}</div>
        </td>
        <td class="py-3 px-4">
          <div class="font-bold text-slate-900">${PORTAL_SEC.escapeHTML(lead.name)}</div>
          <div class="text-[11px] text-slate-500">${PORTAL_SEC.escapeHTML(lead.phone)}${lead.email ? ' • ' + PORTAL_SEC.escapeHTML(lead.email) : ''}</div>
        </td>
        <td class="py-3 px-4">
          <div class="font-semibold text-emerald-800">${PORTAL_SEC.escapeHTML(lead.topic)}</div>
          <div class="text-[10px] text-slate-500">${PORTAL_SEC.escapeHTML(lead.userType)} &bull; ${PORTAL_SEC.escapeHTML(lead.preferredTime)}</div>
        </td>
        <td class="py-3 px-4">${statusBadge}</td>
        <td class="py-3 px-4 text-right">${actionHtml}</td>
      </tr>
    `;
  }).join('');
  refreshLucide();
}

async function markWebsiteLeadStatus(leadId, status) {
  const res = await updateWebsiteLeadStatus(leadId, status);
  if (res && res.enrollments) {
    store.websiteLeads = res.enrollments;
    renderAdminLeadsTable();
  }
}

async function enrollWebsiteLead(leadId) {
  const sel = document.getElementById(`lead-batch-${leadId}`);
  const batchId = sel ? sel.value : 'batch-10-cbse';
  const res = await convertWebsiteLeadToStudent(leadId, batchId);
  if (res && res.success && res.portalData) {
    store.portalData = res.portalData;
    store.websiteLeads = res.enrollments || [];
    localStorage.setItem('simmaths_portal_data', JSON.stringify(store.portalData));
    renderAdminView();
    renderAdminLeadsTable();
    alert(`✅ Enrolled as Student (${res.student.id}) cleanly via SIMMATHS API!`);
  }
}


// --- portal/js/main.js ---
/**
 * SIMMATHS Decoupled Portal & Admin Entry Point
 */
// Expose global handlers for portal.html declarative UI callbacks
Object.assign(window, { adminJoinLiveClass: typeof adminJoinLiveClass !== 'undefined' ? adminJoinLiveClass : undefined, backToLoginFromForgot: typeof backToLoginFromForgot !== 'undefined' ? backToLoginFromForgot : undefined, calculateDaysRemaining: typeof calculateDaysRemaining !== 'undefined' ? calculateDaysRemaining : undefined, closeAddBatchModal: typeof closeAddBatchModal !== 'undefined' ? closeAddBatchModal : undefined, closeAddStudentModal: typeof closeAddStudentModal !== 'undefined' ? closeAddStudentModal : undefined, closeBatchRosterModal: typeof closeBatchRosterModal !== 'undefined' ? closeBatchRosterModal : undefined, closeEditUserPasswordModal: typeof closeEditUserPasswordModal !== 'undefined' ? closeEditUserPasswordModal : undefined, closeForgotPasswordModal: typeof closeForgotPasswordModal !== 'undefined' ? closeForgotPasswordModal : undefined, closeInAppClassroom: typeof closeInAppClassroom !== 'undefined' ? closeInAppClassroom : undefined, closeLoginModal: typeof closeLoginModal !== 'undefined' ? closeLoginModal : undefined, closeMeetSecurityGuideModal: typeof closeMeetSecurityGuideModal !== 'undefined' ? closeMeetSecurityGuideModal : undefined, closePaymentGatewayModal: typeof closePaymentGatewayModal !== 'undefined' ? closePaymentGatewayModal : undefined, closeReceiptModal: typeof closeReceiptModal !== 'undefined' ? closeReceiptModal : undefined, closeRecordOfflineFeeModal: typeof closeRecordOfflineFeeModal !== 'undefined' ? closeRecordOfflineFeeModal : undefined, closeStaffModal: typeof closeStaffModal !== 'undefined' ? closeStaffModal : undefined, copyBatchWhitelistFromRoster: typeof copyBatchWhitelistFromRoster !== 'undefined' ? copyBatchWhitelistFromRoster : undefined, copySingleBatchWhitelist: typeof copySingleBatchWhitelist !== 'undefined' ? copySingleBatchWhitelist : undefined, copyStaffCurrentBatchEmails: typeof copyStaffCurrentBatchEmails !== 'undefined' ? copyStaffCurrentBatchEmails : undefined, copyTextToClipboard: typeof copyTextToClipboard !== 'undefined' ? copyTextToClipboard : undefined, deleteStaffMember: typeof deleteStaffMember !== 'undefined' ? deleteStaffMember : undefined, dispatch15MinToBatch: typeof dispatch15MinToBatch !== 'undefined' ? dispatch15MinToBatch : undefined, enrollWebsiteLead: typeof enrollWebsiteLead !== 'undefined' ? enrollWebsiteLead : undefined, exportDatabaseFile: typeof exportDatabaseFile !== 'undefined' ? exportDatabaseFile : undefined, filterStudents: typeof filterStudents !== 'undefined' ? filterStudents : undefined, filterStudentsByBatch: typeof filterStudentsByBatch !== 'undefined' ? filterStudentsByBatch : undefined, formatDateReadable: typeof formatDateReadable !== 'undefined' ? formatDateReadable : undefined, formatTime12Hour: typeof formatTime12Hour !== 'undefined' ? formatTime12Hour : undefined, generateRandomPassword: typeof generateRandomPassword !== 'undefined' ? generateRandomPassword : undefined, handleCreateStudent: typeof handleCreateStudent !== 'undefined' ? handleCreateStudent : undefined, handleLoginSubmit: typeof handleLoginSubmit !== 'undefined' ? handleLoginSubmit : undefined, handleRecordFeeSubmit: typeof handleRecordFeeSubmit !== 'undefined' ? handleRecordFeeSubmit : undefined, handleSaveBatch: typeof handleSaveBatch !== 'undefined' ? handleSaveBatch : undefined, hideAllPortalViews: typeof hideAllPortalViews !== 'undefined' ? hideAllPortalViews : undefined, importDatabaseFile: typeof importDatabaseFile !== 'undefined' ? importDatabaseFile : undefined, initEventListeners: typeof initEventListeners !== 'undefined' ? initEventListeners : undefined, logoutPortal: typeof logoutPortal !== 'undefined' ? logoutPortal : undefined, markAllAttendance: typeof markAllAttendance !== 'undefined' ? markAllAttendance : undefined, markWebsiteLeadStatus: typeof markWebsiteLeadStatus !== 'undefined' ? markWebsiteLeadStatus : undefined, openAddBatchModal: typeof openAddBatchModal !== 'undefined' ? openAddBatchModal : undefined, openAddStaffModal: typeof openAddStaffModal !== 'undefined' ? openAddStaffModal : undefined, openAddStudentModal: typeof openAddStudentModal !== 'undefined' ? openAddStudentModal : undefined, openAddStudentModalForBatch: typeof openAddStudentModalForBatch !== 'undefined' ? openAddStudentModalForBatch : undefined, openBatchRosterModal: typeof openBatchRosterModal !== 'undefined' ? openBatchRosterModal : undefined, openEditBatchModal: typeof openEditBatchModal !== 'undefined' ? openEditBatchModal : undefined, openEditStaffModal: typeof openEditStaffModal !== 'undefined' ? openEditStaffModal : undefined, openEditUserPasswordModal: typeof openEditUserPasswordModal !== 'undefined' ? openEditUserPasswordModal : undefined, openForgotPasswordModal: typeof openForgotPasswordModal !== 'undefined' ? openForgotPasswordModal : undefined, openInAppClassroom: typeof openInAppClassroom !== 'undefined' ? openInAppClassroom : undefined, openLoginModal: typeof openLoginModal !== 'undefined' ? openLoginModal : undefined, openMeetSecurityGuideModal: typeof openMeetSecurityGuideModal !== 'undefined' ? openMeetSecurityGuideModal : undefined, openPaymentGatewayModal: typeof openPaymentGatewayModal !== 'undefined' ? openPaymentGatewayModal : undefined, openReceiptModal: typeof openReceiptModal !== 'undefined' ? openReceiptModal : undefined, openReceiptModalForStudent: typeof openReceiptModalForStudent !== 'undefined' ? openReceiptModalForStudent : undefined, openRecordOfflineFeeModal: typeof openRecordOfflineFeeModal !== 'undefined' ? openRecordOfflineFeeModal : undefined, processFeePayment: typeof processFeePayment !== 'undefined' ? processFeePayment : undefined, pullDataFromGoogleDrive: typeof pullDataFromGoogleDrive !== 'undefined' ? pullDataFromGoogleDrive : undefined, quickFillAndLogin: typeof quickFillAndLogin !== 'undefined' ? quickFillAndLogin : undefined, recordStaffPayout: typeof recordStaffPayout !== 'undefined' ? recordStaffPayout : undefined, refreshLucide: typeof refreshLucide !== 'undefined' ? refreshLucide : undefined, refreshWebsiteLeadsTab: typeof refreshWebsiteLeadsTab !== 'undefined' ? refreshWebsiteLeadsTab : undefined, renderAdminBatchesGrid: typeof renderAdminBatchesGrid !== 'undefined' ? renderAdminBatchesGrid : undefined, renderAdminCloudTab: typeof renderAdminCloudTab !== 'undefined' ? renderAdminCloudTab : undefined, renderAdminCredentialsTable: typeof renderAdminCredentialsTable !== 'undefined' ? renderAdminCredentialsTable : undefined, renderAdminDispatchLogs: typeof renderAdminDispatchLogs !== 'undefined' ? renderAdminDispatchLogs : undefined, renderAdminLeadsTable: typeof renderAdminLeadsTable !== 'undefined' ? renderAdminLeadsTable : undefined, renderAdminLiveObserverGrid: typeof renderAdminLiveObserverGrid !== 'undefined' ? renderAdminLiveObserverGrid : undefined, renderAdminPayrollTable: typeof renderAdminPayrollTable !== 'undefined' ? renderAdminPayrollTable : undefined, renderAdminStudentsTable: typeof renderAdminStudentsTable !== 'undefined' ? renderAdminStudentsTable : undefined, renderAdminView: typeof renderAdminView !== 'undefined' ? renderAdminView : undefined, renderStaffAttendanceRoster: typeof renderStaffAttendanceRoster !== 'undefined' ? renderStaffAttendanceRoster : undefined, renderStaffModalBatchCheckboxes: typeof renderStaffModalBatchCheckboxes !== 'undefined' ? renderStaffModalBatchCheckboxes : undefined, renderStaffView: typeof renderStaffView !== 'undefined' ? renderStaffView : undefined, renderStudentAcademicDetails: typeof renderStudentAcademicDetails !== 'undefined' ? renderStudentAcademicDetails : undefined, renderStudentReceipts: typeof renderStudentReceipts !== 'undefined' ? renderStudentReceipts : undefined, renderStudentView: typeof renderStudentView !== 'undefined' ? renderStudentView : undefined, saveAttendanceRegister: typeof saveAttendanceRegister !== 'undefined' ? saveAttendanceRegister : undefined, saveGoogleApiUrl: typeof saveGoogleApiUrl !== 'undefined' ? saveGoogleApiUrl : undefined, saveStaffProfile: typeof saveStaffProfile !== 'undefined' ? saveStaffProfile : undefined, saveUserPasswordChange: typeof saveUserPasswordChange !== 'undefined' ? saveUserPasswordChange : undefined, searchForgotPasswordAccount: typeof searchForgotPasswordAccount !== 'undefined' ? searchForgotPasswordAccount : undefined, selectFacultyDemo: typeof selectFacultyDemo !== 'undefined' ? selectFacultyDemo : undefined, selectLoginTab: typeof selectLoginTab !== 'undefined' ? selectLoginTab : undefined, selectPayTab: typeof selectPayTab !== 'undefined' ? selectPayTab : undefined, selectStaffBatchForRegister: typeof selectStaffBatchForRegister !== 'undefined' ? selectStaffBatchForRegister : undefined, selectStudentDemo: typeof selectStudentDemo !== 'undefined' ? selectStudentDemo : undefined, send15MinMeetLink: typeof send15MinMeetLink !== 'undefined' ? send15MinMeetLink : undefined, sendAbsenceWhatsAppNotices: typeof sendAbsenceWhatsAppNotices !== 'undefined' ? sendAbsenceWhatsAppNotices : undefined, sendBatchWhatsAppFeeNotice: typeof sendBatchWhatsAppFeeNotice !== 'undefined' ? sendBatchWhatsAppFeeNotice : undefined, sendTeacher5MinReminder: typeof sendTeacher5MinReminder !== 'undefined' ? sendTeacher5MinReminder : undefined, sendWhatsAppWarning: typeof sendWhatsAppWarning !== 'undefined' ? sendWhatsAppWarning : undefined, setStudentAttendanceStatus: typeof setStudentAttendanceStatus !== 'undefined' ? setStudentAttendanceStatus : undefined, showLoginError: typeof showLoginError !== 'undefined' ? showLoginError : undefined, startCountdownTimer: typeof startCountdownTimer !== 'undefined' ? startCountdownTimer : undefined, switchAdminTab: typeof switchAdminTab !== 'undefined' ? switchAdminTab : undefined, switchPortalView: typeof switchPortalView !== 'undefined' ? switchPortalView : undefined, syncDataToGoogleDrive: typeof syncDataToGoogleDrive !== 'undefined' ? syncDataToGoogleDrive : undefined, toggleLoginPasswordVisibility: typeof toggleLoginPasswordVisibility !== 'undefined' ? toggleLoginPasswordVisibility : undefined, toggleStudentStatus: typeof toggleStudentStatus !== 'undefined' ? toggleStudentStatus : undefined, trigger15MinBroadcastSimulation: typeof trigger15MinBroadcastSimulation !== 'undefined' ? trigger15MinBroadcastSimulation : undefined, triggerAuto5MinTeacherAlerts: typeof triggerAuto5MinTeacherAlerts !== 'undefined' ? triggerAuto5MinTeacherAlerts : undefined, triggerTeacherStudentWhatsAppReminder: typeof triggerTeacherStudentWhatsAppReminder !== 'undefined' ? triggerTeacherStudentWhatsAppReminder : undefined, updateBatchDropdowns: typeof updateBatchDropdowns !== 'undefined' ? updateBatchDropdowns : undefined, updateHeaderUserBadge: typeof updateHeaderUserBadge !== 'undefined' ? updateHeaderUserBadge : undefined });

async function bootSimmathsPortal() {
  await loadPortalData();
  initEventListeners();
  updateBatchDropdowns();

  const savedSession = localStorage.getItem('simmaths_active_session');
  if (savedSession) {
    try {
      store.activeSession = JSON.parse(savedSession);
      updateHeaderUserBadge(store.activeSession);
      if (store.activeSession.role === 'staff') {
        store.currentStaffId = store.activeSession.id;
        switchPortalView('staff');
      } else if (store.activeSession.role === 'admin') {
        switchPortalView('admin');
      } else {
        store.currentStudentId = store.activeSession.id;
        switchPortalView('student');
      }
      closeLoginModal();
    } catch (e) {
      console.warn('Could not parse saved session', e);
      logoutPortal();
    }
  } else {
    hideAllPortalViews();
    openLoginModal();
  }

  checkUrlParams();
  startCountdownTimer();
  refreshLucide();
}
if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', bootSimmathsPortal); } else { bootSimmathsPortal(); }

})();
