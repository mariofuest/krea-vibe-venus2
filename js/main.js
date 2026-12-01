// Wires everything together: hooks, game loop, autosave.
(function (PP) {
  const ui = PP.ui;

  PP.hooks.notify = html => ui.toast(html);
  PP.hooks.published = n => ui.onPublished(n);
  PP.hooks.event = type => PP.events.handle(type);
  PP.hooks.grantLapsed = () => PP.events.grantLapsed();
  PP.hooks.achievement = a => ui.toast('🏅 <b>Achievement: ' + ui.esc(a.name) + '</b><br><small>' + ui.esc(a.desc) + '</small>', 'ach');

  ui.init();
  if (PP.prof && PP.prof.init) PP.prof.init();

  // Load before the first tick. Offline progress only with the Remote Work Policy perk.
  const quietPublish = PP.hooks.published;
  PP.hooks.published = () => {};
  const away = PP.load();
  PP.hooks.published = quietPublish;
  PP.checkAchievements();

  if (away && away.noPerk) {
    ui.modal({
      title: 'While you were away…',
      html: '<p>You were gone for <b>' + PP.fmtTime(away.seconds) + '</b>. Your group did <b>nothing</b>: nobody works when the PI is away.</p>' +
        '<p><i>Tip: the <b>Remote Work Policy</b> perk (Perks tab, after you Move to Industry) keeps them writing while you\'re gone.</i></p>',
      buttons: [{ label: 'Back to work', cls: 'primary' }],
    });
  } else if (away) {
    ui.modal({
      title: 'While you were away…',
      html: '<p>You were gone for <b>' + PP.fmtTime(away.seconds) + '</b>. Your group kept writing' +
        (PP.perk('async') ? ' (async-first, allegedly).' : ' at half speed (nobody works hard when the PI is away).') + '</p><p><b>+' + PP.fmt(away.citations) + ' citations</b></p>',
      buttons: [{ label: 'Back to work', cls: 'primary' }],
    });
  } else if (PP.state.lifetimePapers === 0) {
    ui.modal({
      title: 'Welcome to Academia',
      html: '<p>You are a fresh Lecturer (fixed-term, 0.5 FTE, 1.5 FTE workload).</p>' +
        '<p>Click the manuscript to write words. Every 250 words become a <b>paper</b>, papers earn <b>citations</b>, ' +
        'and citations buy you interns, students, postdocs and, eventually, AI.</p><p>Publish or perish. Good luck.</p>',
      buttons: [{ label: 'Start writing', cls: 'primary' }],
    });
  }

  // Simulation runs on real elapsed time, so throttled background tabs catch up.
  let last = performance.now();
  function step() {
    const now = performance.now();
    const dt = Math.min(3600, (now - last) / 1000);
    last = now;
    if (dt > 0) PP.tick(dt);
  }
  setInterval(step, 100);


  function frame() {
    ui.render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  setInterval(PP.save, 10000);
  window.addEventListener('beforeunload', PP.save);
  document.addEventListener('visibilitychange', () => { if (document.hidden) PP.save(); });

  // For debugging in the browser console: PP.cheat(1e6)
  PP.cheat = c => { PP.addCitations(c); return PP.state.citations; };
})(globalThis.PP = globalThis.PP || {});
