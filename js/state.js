// Game state, derived numbers, the simulation tick, buying, saving. No DOM code here.
(function (PP) {
  const SAVE_KEY = 'publishOrPerish.v1';
  PP.WORDS_PER_PAPER = 250;
  PP.BASE_PAPER_VALUE = 12.5;   // citations per paper
  PP.BASE_CLICK = 10;           // words per click
  PP.GRANT_PERIOD = 300;        // seconds
  PP.PRESTIGE_UNIT = 1e12;       // run citations for the first Industry Connection
  PP.ENDING_CITATIONS = 1e15;

  // Hooks the UI fills in. The simulation only calls them.
  PP.hooks = { notify() {}, published() {}, event() {}, grantLapsed() {}, achievement() {} };

  PP.newState = function () {
    const staff = {};
    PP.STAFF.forEach(s => (staff[s.id] = 0));
    return {
      version: 1,
      words: 0, papers: 0, citations: 0, runCitations: 0,
      lifetimeCitations: 0, lifetimePapers: 0,
      clicks: 0, staff, upgrades: {}, achievements: {},
      connections: 0, stockOptions: 0, perks: {}, careers: 1,
      grant: { unlocked: false, timeLeft: PP.GRANT_PERIOD, lapsed: false, renewals: 0 },
      stats: { reviewsAccepted: 0, reviewsDeclined: 0, reviewsLLM: 0, meetings: 0, retractions: 0,
        golden: 0, reviewer2: 0, spam: 0 },
      buffs: [],                 // {id, name, prod, click, timeLeft}
      freeze: null,              // {reason, timeLeft}
      reviewer2Pending: false,
      nextEvent: 90, nextGolden: 75,
      endingSeen: false,
      lastSave: Date.now(),
    };
  };

  PP.state = PP.newState();

  // ---- Derived values -------------------------------------------------------
  PP.owned = id => PP.state.upgrades[id];
  PP.perk = id => !!PP.state.perks[id];
  PP.flag = f => PP.UPGRADES.some(u => u.flag === f && PP.state.upgrades[u.id]) ||
    PP.PERKS.some(p => p.flags && p.flags.includes(f) && PP.state.perks[p.id]);

  PP.hIndex = st => Math.floor(Math.min(st.lifetimePapers, Math.sqrt(st.lifetimeCitations)));

  PP.staffCost = (s, owned) => Math.ceil(s.cost * Math.pow(1.15, owned) *
    (s.ai && PP.perk('earlyapi') ? 0.75 : 1));

  // Production bonus per achievement: 1%, more with perks.
  PP.achievementBonus = () => 0.01 + (PP.perk('brand') ? 0.02 : 0) + (PP.perk('wiki') ? 0.02 : 0);

  // Global multiplier on all words/sec (prestige, achievements, buffs).
  PP.globalMult = function (ignoreTemporary) {
    const st = PP.state;
    let m = (1 + 0.05 * st.connections) * (1 + PP.achievementBonus() * Object.keys(st.achievements).length);
    if (PP.perk('compound')) m *= 1 + 0.01 * st.stockOptions;
    if (!ignoreTemporary) for (const b of st.buffs) m *= b.prod || 1;
    return m;
  };

  PP.staffWps = function (s, ignoreTemporary) {
    const st = PP.state;
    let x = s.wps;
    for (const u of PP.UPGRADES) if (u.tierMult && u.tierMult.tier === s.id && st.upgrades[u.id]) x *= u.tierMult.x;
    if (s.temp && st.grant.lapsed && !ignoreTemporary) x *= 0.5;
    return x * PP.globalMult(ignoreTemporary);
  };

  // Words per second from all staff. ignoreTemporary: without buffs, freezes, grant lapses.
  // ignoreFreeze: with buffs, but as if no meeting/review were going on (used for click bonuses).
  PP.wps = function (ignoreTemporary, ignoreFreeze) {
    const st = PP.state;
    if (st.freeze && !ignoreTemporary && !ignoreFreeze) return 0;
    let total = 0;
    for (const s of PP.STAFF) if (st.staff[s.id]) total += st.staff[s.id] * PP.staffWps(s, ignoreTemporary);
    return total;
  };

  PP.paperValue = function () {
    let v = PP.BASE_PAPER_VALUE;
    for (const u of PP.UPGRADES) if (u.paperMult && PP.state.upgrades[u.id]) v *= u.paperMult;
    return v;
  };

  PP.citationsPerSec = () => PP.wps() / PP.WORDS_PER_PAPER * PP.paperValue();
  PP.citationsPerSecBase = () => PP.wps(true) / PP.WORDS_PER_PAPER * PP.paperValue();

  PP.clickWords = function () {
    const st = PP.state;
    let w = PP.BASE_CLICK, pct = 0;
    for (const u of PP.UPGRADES) {
      if (!st.upgrades[u.id]) continue;
      if (u.clickMult) w *= u.clickMult;
      if (u.clickPct) pct += u.clickPct;
    }
    if (PP.perk('chair')) w *= 2;
    // The % part uses boosted production, so Deadline Extension + Caffeine stack into a combo.
    w = w * (1 + 0.05 * st.connections) + pct * PP.wps(false, true);
    for (const b of st.buffs) w *= b.click || 1;
    if (st.freeze) w *= 0.25;
    return w;
  };

  PP.risk = function () {
    let r = 0;
    for (const u of PP.UPGRADES) if (u.risk && PP.state.upgrades[u.id]) r += u.risk;
    return r;
  };

  PP.grantPeriod = () => PP.GRANT_PERIOD * (PP.flag('longGrant') ? 2 : 1);

  // ---- Actions ---------------------------------------------------------------
  PP.addWords = function (w) {
    const st = PP.state;
    st.words += w;
    if (st.words >= PP.WORDS_PER_PAPER) {
      const n = Math.floor(st.words / PP.WORDS_PER_PAPER);
      st.words -= n * PP.WORDS_PER_PAPER;
      PP.addPapers(n);
    }
  };

  PP.addPapers = function (n) {
    const st = PP.state;
    st.papers += n;
    st.lifetimePapers += n;
    PP.addCitations(n * PP.paperValue());
    PP.hooks.published(n);
  };

  PP.addCitations = function (c) {
    const st = PP.state;
    st.citations += c;
    if (c > 0) { st.runCitations += c; st.lifetimeCitations += c; }
    if (st.citations < 0) st.citations = 0;
  };

  PP.click = function () {
    const w = PP.clickWords();
    PP.state.clicks++;
    PP.addWords(w);
    return w;
  };

  PP.buyStaff = function (id, amount) {
    const st = PP.state, s = PP.STAFF.find(x => x.id === id);
    let bought = 0;
    for (let i = 0; i < (amount || 1); i++) {
      const c = PP.staffCost(s, st.staff[id]);
      if (st.citations < c) break;
      st.citations -= c;
      st.staff[id]++;
      bought++;
    }
    if (bought && s.temp && !st.grant.unlocked) {
      st.grant.unlocked = true;
      st.grant.timeLeft = PP.grantPeriod();
      PP.hooks.notify('💶 Your first grant! Students and postdocs are funded for ' + PP.fmtTime(st.grant.timeLeft) + '. Renew it before it runs out.');
    }
    return bought;
  };

  PP.buyUpgrade = function (id) {
    const st = PP.state, u = PP.UPGRADES.find(x => x.id === id);
    if (!u || st.upgrades[id] || st.citations < u.cost || !u.unlock(st)) return false;
    st.citations -= u.cost;
    st.upgrades[id] = true;
    return true;
  };

  PP.availableUpgrades = function () {
    const st = PP.state;
    return PP.UPGRADES.filter(u => !st.upgrades[u.id] && u.unlock(st)).sort((a, b) => a.cost - b.cost);
  };

  PP.renewGrant = function () {
    const g = PP.state.grant;
    g.lapsed = false;
    g.timeLeft = PP.grantPeriod();
    g.renewals++;
  };

  PP.addBuff = function (b) {
    const st = PP.state;
    st.buffs = st.buffs.filter(x => x.id !== b.id);
    st.buffs.push(b);
  };

  PP.freeze = function (reason, seconds) {
    PP.state.freeze = { reason, timeLeft: seconds, total: seconds };
  };

  // ---- Prestige ----------------------------------------------------------------
  PP.connectionsFor = c => Math.floor(Math.cbrt(c / PP.PRESTIGE_UNIT));
  PP.prestigeGain = () => Math.max(0, PP.connectionsFor(PP.state.lifetimeCitations) - PP.state.connections);

  PP.moveToIndustry = function () {
    const old = PP.state;
    const gain = PP.prestigeGain();
    const st = PP.newState();
    st.connections = old.connections + gain;
    st.careers = old.careers + 1;
    st.lifetimeCitations = old.lifetimeCitations;
    st.lifetimePapers = old.lifetimePapers;
    st.achievements = old.achievements;
    st.stats = old.stats;
    st.endingSeen = old.endingSeen;
    st.clicks = old.clicks;
    st.perks = old.perks;
    st.profRank = old.profRank;   // so the new career announces the Industry Guru
    st.stockOptions = old.stockOptions + gain;
    PP.state = st;
    PP.applyStartPerks();
    return gain;
  };

  // Starting bonuses for a new career.
  PP.applyStartPerks = function () {
    const st = PP.state;
    if (PP.perk('vested')) PP.addCitations(5000);
    if (PP.perk('alumni')) {
      st.staff.intern += 10;
      st.staff.postdoc += 1;
      st.grant.unlocked = true;
      st.grant.timeLeft = PP.grantPeriod();
    }
  };

  PP.buyPerk = function (id) {
    const st = PP.state, p = PP.PERKS.find(x => x.id === id);
    if (!p || st.perks[id] || st.stockOptions < p.cost) return false;
    if (p.requires && !st.perks[p.requires]) return false;
    st.stockOptions -= p.cost;
    st.perks[id] = true;
    return true;
  };

  // ---- Tick --------------------------------------------------------------------
  PP.tick = function (dt) {
    const st = PP.state;

    if (st.freeze) {
      st.freeze.timeLeft -= dt;
      if (st.freeze.timeLeft <= 0) st.freeze = null;
    }
    PP.addWords(PP.wps() * dt);

    // Buffs pause while a meeting/review freezes you, so you don't lose your bonus.
    if (!st.freeze) {
      for (const b of st.buffs) b.timeLeft -= dt;
      st.buffs = st.buffs.filter(b => b.timeLeft > 0);
    }

    // Grants
    const g = st.grant;
    if (g.unlocked && !g.lapsed) {
      g.timeLeft -= dt;
      if (g.timeLeft <= 0) {
        if (PP.flag('autoGrant')) {
          PP.renewGrant();
          PP.hooks.notify('💼 Your grant consultant renewed the grant. Their invoice is larger than the grant.');
        } else {
          g.lapsed = true;
          g.timeLeft = 0;
          PP.hooks.grantLapsed();
        }
      }
    }

    // Random events and windfalls
    st.nextEvent -= dt;
    if (st.nextEvent <= 0) {
      st.nextEvent = PP.rand(60, 140);
      PP.hooks.event(PP.pickEvent());
    }
    st.nextGolden -= dt;
    if (st.nextGolden <= 0) {
      st.nextGolden = PP.rand(180, 360) * (PP.flag('moreGolden') ? 0.75 : 1) * (PP.perk('linkedin') ? 0.8 : 1);
      PP.hooks.event('golden');
    }

    // Ending
    if (!st.endingSeen && st.staff.ailab >= 1 && st.runCitations >= PP.ENDING_CITATIONS) {
      st.endingSeen = true;
      PP.hooks.event('ending');
    }

    PP.checkAchievements();
  };

  PP.pickEvent = function () {
    const st = PP.state;
    const options = [];
    if (st.papers >= 3) options.push(['review', PP.flag('fewerReviews') ? 1 : 4]);
    const totalStaff = PP.STAFF.reduce((a, s) => a + st.staff[s.id], 0);
    if (totalStaff >= 5) options.push(['meeting', 2]);
    if (st.upgrades.goldoa) options.push(['spam', 2]);
    const r = PP.risk();
    if (r > 0) options.push(['retraction', r * 10]);
    if (!options.length) return null;
    let total = options.reduce((a, o) => a + o[1], 0), x = Math.random() * total;
    for (const [id, w] of options) { if ((x -= w) <= 0) return id; }
    return options[0][0];
  };

  PP.checkAchievements = function () {
    const st = PP.state;
    for (const a of PP.ACHIEVEMENTS) {
      if (!st.achievements[a.id] && a.test(st)) {
        st.achievements[a.id] = true;
        PP.hooks.achievement(a);
      }
    }
  };

  // ---- Saving -------------------------------------------------------------------
  PP.serialize = () => JSON.stringify(PP.state);

  PP.loadFrom = function (json) {
    const data = JSON.parse(json);
    const base = PP.newState();
    const st = Object.assign(base, data);
    st.staff = Object.assign(PP.newState().staff, data.staff);
    st.grant = Object.assign(PP.newState().grant, data.grant);
    st.stats = Object.assign(PP.newState().stats, data.stats);
    st.buffs = Array.isArray(data.buffs) ? data.buffs : [];
    st.perks = data.perks || {};
    if (typeof data.stockOptions !== 'number') st.stockOptions = st.connections || 0;  // saves from before the perk shop
    PP.state = st;
  };

  PP.save = function () {
    PP.state.lastSave = Date.now();
    try { localStorage.setItem(SAVE_KEY, PP.serialize()); return true; } catch (e) { return false; }
  };

  // Returns seconds of offline progress applied (0 if none).
  PP.load = function () {
    let raw = null;
    try { raw = localStorage.getItem(SAVE_KEY); } catch (e) { return 0; }
    if (!raw) return 0;
    try { PP.loadFrom(raw); } catch (e) { return 0; }
    const away = Math.min(3600, Math.max(0, (Date.now() - PP.state.lastSave) / 1000));
    PP.state.freeze = null;
    if (away > 60) {
      // Offline progress only with the Remote Work Policy perk (like Cookie Clicker's prestige upgrade).
      if (!PP.perk('remote')) return { seconds: away, citations: 0, noPerk: true };
      const before = PP.state.runCitations;
      PP.addWords(PP.wps(true) * away * (PP.perk('async') ? 1 : 0.5));
      return { seconds: away, citations: PP.state.runCitations - before };
    }
    return 0;
  };

  PP.wipe = function () {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
    PP.state = PP.newState();
  };

  PP.exportSave = () => btoa(unescape(encodeURIComponent(PP.serialize())));
  PP.importSave = function (text) {
    PP.loadFrom(decodeURIComponent(escape(atob(text.trim()))));
    PP.save();
  };
})(globalThis.PP = globalThis.PP || {});
