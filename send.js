/* Sends a form to the SoulHauss Google Sheets script. Paste the web app address below once it exists. */
window.SOULHAUSS_FORMS_URL = 'https://script.google.com/macros/s/AKfycbyWJd7HKS-ji8ifobbvCx4hpmQ5sZtHrZJ0l5F9quM2U4MvRHMBUVb6YJ_5-hB3gbfL/exec';
window.sendForm = function (data) {
  if (!window.SOULHAUSS_FORMS_URL) return Promise.resolve({ ok: false, notConnected: true });
  return fetch(window.SOULHAUSS_FORMS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) })
    .then(function (r) { return r.json(); })
    .catch(function () { return { ok: false }; });
};
