/* Kind words: a map and a list of the messages people have shared, plus the form to share one.
   Messages come from data/messages.json. Each one is added by hand, after it has been read and approved.
   The form sends to the SoulHauss Google Sheets script, which saves it privately. Nothing appears until it is approved. */
(function () {
  var NS = 'http://www.w3.org/2000/svg', W = 640, H = 300;
  var LAND = [
    [[-168,66],[-140,70],[-95,72],[-80,70],[-62,60],[-55,50],[-67,44],[-76,35],[-81,25],[-97,26],[-97,18],[-88,15],[-80,8],[-92,14],[-105,20],[-115,30],[-124,40],[-125,49],[-135,58],[-150,60],[-165,60]],
    [[-55,60],[-45,60],[-20,70],[-20,82],[-60,82],[-70,76]],
    [[-80,10],[-60,10],[-50,0],[-35,-6],[-40,-22],[-48,-28],[-58,-38],[-66,-46],[-72,-54],[-75,-45],[-71,-30],[-70,-18],[-81,-5]],
    [[-10,36],[-9,43],[-2,48],[-5,50],[5,53],[8,57],[5,62],[15,68],[28,71],[40,67],[40,55],[30,46],[28,41],[22,37],[14,38],[8,43],[0,38]],
    [[-6,50],[2,51],[0,54],[-3,58],[-6,56]],
    [[-17,21],[-10,30],[-5,36],[10,37],[20,32],[32,31],[35,25],[43,12],[51,12],[40,-3],[40,-15],[33,-26],[20,-35],[14,-28],[12,-12],[9,-1],[8,4],[-8,4],[-17,14]],
    [[28,41],[40,55],[40,67],[60,70],[100,77],[140,72],[170,68],[180,65],[160,58],[142,52],[135,43],[122,38],[122,30],[110,20],[106,10],[100,2],[98,15],[90,22],[80,10],[73,20],[67,25],[57,25],[57,18],[43,13],[35,30],[35,36]],
    [[114,-22],[122,-18],[136,-12],[142,-11],[146,-19],[153,-27],[150,-37],[140,-38],[130,-32],[115,-34]]
  ];
  function project(lon, lat) { return [(lon + 180) / 360 * W, (75 - lat) / 132 * H]; }
  function inside(x, y, poly) {
    var c = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var a = poly[i], b = poly[j];
      if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function svg(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    parent.appendChild(e);
    return e;
  }

  var map = document.getElementById('kw-map'), feed = document.getElementById('kw-feed'), count = document.getElementById('kw-count');
  if (map && feed) {
    // the land, drawn as a grid of small dots
    var polys = LAND.map(function (p) { return p.map(function (q) { return project(q[0], q[1]); }); });
    var land = svg('g', { 'aria-hidden': 'true' }, map);
    for (var y = 4; y < H; y += 8) for (var x = 4; x < W; x += 8) {
      if (polys.some(function (p) { return inside(x, y, p); })) svg('circle', { cx: x, cy: y, r: 2.3, fill: '#F3EFDD', opacity: '.42' }, land);
    }

    var cards = [], marks = [];
    function pick(i, scroll) {
      cards.forEach(function (c, k) { c.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      marks.forEach(function (m, k) {
        if (!m) return;
        m.core.setAttribute('r', k === i ? 8 : 5.2);
        m.core.setAttribute('fill', k === i ? '#FFF1C9' : '#E9B454');
      });
      if (scroll && cards[i]) feed.scrollTop = cards[i].offsetTop - feed.offsetTop - 8;
    }
    function where(m) { return [m.city, m.country].filter(Boolean).join(', '); }

    function show(list) {
      var places = {};
      list.forEach(function (m) { if (m.country) places[String(m.country).trim().toLowerCase()] = 1; });
      var countries = Object.keys(places).length;
      if (!list.length) {
        count.textContent = 'No messages yet';
        var none = document.createElement('p');
        none.className = 'kw__empty';
        none.textContent = 'No messages yet. Yours could be the first.';
        feed.appendChild(none);
        return;
      }
      count.textContent = list.length + (list.length === 1 ? ' message' : ' messages') + (countries ? ' from ' + countries + (countries === 1 ? ' country' : ' countries') : '');
      list.forEach(function (m, i) {
        var mark = null;
        if (typeof m.lon === 'number' && typeof m.lat === 'number') {
          var p = project(m.lon, m.lat);
          var g = svg('g', { 'class': 'kw__mk', tabindex: '0', role: 'button', 'aria-label': 'Read the message from ' + (where(m) || 'this place') }, map);
          svg('circle', { cx: p[0], cy: p[1], r: 6, fill: '#E9B454', 'class': 'kw__pulse' }, g);
          mark = { core: svg('circle', { cx: p[0], cy: p[1], r: 5.2, fill: '#E9B454', 'class': 'kw__core' }, g) };
          svg('circle', { cx: p[0], cy: p[1], r: 16, fill: 'transparent' }, g);
          g.addEventListener('click', function () { pick(i, true); });
          g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i, true); } });
        }
        marks.push(mark);
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'kw__msg';
        b.setAttribute('aria-pressed', 'false');
        var q = document.createElement('q');
        q.textContent = '\u201C' + m.text + '\u201D';
        var s = document.createElement('small');
        s.textContent = [m.name, where(m)].filter(Boolean).join(', ') || 'Someone, somewhere';
        b.appendChild(q);
        b.appendChild(s);
        b.addEventListener('click', function () { pick(i, false); });
        feed.appendChild(b);
        cards.push(b);
      });
    }

    fetch('data/messages.json', { cache: 'no-cache' })
      .then(function (r) { return r.json(); })
      .then(function (d) { show((d && d.messages) || []); })
      .catch(function () { count.textContent = 'The messages could not load just now'; });
  }

  /* the form */
  var form = document.getElementById('kw-f');
  if (!form) return;
  var err = document.getElementById('kw-err'), button = form.querySelector('.go'), text = document.getElementById('kw-text'), left = document.getElementById('kw-left');
  function tally() { left.textContent = String(400 - text.value.length); }
  text.addEventListener('input', tally);
  tally();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.querySelectorAll('[aria-invalid]').forEach(function (i) { i.removeAttribute('aria-invalid'); });
    var consent = form.querySelector('[name="consent"]');
    if (!text.value.trim()) {
      text.setAttribute('aria-invalid', 'true');
      err.textContent = 'Please write your message first.';
      text.focus();
      return;
    }
    if (!consent.checked) {
      consent.setAttribute('aria-invalid', 'true');
      err.textContent = 'Please tick the box so we know you are happy for it to be shown.';
      consent.focus();
      return;
    }
    var data = { form: 'message', consent: true };
    ['website2', 'text', 'name', 'city', 'country'].forEach(function (n) { data[n] = form.querySelector('[name="' + n + '"]').value.trim(); });
    err.textContent = '';
    button.disabled = true;
    button.textContent = 'Sending\u2026';
    window.sendForm(data).then(function (r) {
      button.disabled = false;
      button.textContent = 'Send for a quick look';
      if (r && r.ok) {
        var ok = document.getElementById('kw-ok');
        form.style.display = 'none';
        document.getElementById('kw-intro').hidden = true;
        ok.hidden = false;
        ok.focus();
        return;
      }
      err.textContent = 'Sorry, that did not send. Please try again, or email connect@soulhauss.com.';
    });
  });
})();
