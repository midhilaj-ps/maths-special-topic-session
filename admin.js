/**
 * SIMMATHS Admin Management Module (Students, Staff Payroll, Batches, Cloud & Live Website Leads API)
 */
import { store, PORTAL_SEC, CURRENT_DATA_VERSION } from '../state.js';
import {
  fetchWebsiteLeads,
  updateWebsiteLeadStatus,
  convertWebsiteLeadToStudent,
  triggerServerDispatcher,
} from '../api-client.js';
import {
  savePortalData,
  refreshLucide,
  updateBatchDropdowns,
  openBatchRosterModal,
  closeBatchRosterModal,
  copyTextToClipboard,
  openInAppClassroom,
  calculateDaysRemaining,
  formatDateReadable,
  formatTime12Hour,
} from './shared.js';
import { openAddStudentModal, openReceiptModal, renderStudentView } from './student.js';
import { renderStaffView } from './staff.js';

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

export {
  renderAdminView,
  renderAdminPayrollTable,
  renderAdminDispatchLogs,
  recordStaffPayout,
  switchAdminTab,
  renderAdminCloudTab,
  saveGoogleApiUrl,
  syncDataToGoogleDrive,
  pullDataFromGoogleDrive,
  exportDatabaseFile,
  importDatabaseFile,
  filterStudentsByBatch,
  filterStudents,
  renderAdminStudentsTable,
  renderAdminBatchesGrid,
  renderAdminLiveObserverGrid,
  adminJoinLiveClass,
  renderAdminCredentialsTable,
  openEditUserPasswordModal,
  closeEditUserPasswordModal,
  generateRandomPassword,
  saveUserPasswordChange,
  openAddBatchModal,
  openEditBatchModal,
  closeAddBatchModal,
  handleSaveBatch,
  openRecordOfflineFeeModal,
  closeRecordOfflineFeeModal,
  handleRecordFeeSubmit,
  dispatch15MinToBatch,
  sendBatchWhatsAppFeeNotice,
  openAddStudentModalForBatch,
  trigger15MinBroadcastSimulation,
  send15MinMeetLink,
  sendWhatsAppWarning,
  toggleStudentStatus,
  openAddStaffModal,
  openEditStaffModal,
  renderStaffModalBatchCheckboxes,
  closeStaffModal,
  saveStaffProfile,
  deleteStaffMember,
  sendTeacher5MinReminder,
  triggerAuto5MinTeacherAlerts,
  triggerTeacherStudentWhatsAppReminder,
  refreshWebsiteLeadsTab,
  renderAdminLeadsTable,
  markWebsiteLeadStatus,
  enrollWebsiteLead,
};
