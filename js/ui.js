// Everything that touches the page: rendering, floating texts, toasts, modals, tabs.
(function (PP) {
  const $ = id => document.getElementById(id);
  const ui = PP.ui = {};
  let buyAmount = 1;
  let upgradeKey = '';
  let unread = 0;
  let activeTab = 'upgrades';

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---- Setup --------------------------------------------------------------------
  ui.init = function () {
    // Staff rows (built once, updated every frame)
    const staffBox = $('staff');
    PP.STAFF.forEach(s => {
      const row = document.createElement('button');
      row.className = 'staff-row';
      row.id = 'staff-' + s.id;
      row.innerHTML = '<span class="s-icon">' + s.icon + '</span>' +
        '<span class="s-main"><span class="s-name"></span><span class="s-cost"></span><span class="s-desc"></span></span>' +
        '<span class="s-count"></span>';
      row.addEventListener('click', () => {
        if (PP.buyStaff(s.id, buyAmount)) { ui.render(true); }
      });
      staffBox.appendChild(row);
    });

    document.querySelectorAll('#buy-amount button').forEach(b => b.addEventListener('click', () => {
      buyAmount = +b.dataset.n;
      document.querySelectorAll('#buy-amount button').forEach(x => x.classList.toggle('active', x === b));
      ui.render(true);
    }));

    document.querySelectorAll('#tabs button').forEach(b => b.addEventListener('click', () => ui.showTab(b.dataset.tab)));

    const paper = $('paper');
    paper.addEventListener('click', e => {
      const w = PP.click();
      ui.floatText('+' + PP.fmt(w, 1) + ' words', e.clientX, e.clientY);
      paper.classList.remove('bump'); void paper.offsetWidth; paper.classList.add('bump');
    });

    $('perks').addEventListener('click', e => {
      const t = e.target.closest('[data-perk]');
      if (t && PP.buyPerk(t.dataset.perk)) {
        PP.save();
        ui.toast('🏢 Perk bought: <b>' + esc(PP.PERKS.find(p => p.id === t.dataset.perk).name) + '</b>', 'good');
        ui.renderPerks();
      }
    });

    $('upgrades').addEventListener('click', e => {
      const t = e.target.closest('.upgrade');
      if (t && PP.buyUpgrade(t.dataset.id)) { upgradeKey = ''; ui.render(true); }
    });

    ui.newPaper();
    ui.nextHeadline();
    setInterval(ui.nextHeadline, 14000);
  };

  ui.showTab = function (tab) {
    activeTab = tab;
    document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('hidden', t.id !== 'tab-' + tab));
    if (tab === 'inbox') { unread = 0; }
    if (tab === 'achievements') ui.renderAchievements();
    if (tab === 'career') ui.renderCareer();
    if (tab === 'perks') ui.renderPerks();
    ui.render(true);
  };

  // ---- The manuscript --------------------------------------------------------------
  // A title stays on screen at least this long, however fast papers are published.
  const TITLE_HOLD_MS = 4500;
  let titleShownAt = 0, pendingPapers = 0, abstractText = '', lastVenueUpdate = 0, venue = '';

  ui.newPaper = function () {
    $('paper-title').textContent = PP.TEXT.title();
    abstractText = PP.TEXT.abstract();
    titleShownAt = performance.now();
    const st = PP.state;
    const co = [];
    if (st.staff.phd) co.push('A. PhD-Student<sup>2</sup>');
    if (st.staff.postdoc) co.push('P. Postdoc<sup>3</sup>');
    if (st.staff.consortium) co.push('and 2,997 others');
    if (st.staff.llm) co.push('<i>ChatBot et al.</i><sup>†</sup>');
    $('paper-coauthors').innerHTML = co.join(', ');
  };

  // The abstract "types itself" as the words for the current paper come in.
  // When papers come faster than you could read, it's simply shown in full.
  function renderAbstract() {
    const st = PP.state;
    const fast = PP.wps() * 3 > PP.WORDS_PER_PAPER || pendingPapers > 0;
    const n = fast ? abstractText.length : Math.floor(abstractText.length * Math.min(1, st.words / PP.WORDS_PER_PAPER));
    const body = $('paper-body');
    if (body._n !== n || body._t !== abstractText) {
      body._n = n; body._t = abstractText;
      body.textContent = abstractText.slice(0, n);
    }
  }

  ui.onPublished = function (n) {
    const now = performance.now();
    pendingPapers += n;
    if (now - titleShownAt >= TITLE_HOLD_MS) {
      // The paper on screen gets "accepted"; a new manuscript starts.
      const layer = $('stamp-layer');
      const stamp = document.createElement('div');
      stamp.className = 'stamp';
      stamp.textContent = pendingPapers > 1 ? 'ACCEPTED ×' + PP.fmt(pendingPapers) : 'ACCEPTED';
      stamp.style.transform = 'rotate(' + PP.rand(-18, 12).toFixed(0) + 'deg)';
      layer.appendChild(stamp);
      setTimeout(() => stamp.remove(), 1200);
      venue = 'Published in: ' + PP.pick(PP.TEXT.venues);
      $('paper-venue').textContent = venue;
      $('arxiv-id').textContent = String(Math.floor(PP.state.lifetimePapers) % 100000).padStart(5, '0');
      pendingPapers = 0;
      ui.newPaper();
    } else if (now - lastVenueUpdate > 250) {
      // Too fast to read every title: keep this one and count the rest.
      lastVenueUpdate = now;
      $('paper-venue').textContent = (venue || 'Draft') + ' · +' + PP.fmt(pendingPapers) + ' more papers while you read this';
    }
  };

  // ---- Small effects ---------------------------------------------------------------
  ui.floatText = function (text, x, y, cls) {
    const el = document.createElement('div');
    el.className = 'float ' + (cls || '');
    el.textContent = text;
    el.style.left = (x + PP.rand(-20, 20)) + 'px';
    el.style.top = (y - 10) + 'px';
    $('float-layer').appendChild(el);
    setTimeout(() => el.remove(), 1000);
  };

  ui.toast = function (html, cls) {
    const el = document.createElement('div');
    el.className = 'toast ' + (cls || '');
    el.innerHTML = html;
    el.addEventListener('click', () => el.remove());
    $('toasts').appendChild(el);
    setTimeout(() => el.classList.add('out'), 5500);
    setTimeout(() => el.remove(), 6200);
    ui.log(html);
  };

  ui.log = function (html) {
    const li = document.createElement('li');
    const d = new Date();
    li.innerHTML = '<span class="time">' + d.toTimeString().slice(0, 5) + '</span> ' + html;
    const log = $('log');
    log.insertBefore(li, log.firstChild);
    while (log.children.length > 60) log.lastChild.remove();
    if (activeTab !== 'inbox') unread++;
  };

  ui.nextHeadline = function () {
    const st = PP.state;
    const pool = PP.TEXT.news.filter(([c]) => c(st)).map(x => x[1]);
    const el = $('ticker-text');
    el.classList.remove('slide'); void el.offsetWidth;
    el.textContent = '📰 ' + PP.pick(pool);
    el.classList.add('slide');
  };

  // ---- Modals (one at a time, the rest wait in a queue) --------------------------------
  const queue = [];
  let current = null;
  ui.modalOpen = () => !!current;

  // opts: {title, html, buttons:[{label, cls, onClick(close)}], onOpen(el, close), cls}
  ui.modal = function (opts) {
    queue.push(opts);
    if (!current) openNext();
  };

  function openNext() {
    current = queue.shift() || null;
    const back = $('modal-back'), box = $('modal');
    if (!current) { back.classList.add('hidden'); return; }
    box.className = current.cls || '';
    box.innerHTML = '<h2>' + current.title + '</h2><div class="m-body">' + current.html + '</div><div class="m-buttons"></div>';
    const close = () => { if (current && current.onClose) current.onClose(); openNext(); };
    const btns = box.querySelector('.m-buttons');
    (current.buttons || []).forEach(b => {
      const el = document.createElement('button');
      el.innerHTML = b.label;
      if (b.cls) el.className = b.cls;
      el.addEventListener('click', () => b.onClick ? b.onClick(close, el) : close());
      btns.appendChild(el);
    });
    back.classList.remove('hidden');
    if (current.onOpen) current.onOpen(box, close);
  }

  // ---- Rendering -----------------------------------------------------------------------
  let lastFull = 0;
  ui.render = function (force) {
    const st = PP.state;
    const cps = PP.citationsPerSec();
    $('citations').textContent = PP.fmt(st.citations) + ' citations';
    $('cps').textContent = 'per second: ' + PP.fmt(cps, 1) + '  ·  ' + PP.fmt(PP.wps(), 1) + ' words/s';
    $('minor').innerHTML = 'Papers: <b>' + PP.fmt(st.papers) + '</b> &nbsp; h-index: <b>' + PP.fmt(PP.hIndex(st)) +
      '</b> &nbsp; Citations/paper: <b>' + PP.fmt(PP.paperValue(), 1) + '</b>';
    const prog = st.words / PP.WORDS_PER_PAPER;
    $('paper-progress-fill').style.width = (prog * 100).toFixed(1) + '%';
    const papersPerSec = PP.wps() / PP.WORDS_PER_PAPER;
    $('paper-progress-label').textContent = papersPerSec > 2
      ? PP.fmt(papersPerSec, 1) + ' papers per second'
      : Math.floor(st.words) + ' / ' + PP.WORDS_PER_PAPER + ' words';
    $('paper-progress').style.visibility = papersPerSec > 2 ? 'hidden' : '';
    renderAbstract();
    renderStatus();

    const now = performance.now();
    if (!force && now - lastFull < 200) return;
    lastFull = now;

    renderStaff();
    renderUpgrades();
    $('inbox-count').textContent = unread ? '(' + unread + ')' : '';
    if (PP.prof) PP.prof.update();
    if (activeTab === 'career') ui.renderCareer(true);
    if (activeTab === 'perks') ui.renderPerks(true);
    document.title = PP.fmt(st.citations) + ' citations · Publish or Perish';
  };

  function renderStatus() {
    const st = PP.state, parts = [];
    if (st.freeze) {
      const pct = 100 * (1 - st.freeze.timeLeft / st.freeze.total);
      parts.push('<div class="st freeze">⛔ ' + esc(st.freeze.reason) + ' — no progress for ' + PP.fmtTime(st.freeze.timeLeft) +
        '<div class="bar"><div style="width:' + pct.toFixed(1) + '%"></div></div></div>');
    }
    const g = st.grant;
    if (g.unlocked) {
      if (g.lapsed) {
        parts.push('<div class="st lapsed">💸 Grant expired! Students &amp; postdocs on unpaid leave (50% output). <button id="renew-btn">Write proposal</button></div>');
      } else {
        const pct = 100 * g.timeLeft / PP.grantPeriod();
        parts.push('<div class="st grant">💶 Grant funding: ' + PP.fmtTime(g.timeLeft) +
          '<div class="bar"><div style="width:' + pct.toFixed(1) + '%"></div></div></div>');
      }
    }
    for (const b of st.buffs) {
      parts.push('<div class="st buff ' + (b.bad ? 'bad' : '') + '">' + esc(b.name) + ' — ' + PP.fmtTime(b.timeLeft) + '</div>');
    }
    const html = parts.join('');
    const box = $('status');
    if (box._html !== html) {
      box._html = html; box.innerHTML = html;
      const rb = $('renew-btn');
      if (rb) rb.addEventListener('click', () => PP.events.grantProposal());
    }
  }

  function renderStaff() {
    const st = PP.state;
    let revealAhead = 2;
    for (const s of PP.STAFF) {
      const row = $('staff-' + s.id), n = st.staff[s.id];
      const known = n > 0 || s === PP.STAFF[0] || st.runCitations >= s.cost * 0.4 || st.lifetimeCitations >= s.cost * 5;
      if (!known) {
        if (revealAhead-- > 0) {
          row.classList.remove('hidden'); row.classList.add('mystery');
          row.querySelector('.s-icon').textContent = '❓';
          row.querySelector('.s-name').textContent = '???';
          row.querySelector('.s-cost').textContent = PP.fmt(PP.staffCost(s, 0)) + ' citations';
          row.querySelector('.s-desc').textContent = 'Keep publishing to find out.';
          row.querySelector('.s-count').textContent = '';
          row.disabled = true;
        } else row.classList.add('hidden');
        continue;
      }
      row.classList.remove('hidden', 'mystery');
      row.disabled = false;
      let cost = 0, owned = n;
      for (let i = 0; i < buyAmount; i++) cost += PP.staffCost(s, owned + i);
      row.querySelector('.s-icon').textContent = s.icon;
      row.querySelector('.s-name').textContent = s.name;
      row.querySelector('.s-cost').textContent = PP.fmt(cost) + ' citations' + (buyAmount > 1 ? ' (×' + buyAmount + ')' : '');
      const each = PP.staffWps(s);
      let desc = PP.TEXT.staffDesc(s, n) + ' — ' + PP.fmt(each, 1) + ' words/s each';
      if (n) desc += ', ' + PP.fmt(each * n, 1) + ' total';
      if (s.temp && st.grant.lapsed) desc += ' (unpaid leave!)';
      row.querySelector('.s-desc').textContent = desc;
      row.querySelector('.s-count').textContent = n || '';
      row.classList.toggle('poor', st.citations < cost);
    }
  }

  function renderUpgrades() {
    const st = PP.state;
    const list = PP.availableUpgrades();
    const key = list.map(u => u.id).join(',');
    const box = $('upgrades');
    if (key !== upgradeKey) {
      upgradeKey = key;
      if (!list.length) box.innerHTML = '<p class="empty">No upgrades available. Publish more. Always publish more.</p>';
      else box.innerHTML = list.map(u =>
        '<button class="upgrade g-' + u.group + '" data-id="' + u.id + '">' +
        '<span class="u-name">' + esc(u.name) + '</span><span class="u-cost">' + PP.fmt(u.cost) + '</span>' +
        '<span class="u-effect">' + esc(u.effect) + '</span>' +
        (u.flavor ? '<span class="u-flavor">' + esc(u.flavor) + '</span>' : '') + '</button>').join('');
    }
    box.querySelectorAll('.upgrade').forEach(el => {
      const u = PP.UPGRADES.find(x => x.id === el.dataset.id);
      el.classList.toggle('poor', st.citations < u.cost);
    });
  }

  ui.renderAchievements = function () {
    const st = PP.state;
    const got = PP.ACHIEVEMENTS.filter(a => st.achievements[a.id]).length;
    $('achievements').innerHTML = '<p>' + got + ' / ' + PP.ACHIEVEMENTS.length + ' unlocked (+' + got + '% production)</p>' +
      PP.ACHIEVEMENTS.map(a => st.achievements[a.id]
        ? '<div class="ach got"><b>🏅 ' + esc(a.name) + '</b><br><small>' + esc(a.desc) + '</small></div>'
        : '<div class="ach"><b>🔒 ???</b><br><small>' + esc(a.desc) + '</small></div>').join('');
  };

  let careerKey = '';
  ui.renderCareer = function (soft) {
    const st = PP.state, gain = PP.prestigeGain();
    const nextAt = PP.PRESTIGE_UNIT * Math.pow(PP.connectionsFor(st.lifetimeCitations) + 1, 3);
    const key = [gain, st.connections, Math.floor(PP.hIndex(st)), st.careers, Math.floor(st.lifetimePapers)].join('|');
    if (soft && key === careerKey) return;
    careerKey = key;
    const s = st.stats;
    $('career').innerHTML =
      '<h3>Curriculum Vitae</h3><table class="cv">' +
      '<tr><td>Career</td><td>#' + st.careers + (st.careers > 1 ? ' (Adjunct Professor of Practice, unpaid)' : ' (Lecturer, fixed-term)') + '</td></tr>' +
      '<tr><td>Lifetime papers</td><td>' + PP.fmt(st.lifetimePapers) + '</td></tr>' +
      '<tr><td>Lifetime citations</td><td>' + PP.fmt(st.lifetimeCitations) + '</td></tr>' +
      '<tr><td>h-index</td><td>' + PP.fmt(PP.hIndex(st)) + '</td></tr>' +
      '<tr><td>Reviews (done / declined / by LLM)</td><td>' + s.reviewsAccepted + ' / ' + s.reviewsDeclined + ' / ' + s.reviewsLLM + '</td></tr>' +
      '<tr><td>Parking-sign meetings</td><td>' + s.meetings + '</td></tr>' +
      '<tr><td>Retractions</td><td>' + s.retractions + '</td></tr>' +
      '<tr><td>Industry Connections</td><td>' + st.connections + ' (+' + (st.connections * 5) + '% production)</td></tr>' +
      '<tr><td>Unspent Stock Options</td><td>' + st.stockOptions + '</td></tr></table>' +
      '<h3>Move to Industry</h3><p>Quit academia for 5× the salary at Big Tech. You lose your group, upgrades and citations, ' +
      'but keep achievements and perks. You gain <b>Industry Connections</b> (+5% production each, forever) and the same number of ' +
      '<b>Stock Options</b> to spend on Industry Perks.</p>' +
      (gain > 0
        ? '<button id="prestige-btn" class="primary">Move to Industry (+' + gain + ' Connections)</button>'
        : '<button disabled>Not yet. Next connection at ' + PP.fmt(nextAt) + ' lifetime citations.</button>') +
      '<h3>Save</h3><p>The game saves automatically in this browser.</p>' +
      '<button id="export-btn">Export save</button> <button id="import-btn">Import save</button> <button id="wipe-btn" class="danger">Delete save</button>';
    const pb = $('prestige-btn');
    if (pb) pb.addEventListener('click', () => PP.events.confirmPrestige());
    $('export-btn').addEventListener('click', () => PP.events.exportDialog());
    $('import-btn').addEventListener('click', () => PP.events.importDialog());
    $('wipe-btn').addEventListener('click', () => PP.events.wipeDialog());
  };

  let perksKey = '';
  ui.renderPerks = function (soft) {
    const st = PP.state;
    const key = st.stockOptions + '|' + Object.keys(st.perks).join(',');
    if (soft && key === perksKey) return;
    perksKey = key;
    const intro = st.careers > 1 || st.stockOptions > 0
      ? '<p>You have <b>' + st.stockOptions + ' Stock Option' + (st.stockOptions === 1 ? '' : 's') + '</b> to spend. Perks last forever.</p>'
      : '<p>You get <b>Stock Options</b> when you <b>Move to Industry</b> (Career tab). Spend them here on perks that last forever.</p>';
    $('perks').innerHTML = intro + PP.PERKS.map(p => {
      const owned = st.perks[p.id];
      const blocked = p.requires && !st.perks[p.requires];
      const req = blocked ? ' (needs ' + esc(PP.PERKS.find(x => x.id === p.requires).name) + ')' : '';
      const cls = owned ? 'owned' : (blocked || st.stockOptions < p.cost ? 'poor' : '');
      return '<button class="upgrade perk ' + cls + '" data-perk="' + p.id + '"' + (owned ? ' disabled' : '') + '>' +
        '<span class="u-name">' + (owned ? '✔ ' : '') + esc(p.name) + '</span>' +
        '<span class="u-cost">' + (owned ? 'owned' : p.cost + ' SO') + '</span>' +
        '<span class="u-effect">' + esc(p.effect) + req + '</span>' +
        '<span class="u-flavor">' + esc(p.flavor) + '</span></button>';
    }).join('');
  };

  ui.esc = esc;
})(globalThis.PP = globalThis.PP || {});
