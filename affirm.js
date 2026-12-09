/* Affirmation card. Opens only when someone chooses to. Messages come from data/affirmations.json. */
(function () {
  var STAR = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0L59 41L100 50L59 59L50 100L41 59L0 50L41 41Z" fill="#E9B454"/><path d="M20 20L50 42L80 20L58 50L80 80L50 58L20 80L42 50Z" fill="#F4EAD3" opacity=".9"/></svg>';
  var cards = [], last = -1;
  var btn = document.createElement('button');
  btn.className = 'aff-open'; btn.type = 'button';
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.innerHTML = STAR + '<span>A little something</span>';
  btn.setAttribute('aria-label', 'A little something: pick a card');
  var dlg = document.createElement('dialog');
  dlg.className = 'aff'; dlg.setAttribute('aria-label', 'A card for you');
  dlg.innerHTML = '<div class="aff-wrap"><button class="aff-x" type="button" aria-label="Close">&times;</button>' +
    '<button class="aff-card" type="button" aria-label="Pick a card. Press to turn it over."><span class="aff-in">' +
    '<span class="aff-face aff-front">' + STAR + '<b>Pick a card</b><small>Tap to turn it over</small></span>' +
    '<span class="aff-face aff-back"><span class="aff-msg" id="affMsg" aria-live="polite"></span><span class="aff-sig">SoulHauss</span></span>' +
    '</span></button><div class="aff-btns"><button type="button" id="affAgain" hidden>Another card</button><button type="button" id="affClose">Close</button></div></div>';
  var card, msg, again;
  function pick() {
    if (!cards.length) return "You're welcome here.";
    var i; do { i = Math.floor(Math.random() * cards.length); } while (cards.length > 1 && i === last);
    last = i; return cards[i];
  }
  function reset() { card.classList.remove('flipped'); again.hidden = true; card.setAttribute('aria-label', 'Pick a card. Press to turn it over.'); }
  function flip() {
    if (card.classList.contains('flipped')) return;
    msg.textContent = pick(); card.classList.add('flipped'); again.hidden = false;
    card.setAttribute('aria-label', 'Your card says: ' + msg.textContent);
  }
  function open() { reset(); dlg.showModal(); card.focus(); }
  function close() { dlg.close(); btn.focus(); }
  function start() {
    document.body.appendChild(btn); document.body.appendChild(dlg);
    card = dlg.querySelector('.aff-card'); msg = dlg.querySelector('#affMsg'); again = dlg.querySelector('#affAgain');
    btn.addEventListener('click', open);
    card.addEventListener('click', flip);
    again.addEventListener('click', function () { reset(); setTimeout(function () { flip(); }, 350); });
    dlg.querySelector('.aff-x').addEventListener('click', close);
    dlg.querySelector('#affClose').addEventListener('click', close);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  }
  fetch('data/affirmations.json').then(function (r) { return r.json(); }).then(function (d) {
    cards = (d.cards || []).filter(function (c) { return c.show !== false && c.message; }).map(function (c) { return String(c.message).slice(0, 160); });
    if (cards.length) start();
  }).catch(function () { /* no cards, no button */ });
})();
