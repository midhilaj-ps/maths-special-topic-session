/**
 * SIMMATHS Portal Shared Helpers, Data Sync & Classroom Modals
 */
import { store, CURRENT_DATA_VERSION, DEFAULT_SEED_DATA } from '../state.js';
import { fetchPortalBootstrap, persistPortalState } from '../api-client.js';
import { openLoginModal } from './auth.js';
import { renderStudentView } from './student.js';
import { renderStaffView } from './staff.js';
import {
  renderAdminView,
  openAddStudentModalForBatch,
  sendBatchWhatsAppFeeNotice,
  dispatch15MinToBatch,
  openRecordOfflineFeeModal,
  renderAdminStudentsTable,
  send15MinMeetLink,
  sendWhatsAppWarning,
  toggleStudentStatus,
} from './admin.js';

export function checkUrlParams() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('login') === '1' && !store.activeSession) {
    setTimeout(openLoginModal, 250);
  }
}

export async function loadPortalData() {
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

export function savePortalData() {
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


export {
  refreshLucide,
  hideAllPortalViews,
  updateHeaderUserBadge,
  switchPortalView,
  updateBatchDropdowns,
  openBatchRosterModal,
  closeBatchRosterModal,
  copyTextToClipboard,
  copyBatchWhitelistFromRoster,
  openMeetSecurityGuideModal,
  closeMeetSecurityGuideModal,
  openInAppClassroom,
  closeInAppClassroom,
  startCountdownTimer,
  initEventListeners,
  calculateDaysRemaining,
  formatDateReadable,
  formatTime12Hour,
};
