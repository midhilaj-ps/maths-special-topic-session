/**
 * SIMMATHS Student Portal Module (Academic Progress, Online Fees & Receipts)
 */
import { store, PORTAL_SEC } from '../state.js';
import { savePortalData, refreshLucide, openInAppClassroom, updateBatchDropdowns, calculateDaysRemaining, formatDateReadable, formatTime12Hour } from './shared.js';
import { renderAdminView } from './admin.js';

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

export {
  selectStudentDemo,
  renderStudentView,
  renderStudentReceipts,
  openReceiptModalForStudent,
  renderStudentAcademicDetails,
  openPaymentGatewayModal,
  closePaymentGatewayModal,
  selectPayTab,
  processFeePayment,
  openReceiptModal,
  closeReceiptModal,
  openAddStudentModal,
  closeAddStudentModal,
  handleCreateStudent,
};
