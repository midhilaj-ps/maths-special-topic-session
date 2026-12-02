/**
 * SIMMATHS Staff & Faculty Module (Attendance Register, Whitelist & Alerts)
 */
import { store, PORTAL_SEC } from '../state.js';
import { savePortalData, refreshLucide, copyTextToClipboard, openInAppClassroom, formatTime12Hour } from './shared.js';
import { renderStudentView } from './student.js';
import { renderAdminView } from './admin.js';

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

export {
  selectFacultyDemo,
  selectStaffBatchForRegister,
  copySingleBatchWhitelist,
  renderStaffView,
  renderStaffAttendanceRoster,
  setStudentAttendanceStatus,
  markAllAttendance,
  saveAttendanceRegister,
  sendAbsenceWhatsAppNotices,
  copyStaffCurrentBatchEmails,
};
