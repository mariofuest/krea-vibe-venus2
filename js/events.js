// Random events, windfalls (golden pop-ups), grant proposals and dialogs.
(function (PP) {
  const ev = PP.events = {};
  const ui = PP.ui;
  const $ = id => document.getElementById(id);

  // Seconds of current production, used to size rewards and penalties.
  const prodSeconds = s => PP.citationsPerSecBase() * s;

  ev.handle = function (type) {
    if (type === 'golden') return ev.spawnGolden();
    if (type === 'ending') return ev.ending();
    // Don't stack popups: if one is open or we're frozen, try again soon.
    if (!type) return;
    if (ui.modalOpen() || PP.state.freeze) { PP.state.nextEvent = 20; return; }
    if (type === 'review') ev.review();
    else if (type === 'meeting') ev.meeting();
    else if (type === 'spam') ev.spam();
    else if (type === 'retraction') ev.retraction();
  };

  // ---- Windfalls ---------------------------------------------------------------------
  function pickGolden() {
    const st = PP.state;
    if (st.reviewer2Pending) { st.reviewer2Pending = false; return PP.GOLDEN.find(g => g.id === 'reviewer2'); }
    const total = PP.GOLDEN.reduce((a, g) => a + g.weight, 0);
    let x = Math.random() * total;
    for (const g of PP.GOLDEN) if ((x -= g.weight) <= 0) return g;
    return PP.GOLDEN[0];
  }

  ev.spawnGolden = function () {
    const g = pickGolden();
    const el = document.createElement('button');
    el.className = 'golden' + (g.cursed ? ' cursed' : '');
    el.innerHTML = '<span>' + g.icon + '</span>';
    el.title = g.cursed ? 'An envelope from the editor…' : 'Something good! Click it!';
    el.style.left = PP.rand(5, 85) + 'vw';
    el.style.top = PP.rand(15, 80) + 'vh';
    el.addEventListener('click', e => {
      el.remove();
      ev.applyGolden(g, e.clientX, e.clientY);
    });
    $('float-layer').appendChild(el);
    setTimeout(() => el.remove(), 13000);
  };

  ev.applyGolden = function (g, x, y) {
    const st = PP.state;
    const dur = s => s * (PP.flag('longBuffs') ? 1.5 : 1);
    st.stats.golden++;
    if (g.id === 'deadline') {
      PP.addBuff({ id: 'deadline', name: '⏳ Deadline Extension: production ×7', prod: 7, timeLeft: dur(77) });
      ui.toast('<b>Deadline Extension!</b> The editor gave you one more week. Production ×7 for ' + Math.round(dur(77)) + 's.', 'good');
    } else if (g.id === 'viral') {
      const c = Math.max(13, Math.min(st.citations * 0.15, prodSeconds(900)));
      PP.addCitations(c);
      ui.floatText('+' + PP.fmt(c) + ' citations', x, y, 'big');
      ui.toast('<b>Viral Preprint!</b> Someone posted your figure 3 without context. +' + PP.fmt(c) + ' citations.', 'good');
    } else if (g.id === 'caffeine') {
      PP.addBuff({ id: 'caffeine', name: '☕ Caffeine IV: clicks ×77', click: 77, timeLeft: dur(13) });
      ui.toast('<b>Caffeine IV Drip!</b> Clicks ×77 for ' + Math.round(dur(13)) + 's. Your heart rate is now a citation metric.', 'good');
    } else if (g.id === 'nature') {
      const c = Math.max(100, Math.min(st.citations * 0.3, prodSeconds(2400)));
      PP.addCitations(c);
      ui.floatText('+' + PP.fmt(c) + ' citations', x, y, 'big');
      ui.toast('<b>Nature Accepts!</b> After only 4 rounds of revision and €9,750. +' + PP.fmt(c) + ' citations.', 'good');
    } else if (g.id === 'reviewer2') {
      st.stats.reviewer2++;
      PP.addBuff({ id: 'r2', name: '🖍️ Reviewer 2: production ×0.5', prod: 0.5, timeLeft: 45, bad: true });
      ui.toast('<b>Reviewer 2:</b> "The authors should cite my 14 papers and redo all experiments in a different universe." Production halved for 45s.', 'bad');
    }
  };

  // ---- Review request ----------------------------------------------------------------
  ev.review = function () {
    const st = PP.state;
    const safe = PP.flag('safeLLM');
    ui.modal({
      title: '📧 Invitation to Review',
      html: '<p>Dear Esteemed Professor,</p><p>Given your outstanding expertise, we invite you to review ' +
        PP.pick(PP.TEXT.reviewTitles) + ' for the <i>' + PP.pick(PP.TEXT.venues) + '</i>.</p>' +
        '<p>There is no payment. There is no recognition. The deadline was yesterday.</p>',
      buttons: [
        { label: '✅ Accept (no progress for 15s)', onClick: close => {
          st.stats.reviewsAccepted++;
          PP.freeze('Reviewing a 94-page manuscript', 15);
          PP.addBuff({ id: 'karma', name: '😇 Editor owes you: production ×1.2', prod: 1.2, timeLeft: 120 });
          ui.toast('You wrote a careful 3-page review. The editor thanks you with a "Certificate of Excellence" PDF.');
          close();
        } },
        { label: '❌ Decline', onClick: close => {
          st.stats.reviewsDeclined++;
          st.reviewer2Pending = true;
          ui.toast('You declined. The editor will remember this. <b>Your next windfall will be Reviewer 2.</b>', 'bad');
          close();
        } },
        { label: '🤖 Let an LLM write it' + (safe ? '' : ' (risky)'), onClick: close => {
          st.stats.reviewsLLM++;
          if (Math.random() < (safe ? 0.05 : 0.3)) {
            const loss = Math.min(st.citations * 0.1, prodSeconds(300));
            PP.addCitations(-loss);
            ui.toast('<b>Scandal!</b> Your review began with "Certainly! Here is a thorough review:". −' + PP.fmt(loss) + ' citations.', 'bad');
          } else {
            ui.toast('The LLM praised the paper\'s "intricate tapestry of results". Nobody noticed.');
          }
          close();
        } },
      ],
    });
  };

  // ---- Parking-sign meeting -----------------------------------------------------------
  ev.meeting = function () {
    const st = PP.state;
    const n = st.stats.meetings;
    let secs = Math.min(40, 10 + 4 * n);
    if (PP.flag('shortMeetings')) secs = Math.round(secs / 2);
    st.stats.meetings++;
    const exempt = PP.flag('noMeetingFreeze');
    if (!exempt) PP.freeze('Mandatory meeting: parking-sign colour (session ' + (n + 1) + ')', secs);
    ui.modal({
      title: '🅿️ Mandatory Faculty Meeting',
      html: '<p><b>Agenda item 1 of 1:</b> The colour of the new parking sign. Attendance is mandatory. ' +
        'This is session #' + (n + 1) + '.</p><p>' + (exempt ? 'You attend <b>in spirit</b> (Meeting Exemption). Research continues.'
          : 'No research happens for <b>' + secs + 's</b>.') + ' Cast your vote:</p>',
      buttons: PP.TEXT.meetingColours.slice(0, 4).map(c => ({
        label: c, onClick: close => {
          ui.toast('You voted "' + c + '". The committee decided to <b>table the decision</b> until next semester.');
          close();
        },
      })),
    });
  };

  // ---- Special Issue spam --------------------------------------------------------------
  ev.spam = function () {
    const n = 3 + Math.floor(Math.random() * 4);
    ui.toast('📨 Your inbox is flooded with <b>Special Issue invitations</b>. Each one is worth a few citations. Click them!');
    for (let i = 0; i < n; i++) {
      setTimeout(() => {
        const el = document.createElement('button');
        el.className = 'spam';
        el.textContent = '✉️ Dear Esteemed Prof.';
        el.style.left = PP.rand(5, 80) + 'vw';
        el.style.top = PP.rand(20, 85) + 'vh';
        el.addEventListener('click', e => {
          const c = Math.max(5, prodSeconds(15));
          PP.addCitations(c);
          PP.state.stats.spam++;
          ui.floatText('+' + PP.fmt(c), e.clientX, e.clientY, 'big');
          el.remove();
        });
        $('float-layer').appendChild(el);
        setTimeout(() => el.remove(), 9000);
      }, i * 400);
    }
  };

  // ---- Retraction ---------------------------------------------------------------------
  ev.retraction = function () {
    const st = PP.state;
    let loss = Math.min(st.citations * 0.1, prodSeconds(600));
    if (PP.flag('lawyer')) loss /= 2;
    PP.addCitations(-loss);
    st.stats.retractions++;
    ui.toast('<b>Retraction!</b> A sleuth found "Regenerate response" in your Methods section. −' + PP.fmt(loss) + ' citations.', 'bad');
  };

  // ---- Grants -----------------------------------------------------------------------------
  ev.grantLapsed = function () {
    ui.toast('<b>💸 Your grant expired!</b> Students and postdocs are on unpaid leave (50% output). Write a new proposal.', 'bad');
    ev.grantProposal();
  };

  ev.grantProposal = function () {
    if (ui.modalOpen()) return;
    const need = PP.flag('template') ? 15 : 30;
    let done = 0;
    ui.modal({
      title: '📝 Grant Proposal',
      html: '<p>Success rate: 8%. Length: 40 pages. Click the button to write it.</p>' +
        '<div class="bar big"><div id="prop-fill" style="width:0%"></div></div><p id="prop-label">0 / ' + need + ' sections</p>',
      buttons: [
        { label: '✍️ Write section', cls: 'primary', onClick: (close, btn) => {
          done++;
          const parts = ['Broader Impact', 'Data Management Plan', 'Gender Action Plan', 'Ethics Self-Assessment',
            'Gantt Chart', 'Risk Matrix', 'Letters of Support', 'Budget Justification', 'Dissemination Plan',
            'Work Package 7b', 'Innovation Potential', 'Synergies'];
          $('prop-fill').style.width = (100 * done / need) + '%';
          $('prop-label').textContent = done + ' / ' + need + ' sections — wrote "' + PP.pick(parts) + '"';
          if (done >= need) {
            PP.renewGrant();
            ui.toast('<b>Funded!</b> (After 3 resubmissions, which we skipped for your sanity.) Grant renewed for ' + PP.fmtTime(PP.grantPeriod()) + '.', 'good');
            close();
          }
        } },
        { label: 'Later', onClick: close => close() },
      ],
    });
  };

  // ---- Ending --------------------------------------------------------------------------------
  ev.ending = function () {
    ui.modal({
      title: 'The End of Science',
      cls: 'ending',
      html: '<p>Your Autonomous AI Lab has now published <b>every possible paper</b>.</p>' +
        '<p>Every hypothesis has been proposed, tested, written up, reviewed by another AI, cited by a third AI and retracted by a fourth.</p>' +
        '<p>Your human staff have been reassigned to reviewing AI papers that no one will ever read. ' +
        'The parking sign is still grey.</p><p><i>Thank you for playing. You can keep going: the numbers will keep getting bigger. ' +
        'That was always the point.</i></p>',
      buttons: [{ label: 'Keep publishing anyway', cls: 'primary' }],
    });
  };

  // ---- Career dialogs --------------------------------------------------------------------------
  ev.confirmPrestige = function () {
    const gain = PP.prestigeGain();
    ui.modal({
      title: '🏢 Move to Industry?',
      html: '<p>You will lose your research group, upgrades and citations. You keep your achievements and gain <b>' + gain +
        ' Industry Connections</b> (+' + (gain * 5) + '% production in all future careers) and <b>' + gain + ' Stock Options</b> to spend on Industry Perks.</p>' +
        '<p>Then you will return to academia as an "Adjunct Professor of Practice". Unpaid.</p>',
      buttons: [
        { label: 'Take the money', cls: 'primary', onClick: close => {
          PP.moveToIndustry();
          PP.save();
          close();
          location.reload();
        } },
        { label: 'Stay for the love of science' },
      ],
    });
  };

  ev.exportDialog = function () {
    ui.modal({
      title: 'Export Save',
      html: '<p>Copy this text and keep it somewhere safe:</p><textarea id="save-text" rows="6" readonly>' + PP.exportSave() + '</textarea>',
      buttons: [{ label: 'Done' }],
      onOpen: box => box.querySelector('textarea').select(),
    });
  };

  ev.importDialog = function () {
    ui.modal({
      title: 'Import Save',
      html: '<p>Paste an exported save:</p><textarea id="save-text" rows="6"></textarea><p id="import-err" class="err"></p>',
      buttons: [
        { label: 'Import', cls: 'primary', onClick: close => {
          try { PP.importSave($('save-text').value); close(); location.reload(); }
          catch (e) { $('import-err').textContent = 'That doesn\'t look like a save. Reviewer 2 would be proud.'; }
        } },
        { label: 'Cancel' },
      ],
    });
  };

  ev.wipeDialog = function () {
    ui.modal({
      title: 'Delete Save?',
      html: '<p>This deletes everything, including achievements and Industry Connections. There is no undo, not even a resubmission.</p>',
      buttons: [
        { label: 'Delete everything', cls: 'danger', onClick: close => { PP.wipe(); close(); location.reload(); } },
        { label: 'Cancel' },
      ],
    });
  };
})(globalThis.PP = globalThis.PP || {});
