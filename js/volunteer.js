/* Volunteer application inside the Volunteer door on the Community page.
   Sends the answers to the SoulHauss script, which saves them to a private sheet in Google Drive. */
(function () {
  var form = document.getElementById('vl-f');
  if (!form) return;
  var err = document.getElementById('vl-err'), button = form.querySelector('.go');

  // ticking "Other" opens a box to say what
  ['help', 'dates'].forEach(function (name) {
    var other = form.querySelector('[name="' + name + '"][value="Other"]');
    var text = form.querySelector('[name="' + name + 'Other"]');
    other.addEventListener('change', function () {
      text.parentNode.hidden = !other.checked;
      text.required = other.checked;
    });
  });

  function value(name) {
    var found = form.querySelectorAll('[name="' + name + '"]');
    if (name === 'help' || name === 'dates') {
      var list = Array.prototype.filter.call(found, function (i) { return i.checked; }).map(function (i) {
        return i.value === 'Other' ? 'Other: ' + form.querySelector('[name="' + name + 'Other"]').value.trim() : i.value;
      });
      return list.join('; ');
    }
    if (found[0].type === 'checkbox') return found[0].checked;
    return found[0].value.trim();
  }

  // the first question, reading down the form, that still needs an answer
  function missing() {
    return Array.prototype.find.call(form.querySelectorAll('[required], [data-one] input'), function (i) {
      var set = i.closest('[data-one]');
      if (set) return !set.querySelector(':checked');
      if (i.type === 'checkbox') return !i.checked;
      if (!i.value.trim()) return true;
      return i.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value.trim());
    });
  }

  function say(el) {
    if (el.name === 'consent') return 'Please tick the box so we can look at your application.';
    if (el.type === 'email' && el.value.trim()) return 'Please add a valid email address.';
    var box = el.closest('fieldset');
    return 'Please answer: ' + (box ? box.querySelector('legend') : form.querySelector('label[for="' + el.id + '"]')).textContent;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.querySelectorAll('[aria-invalid]').forEach(function (i) { i.removeAttribute('aria-invalid'); });
    var el = missing();
    if (el) {
      el.setAttribute('aria-invalid', 'true');
      err.textContent = say(el);
      el.focus({ preventScroll: true });
      el.scrollIntoView({ block: 'center' });
      return;
    }
    var data = { form: 'volunteer' };
    ['website2', 'name', 'email', 'phone', 'dob', 'based', 'gender', 'access', 'why', 'help', 'dates', 'questions', 'consent']
      .forEach(function (n) { data[n] = value(n); });
    err.textContent = '';
    button.disabled = true;
    button.textContent = 'Sending…';
    window.sendForm(data).then(function (r) {
      button.disabled = false;
      button.textContent = 'Send my application';
      if (r && r.ok) {
        var ok = document.getElementById('vl-ok');
        form.style.display = 'none';
        ok.classList.add('show');
        ok.focus();
        return;
      }
      err.textContent = 'Sorry, that did not send. Please try again, or email connect@soulhauss.com.';
    });
  });
})();
