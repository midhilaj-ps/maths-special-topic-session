/**
 * SIMMATHS Public Website - Shared Configuration, Security & UI Helpers
 */
export const API_ENDPOINTS = {
  publicSummary: '/api/public/summary',
  enrollments: '/api/public/enrollments',
};

export const WHATSAPP_HELPLINE = '918590987327';

const SIMMATHS_WAF = {
  lastBookingMs: 0,
  escapeHTML(str) {
    return String(str || '').replace(/[&<>"'`/]/g, (c) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
      '`': '&#96;',
      '/': '&#x2F;'
    }[c]));
  },
  hasAttackPayload(str) {
    return /<\s*script|javascript:|vbscript:|on(?:error|load|click|mouseover)\s*=|union\s+select|document\.cookie/i.test(String(str || ''));
  },
  cleanField(str, maxLen = 120) {
    return String(str || '').replace(/[<>]/g, '').trim().slice(0, maxLen);
  }
};

// Lightweight viewport + tab visibility helper so off-screen canvases pause automatically (prevents mobile & laptop lag)
const SIMMATHS_IS_MOBILE = () => window.innerWidth < 768;

export { SIMMATHS_WAF, SIMMATHS_IS_MOBILE };

function showToast(message, type = 'info') {
  let toast = document.getElementById('custom-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'custom-toast';
    toast.className = 'fixed top-5 right-5 z-50 px-5 py-3 rounded-xl shadow-xl text-sm font-semibold transition-all transform duration-300 translate-y-[-20px] opacity-0 pointer-events-none flex items-center gap-3';
    document.body.appendChild(toast);
  }

  if (type === 'warning') {
    toast.className = 'fixed top-5 right-5 z-50 px-5 py-3 rounded-xl shadow-xl text-sm font-semibold transition-all transform duration-300 bg-amber-500 text-slate-950 border border-amber-400';
  } else {
    toast.className = 'fixed top-5 right-5 z-50 px-5 py-3 rounded-xl shadow-xl text-sm font-semibold transition-all transform duration-300 bg-slate-900 text-white border border-slate-700';
  }

  toast.textContent = message;
  toast.classList.remove('opacity-0', 'translate-y-[-20px]', 'pointer-events-none');

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-[-20px]', 'pointer-events-none');
  }, 3500);
}

export { showToast };
window.showToast = showToast;
