/**
 * SIMMATHS Decoupled Portal Authentication Module (Bearer Token + Firewall)
 */
import { store, PORTAL_SEC } from '../state.js';
import { loginViaApi, logoutViaApi } from '../api-client.js';
import { hideAllPortalViews, updateHeaderUserBadge, switchPortalView, refreshLucide } from './shared.js';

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

export {
  logoutPortal,
  openLoginModal,
  closeLoginModal,
  selectLoginTab,
  toggleLoginPasswordVisibility,
  showLoginError,
  handleLoginSubmit,
  openForgotPasswordModal,
  closeForgotPasswordModal,
  backToLoginFromForgot,
  searchForgotPasswordAccount,
  quickFillAndLogin,
};
