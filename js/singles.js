/* Singles night registration. The photo is made smaller on the visitor's phone, then sent with the answers
   to the SoulHauss script, which saves both privately in Google Drive. No sign-in needed. */
(function () {
  var form = document.getElementById('sg-form');
  if (!form) return;
  var $ = function (id) { return document.getElementById(id); };
  var err = $('sg-err'), file = $('sg-photo'), preview = $('sg-preview'), button = form.querySelector('.go');
  var photo = '';

  function shrink(f) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(f), img = new Image();
      img.onload = function () {
        var k = Math.min(1, 1600 / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        var g = c.getContext('2d');
        g.fillStyle = '#fff';
        g.fillRect(0, 0, c.width, c.height);
        g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(); };
      img.src = url;
    });
  }

  file.addEventListener('change', function () {
    photo = '';
    preview.hidden = true;
    err.textContent = '';
    if (!file.files[0]) return;
    shrink(file.files[0]).then(function (data) {
      photo = data;
      preview.src = data;
      preview.hidden = false;
    }, function () {
      file.value = '';
      err.textContent = 'We could not open that picture. Please choose a JPG or PNG.';
    });
  });

  // ticking "Other" opens a box to say what
  var other = form.querySelector('[name="friends"][value="Other"]'), otherText = $('sg-friendsOther');
  other.addEventListener('change', function () {
    $('sg-otherwrap').hidden = !other.checked;
    otherText.required = other.checked;
  });

  function value(name) {
    var found = form.querySelectorAll('[name="' + name + '"]');
    if (found[0].type === 'radio' || (found[0].type === 'checkbox' && found.length > 1)) {
      return Array.prototype.filter.call(found, function (i) { return i.checked; }).map(function (i) { return i.value; }).join(', ');
    }
    if (found[0].type === 'checkbox') return found[0].checked;
    return found[0].value.trim();
  }

  // the first question, reading down the page, that still needs an answer
  function missing() {
    return Array.prototype.find.call(form.querySelectorAll('[required], [data-one] input'), function (i) {
      var set = i.closest('[data-one]');
      if (set) return !set.querySelector(':checked');
      if (i.type === 'radio') return !form.querySelector('[name="' + i.name + '"]:checked');
      if (i.type === 'checkbox') return !i.checked;
      if (i.type === 'file') return !photo;
      if (!i.value.trim()) return true;
      return i.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value.trim());
    });
  }

  function say(el) {
    if (el.type === 'file') return 'Please add a photo.';
    if (el.name === 'consent') return 'We need your yes to this to include you.';
    if (el.name === 'contact') return 'Please tick the box so we can contact you about the event.';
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
    var data = { form: 'singles', photo: photo.split(',')[1] };
    ['website2', 'name', 'known', 'email', 'age', 'gender', 'based', 'meet', 'meetage', 'looking', 'qualities',
      'friends', 'love', 'firstdate', 'oneThing', 'before', 'access', 'else', 'consent', 'contact', 'future']
      .forEach(function (n) { data[n] = value(n); });
    if (other.checked) data.friends = data.friends.replace(/Other$/, 'Other: ' + otherText.value.trim());
    err.textContent = '';
    button.disabled = true;
    button.textContent = 'Sending…';
    window.sendForm(data).then(function (r) {
      button.disabled = false;
      button.textContent = 'Send my registration';
      if (r && r.ok) {
        form.hidden = true;
        $('sg-done').hidden = false;
        $('sg-done').focus();
        return;
      }
      err.textContent = 'Sorry, that did not send. Please try again, or email connect@soulhauss.com.';
    });
  });
})();
