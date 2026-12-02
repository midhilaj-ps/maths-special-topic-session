/**
 * SIMMATHS Decoupled Portal & Admin Entry Point
 */
import { store } from './state.js';
import * as auth from './modules/auth.js';
import * as student from './modules/student.js';
import * as staff from './modules/staff.js';
import * as admin from './modules/admin.js';
import * as shared from './modules/shared.js';

// Expose global handlers for portal.html declarative UI callbacks
Object.assign(
  window,
  auth,
  student,
  staff,
  admin,
  shared
);

document.addEventListener('DOMContentLoaded', async () => {
  await shared.loadPortalData();
  shared.initEventListeners();
  shared.updateBatchDropdowns();

  const savedSession = localStorage.getItem('simmaths_active_session');
  if (savedSession) {
    try {
      store.activeSession = JSON.parse(savedSession);
      shared.updateHeaderUserBadge(store.activeSession);
      if (store.activeSession.role === 'staff') {
        store.currentStaffId = store.activeSession.id;
        shared.switchPortalView('staff');
      } else if (store.activeSession.role === 'admin') {
        shared.switchPortalView('admin');
      } else {
        store.currentStudentId = store.activeSession.id;
        shared.switchPortalView('student');
      }
      auth.closeLoginModal();
    } catch (e) {
      console.warn('Could not parse saved session', e);
      auth.logoutPortal();
    }
  } else {
    shared.hideAllPortalViews();
    auth.openLoginModal();
  }

  shared.checkUrlParams();
  shared.startCountdownTimer();
  shared.refreshLucide();
});
