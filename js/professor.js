// The "Faculty ID" bar: a comic professor whose brain expands as your career grows
// (in the spirit of the expanding-brain meme, but drawn from scratch as SVG).
// After you Move to Industry, the professor becomes an Industry Guru.
(function (PP) {
  const prof = PP.prof = {};
  const $ = id => document.getElementById(id);

  // Stage thresholds on citations earned this career. Stage 5 also needs an Autonomous AI Lab.
  const THRESHOLDS = [0, 1e3, 1e6, 1e9, 1e12];

  const ACADEMIC = [
    { title: 'Confused Lecturer', caption: 'Wrote one sentence. Needs a sabbatical.' },
    { title: 'Assistant Professor', caption: 'Small brain: do the research. Bigger brain: hire someone to do the research.' },
    { title: 'Associate Professor', caption: 'Realised Reviewer 2 is just future you, but angrier.' },
    { title: 'Full Professor', caption: 'Big brain time: cite yourself, then cite the paper that cites you.' },
    { title: 'Distinguished Chair', caption: 'Last ran an experiment in 2009. Has very strong opinions about experiments.' },
    { title: 'Galaxy-Brain Emeritus', caption: 'The AI writes the papers. You give the keynote about the AI writing the papers.' },
  ];
  const GURU = [
    { title: 'LinkedIn Thought Leader', caption: 'Posted "Why I left academia". 40,000 likes. First real salary.' },
    { title: 'Keynote Speaker', caption: 'Turned your rejected grant into a talk with dramatic pauses. Standing ovation.' },
    { title: 'Startup Advisor', caption: 'Advises 14 startups. Has read none of their pitch decks.' },
    { title: 'Visionary Founder', caption: 'Raised $40M for an app that schedules parking-sign meetings.' },
    { title: 'Tech Prophet', caption: 'Predicts the future of science on podcasts. Wrong every time, booked every week.' },
    { title: 'Galaxy-Brain Industry Guru', caption: 'Sells a $4,000 masterclass on how the AI wrote your papers. Stonks. 📈' },
  ];

  prof.stage = function () {
    const st = PP.state;
    let s = 0;
    for (let i = 0; i < THRESHOLDS.length; i++) if (st.runCitations >= THRESHOLDS[i]) s = i;
    if (s === 4 && st.staff.ailab >= 1) s = 5;
    return s;
  };
  prof.isGuru = () => PP.state.careers > 1;

  // ---- The drawing --------------------------------------------------------------
  prof.svg = function (S, guru, size) {
    const skin = '#f1c9a0', line = '#3a2a1a';
    const hair = guru ? '#3b3b3b' : (S >= 3 ? '#d4d4d4' : '#5b3a1e');
    const p = [];
    p.push('<defs>' +
      '<radialGradient id="pp-glow"><stop offset="0" stop-color="#fff3a0" stop-opacity=".95"/><stop offset="1" stop-color="#fff3a0" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="pp-galaxy" cx=".4" cy=".4"><stop offset="0" stop-color="#c7b6ff"/><stop offset=".5" stop-color="#6a4cff"/><stop offset="1" stop-color="#1b1464"/></radialGradient>' +
      '</defs>');

    const bw = [18, 24, 30, 36, 44, 54][S], bh = bw * 0.62, bcy = 40 - bh * 0.3;

    // Glow and rays behind the brain
    if (S >= 3) p.push('<circle cx="60" cy="' + bcy + '" r="' + (26 + S * 5) + '" fill="url(#pp-glow)"/>');
    if (S === 5) {
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6, r1 = 30, r2 = 50;
        p.push('<line x1="' + (60 + r1 * Math.cos(a)).toFixed(1) + '" y1="' + (bcy + r1 * Math.sin(a)).toFixed(1) +
          '" x2="' + (60 + r2 * Math.cos(a)).toFixed(1) + '" y2="' + (bcy + r2 * Math.sin(a)).toFixed(1) +
          '" stroke="#ffcf3a" stroke-width="2" opacity=".6"/>');
      }
    }

    // Body and outfit
    const outfit = guru ? '#1d1d1f' : ['#7a8ca3', '#a9746e', '#6d7f5a', '#8b6b4a', '#2f2f4f', '#3c2a6b'][S];
    p.push('<path d="M20 122 Q22 92 46 87 L74 87 Q98 92 100 122 Z" fill="' + outfit + '" stroke="' + line + '" stroke-width="1.5"/>');
    if (guru) {
      p.push('<rect x="49" y="80" width="22" height="12" rx="4" fill="#1d1d1f"/>');            // turtleneck collar
    } else {
      p.push('<path d="M50 87 L60 102 L70 87 Z" fill="#fff"/>');                                   // shirt
      if (S === 0) p.push('<path d="M54 92 L53 104 M66 92 L67 104" stroke="#e8e8e8" stroke-width="1.5"/>'); // hoodie strings
      if (S === 3) p.push('<ellipse cx="30" cy="112" rx="5" ry="7" fill="#6b4f33"/><ellipse cx="90" cy="112" rx="5" ry="7" fill="#6b4f33"/>'); // elbow patches
      if (S >= 3) p.push('<path d="M54 88 L60 92 L54 96 Z M66 88 L60 92 L66 96 Z" fill="#b3261e"/>');  // bow tie
      if (S === 4) p.push('<path d="M57 100 L60 108 L63 100" fill="#b3261e"/><circle cx="60" cy="110" r="5" fill="#e6b422" stroke="#a07a10"/>'); // medal
      if (S === 5) p.push('<text x="38" y="112" font-size="8" fill="#ffd54a">✦</text><text x="76" y="116" font-size="7" fill="#ffd54a">✦</text>');
    }

    // Neck, ears, head
    p.push('<rect x="54" y="78" width="12" height="10" fill="' + skin + '"/>');
    p.push('<circle cx="38" cy="64" r="4.5" fill="' + skin + '" stroke="' + line + '" stroke-width="1.5"/>');
    p.push('<circle cx="82" cy="64" r="4.5" fill="' + skin + '" stroke="' + line + '" stroke-width="1.5"/>');
    p.push('<ellipse cx="60" cy="62" rx="22" ry="24" fill="' + skin + '" stroke="' + line + '" stroke-width="1.5"/>');

    // Hair: neat when young, wild and grey later, slick for the guru
    if (guru) {
      p.push('<path d="M39 56 Q40 44 48 42 M81 56 Q80 44 72 42" stroke="' + hair + '" stroke-width="4" fill="none" stroke-linecap="round"/>');
    } else {
      const tuft = S >= 3 ? 7 : 5;
      [[37, 50], [34, 58], [83, 50], [86, 58]].forEach(([x, y]) => p.push('<circle cx="' + x + '" cy="' + y + '" r="' + tuft + '" fill="' + hair + '"/>'));
      if (S >= 4) p.push('<path d="M41 64 Q42 97 60 100 Q78 97 79 64 Q75 81 60 83 Q45 81 41 64 Z" fill="' + hair + '"/>');   // beard
    }

    // The brain (the expanding part)
    p.push('<ellipse cx="60" cy="' + bcy.toFixed(1) + '" rx="' + (bw / 2) + '" ry="' + (bh / 2).toFixed(1) + '" fill="' +
      (S === 5 ? 'url(#pp-galaxy)' : '#f4a3b8') + '" stroke="' + (S === 5 ? '#2a1d6e' : '#b0506d') + '" stroke-width="1.5"/>');
    const sq = S === 5 ? '#e3dcff' : '#b0506d';
    const x0 = 60 - bw * 0.36, step = bw * 0.18;
    p.push('<path d="M' + x0.toFixed(1) + ' ' + (bcy + 1).toFixed(1) + ' q' + (step / 2).toFixed(1) + ' ' + (-bh * 0.35).toFixed(1) + ' ' + step.toFixed(1) + ' 0' +
      ' t' + step.toFixed(1) + ' 0 t' + step.toFixed(1) + ' 0 t' + step.toFixed(1) + ' 0" stroke="' + sq + '" fill="none" stroke-width="1.2"/>');
    p.push('<path d="M60 ' + (bcy - bh / 2 + 1).toFixed(1) + ' q3 ' + (bh * 0.25).toFixed(1) + ' 0 ' + (bh * 0.5).toFixed(1) + '" stroke="' + sq + '" fill="none" stroke-width="1.2"/>');
    if (S === 5) [[-12, -4], [10, -6], [4, 5], [-6, 6], [16, 3]].forEach(([dx, dy]) =>
      p.push('<circle cx="' + (60 + dx) + '" cy="' + (bcy + dy).toFixed(1) + '" r="1.2" fill="#fff"/>'));

    // Eyes
    if (guru) {
      p.push('<rect x="42" y="56" width="15" height="10" rx="4" fill="#111"/><rect x="63" y="56" width="15" height="10" rx="4" fill="#111"/>' +
        '<path d="M57 60 L63 60" stroke="#111" stroke-width="2"/><path d="M45 59 L49 58" stroke="#fff" stroke-width="1.2" opacity=".7"/>');
    } else if (S === 0) {
      p.push('<path d="M46 54 L56 57 M64 56 L73 53" stroke="' + line + '" stroke-width="1.5"/>');
      p.push('<circle cx="51" cy="62" r="4" fill="#fff" stroke="' + line + '"/><circle cx="52.5" cy="63.5" r="1.8" fill="#222"/>');
      p.push('<circle cx="69" cy="61" r="2.6" fill="#fff" stroke="' + line + '"/><circle cx="68" cy="60" r="1.1" fill="#222"/>');
    } else if (S === 1) {
      p.push('<circle cx="51" cy="62" r="2.3" fill="#222"/><circle cx="69" cy="62" r="2.3" fill="#222"/>');
    } else if (S <= 4) {
      const rim = S === 4 ? '#b8860b' : '#222';
      p.push('<circle cx="51" cy="62" r="6" fill="rgba(255,255,255,.35)" stroke="' + rim + '" stroke-width="2"/><circle cx="69" cy="62" r="6" fill="rgba(255,255,255,.35)" stroke="' + rim + '" stroke-width="2"/>' +
        '<path d="M57 62 L63 62" stroke="' + rim + '" stroke-width="2"/><circle cx="51" cy="62" r="2" fill="#222"/><circle cx="69" cy="62" r="2" fill="#222"/>');
    } else {
      p.push('<circle cx="51" cy="62" r="3.4" fill="#fffbd0" stroke="#ffcf3a" stroke-width="1.5"/><circle cx="69" cy="62" r="3.4" fill="#fffbd0" stroke="#ffcf3a" stroke-width="1.5"/>');
    }

    // Mouth
    const mouths = ['M52 76 q2 -2 4 0 t4 0 t4 0 t4 0', 'M54 76 L66 76', 'M52 74 Q60 80 68 74', 'M52 75 Q62 79 69 71',
      'M50 73 Q60 83 70 73', 'M53 75 Q60 79 67 75'];
    if (guru) p.push('<path d="M49 72 Q60 87 71 72 Z" fill="#fff" stroke="' + line + '" stroke-width="1.5"/>');
    else p.push('<path d="' + mouths[S] + '" stroke="' + line + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>');

    // Props
    if (guru) {
      p.push('<path d="M83 66 Q82 79 70 79" stroke="#333" stroke-width="2" fill="none"/><circle cx="69" cy="79" r="2.4" fill="#333"/>'); // headset mic
      p.push('<path d="M86 114 L94 104 L100 108 L112 92" stroke="#2e9e4f" stroke-width="3.5" fill="none" stroke-linejoin="round"/>' +
        '<path d="M106 91 L113 90 L112 97" stroke="#2e9e4f" stroke-width="3.5" fill="none"/>');                                     // stonks arrow
      p.push('<text x="8" y="40" font-size="16" font-weight="bold" fill="#2e9e4f">$</text>');
    } else if (S === 0) {
      p.push('<text x="90" y="32" font-size="18" font-weight="bold" fill="#b3261e">?</text><text x="18" y="38" font-size="14" font-weight="bold" fill="#b3261e">?</text>');
      p.push('<path d="M84 49 q3.5 6 0 8 q-3.5 -2 0 -8" fill="#7cc4f5"/>');
    } else if (S === 1) {
      p.push('<rect x="90" y="98" width="14" height="14" rx="2" fill="#fff" stroke="#333"/><path d="M104 101 q5 0 5 4 q0 4 -5 4" stroke="#333" fill="none"/>' +
        '<path d="M94 95 q-2 -3 0 -6 M99 95 q-2 -3 0 -6" stroke="#999" fill="none"/>');
    } else if (S === 2) {
      p.push('<rect x="6" y="96" width="16" height="20" fill="#fff" stroke="#999"/><rect x="10" y="92" width="16" height="20" fill="#fff" stroke="#999"/>' +
        '<path d="M13 97 L23 97 M13 101 L23 101 M13 105 L20 105" stroke="#bbb"/>');
    } else if (S === 3) {
      p.push('<text x="10" y="44" font-size="16" fill="#555">∑</text><text x="100" y="48" font-size="16" fill="#555">∫</text>');
    } else if (S === 5) {
      [[12, 20], [104, 24], [16, 80], [106, 76]].forEach(([x, y]) => p.push('<text x="' + x + '" y="' + y + '" font-size="10" fill="#ffcf3a">✦</text>'));
    }

    return '<svg viewBox="0 0 120 122" width="' + size + '" height="' + size + '" xmlns="http://www.w3.org/2000/svg">' + p.join('') + '</svg>';
  };

  // ---- The bar --------------------------------------------------------------------
  let shownKey = '';
  prof.update = function () {
    const st = PP.state, S = prof.stage(), guru = prof.isGuru();
    const ranks = guru ? GURU : ACADEMIC;
    const key = S + '|' + guru;

    if (key !== shownKey) {
      $('prof-portrait').innerHTML = prof.svg(S, guru, 104);
      $('prof-title').textContent = ranks[S].title;
      $('prof-caption').textContent = '“' + ranks[S].caption + '”';
      // The ladder of small portraits. Hover a rung for its title, requirement and caption.
      // In the first career the natural path continues: Galaxy Brain → Move to Industry → Industry Guru.
      const esc = PP.ui.esc;
      const tip = (title, req, status, caption) => '<span class="tip"><b>' + esc(title) + '</b><span class="tip-req">' + req +
        '</span><span class="tip-status">' + status + '</span><i>“' + esc(caption) + '”</i></span>';
      const reqFor = i => i === 0 ? 'Where everyone starts' : i < 5 ? 'At ' + PP.fmt(THRESHOLDS[i]) + ' citations this career'
        : 'Own an Autonomous AI Lab';
      let ladder = '';
      for (let i = 0; i < 6; i++) {
        const status = i < S ? '✔ Done' : i === S ? '★ You are here' : '🔒 Not yet';
        ladder += '<span class="rung ' + (i < S ? 'done' : i === S ? 'now' : 'todo') + '">' + prof.svg(i, guru, 36) +
          tip(ranks[i].title, reqFor(i), status, ranks[i].caption) + '</span>';
      }
      if (!guru) {
        ladder += '<span class="rung sellout' + (S === 5 ? ' ready' : '') + '" data-goto="career"><span class="sellout-icon">💼</span>' +
          tip('Move to Industry', 'The natural next step after Galaxy Brain', S === 5 ? '➜ Ready! Click to open the Career tab' : '🔒 Become a Galaxy-Brain Emeritus first',
            'Triple the salary, half the rigour. Every great professor eventually sells out.') + '</span>';
        ladder += '<span class="rung guru-goal' + (S === 5 ? ' ready' : '') + '" data-goto="career">' + prof.svg(5, true, 36) +
          tip('Industry Guru', 'After you Move to Industry', '🔒 Your final form', GURU[0].caption) + '</span>';
      }
      $('prof-ladder').innerHTML = ladder;

      // Promotion toast + bounce (not on the first render after loading)
      if ((shownKey || st.profRank) && st.profRank !== key) {
        PP.ui.toast((guru ? '💼 ' : '🎓 ') + '<b>Promoted: ' + ranks[S].title + '!</b><br><small>' + PP.ui.esc(ranks[S].caption) + '</small>', 'ach');
        const el = $('prof-portrait');
        el.classList.remove('promoted'); void el.offsetWidth; el.classList.add('promoted');
      }
      st.profRank = key;
      shownKey = key;
    }

    // Progress to the next rank (log scale, so it moves steadily)
    let pct, label;
    if (S < 4) {
      const lo = Math.max(1, THRESHOLDS[S]), hi = THRESHOLDS[S + 1];
      pct = (Math.log10(Math.max(1, st.runCitations)) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo));
      label = 'Next: ' + ranks[S + 1].title + ' at ' + PP.fmt(hi) + ' citations';
    } else if (S === 4) {
      pct = 0.9;
      label = 'Next: ' + ranks[5].title + ' — buy an Autonomous AI Lab';
    } else if (!guru) {
      pct = 1;
      label = 'Galaxy brain achieved. The only logical next step: sell out. ➜';
    } else {
      pct = 1;
      label = 'Peak guru. Nothing left to disrupt.';
    }
    $('prof-fill').style.width = (100 * Math.max(0, Math.min(1, pct))).toFixed(1) + '%';
    if ($('prof-next-label').textContent !== label) $('prof-next-label').textContent = label;
    $('prof-sellout').classList.toggle('hidden', !(S === 5 && !guru));
  };

  // Clicking the sell-out step (or the button) opens the Career tab, where the Move to Industry button is.
  prof.init = function () {
    const go = () => {
      PP.ui.showTab('career');
      const m = $('middle');
      if (m.scrollIntoView) m.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    $('prof-ladder').addEventListener('click', e => { if (e.target.closest('[data-goto="career"]')) go(); });
    $('prof-sellout').addEventListener('click', go);
  };
})(globalThis.PP = globalThis.PP || {});
