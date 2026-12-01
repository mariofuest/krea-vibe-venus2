// Game content: staff (producers), upgrades, achievements. Pure data + small condition functions.
(function (PP) {
  // wps = words per second per unit. 250 words = 1 paper = 12.5 citations (before upgrades).
  // temp: affected by grant lapses ("unpaid leave").
  PP.STAFF = [
    { id: 'intern', name: 'Unpaid Intern', icon: '🧃', cost: 15, wps: 3, temp: false,
      desc: 'Paid in "experience" and leftover conference sandwiches.' },
    { id: 'laptop', name: 'Laptop', icon: '💻', cost: 80, wps: 13, temp: false,
      desc: 'Finally one from this decade. The fan sounds like a jet engine when you open Word.' },
    { id: 'undergrad', name: 'Undergrad Research Assistant', icon: '🎒', cost: 600, wps: 85, temp: true,
      desc: 'Enthusiastic. Formats references. Will leave for consulting.' },
    { id: 'master', name: "Master's Student", icon: '📚', cost: 4700, wps: 550, temp: true,
      desc: 'Writes a thesis you will turn into three papers with yourself as first author.' },
    { id: 'phd', name: 'PhD Student', icon: '🧑‍🎓', cost: 4e4, wps: 3600, temp: true,
      desc: 'Fully funded*. (*for 3 of the 6 years it will take)' },
    { id: 'postdoc', name: 'Postdoc', icon: '🧑‍🔬', cost: 3.5e5, wps: 23000, temp: true,
      desc: 'On their fourth consecutive one-year contract. Basically permanent, says HR.' },
    { id: 'copi', name: 'Co-PI', icon: '👔', cost: 3.4e6, wps: 150000, temp: false,
      desc: 'An Assistant Professor who adds their name and one comma per paper.' },
    { id: 'consortium', name: 'International Consortium', icon: '🌐', cost: 3.5e7, wps: 1e6, temp: false,
      desc: 'Author list: 3,000 names. Author contributions section: 14 pages.' },
    { id: 'papermill', name: '"Writing Service"', icon: '🏭', cost: 7e8, wps: 6.5e6, temp: false,
      desc: 'Definitely not a paper mill. Ships 400 manuscripts a day with identical Western blots.' },
    { id: 'llm', ai: true, name: 'LLM Subscription', icon: '💬', cost: 1.5e10, wps: 4.2e7, temp: false,
      desc: '"Certainly! Here is a possible introduction for your paper:"' },
    { id: 'swarm', ai: true, name: 'Agent Swarm', icon: '🐝', cost: 3.5e11, wps: 2.8e8, temp: false,
      desc: '10,000 agents in a trench coat. Reportedly blew up a fluid once.' },
    { id: 'ailab', ai: true, name: 'Autonomous AI Lab', icon: '🤖', cost: 1e13, wps: 1.9e9, temp: false,
      desc: 'Generates hypotheses, runs experiments, writes papers, reviews them. Does not need you.' },
  ];

  // Per-staff ×2 upgrades: [owned needed, cost multiplier of base cost].
  const TIER_STEPS = [[1, 10], [15, 80], [40, 900]];
  const TIER_NAMES = {
    intern: ['Free Pizza Friday', 'LinkedIn Recommendation', '"Return Offer" (no offer)'],
    laptop: ['Second Charger', 'Admin Rights (after 3 IT tickets)', 'Hidden Taskbar Auto-Updates'],
    undergrad: ['Course Credit', 'Letter of Recommendation', 'Co-authorship Dangled Like a Carrot'],
    master: ['Thesis Template', 'Free Desk Near the Window', '"Have You Considered a PhD?"'],
    phd: ['Desk in the Basement', 'Imposter Syndrome Seminar', 'Unlimited Coffee, Limited Sleep'],
    postdoc: ['Contract Extension (6 months)', 'Fellowship Application Coaching', '"Faculty Positions Will Open Soon"'],
    copi: ['Shared Office', 'Joint Grant Application', 'Strategic Co-Authorship Agreement'],
    consortium: ['Telecon at 6am CET', 'Mailing List with 3,000 People Replying-All', 'Authorship Policy (Alphabetical)'],
    papermill: ['Bulk Western Blots', 'Stock Image Microscopy', 'Same-Day Peer Review'],
    llm: ['"Please Be Thorough" Prompt', 'Pro Plan', 'Context Window the Size of a Library'],
    swarm: ['Agent Orchestrator', '10,000 More Agents', 'Agents Reviewing Agents'],
    ailab: ['Robot Pipettes', 'Self-Funding Grant Bot', 'Human-Optional Mode'],
  };

  PP.UPGRADES = [];
  PP.STAFF.forEach((s, ti) => {
    TIER_STEPS.forEach(([need, mult], k) => {
      PP.UPGRADES.push({
        id: s.id + '_' + k, name: TIER_NAMES[s.id][k], cost: s.cost * mult, group: 'staff',
        effect: s.name + ' output ×2', tierMult: { tier: s.id, x: 2 },
        unlock: st => st.staff[s.id] >= need,
      });
    });
  });

  const papers = n => st => st.papers >= n;
  const own = (id, n) => st => st.staff[id] >= n;
  const has = id => st => !!st.upgrades[id];

  PP.UPGRADES.push(
    // Clicking
    { id: 'keyboard', name: 'Mechanical Keyboard', cost: 100, group: 'click', clickMult: 2,
      effect: 'Clicks ×2', flavor: 'Your office mates love the sound.', unlock: st => st.clicks >= 20 },
    { id: 'desk', name: 'Standing Desk', cost: 600, group: 'click', clickMult: 2,
      effect: 'Clicks ×2', flavor: 'Used as a shelf after week two.', unlock: st => st.clicks >= 150 },
    { id: 'monitor2', name: 'Second Monitor', cost: 1e4, group: 'click', clickPct: 0.01,
      effect: 'Clicks +1% of words/sec', flavor: 'One for the paper, one for email.', unlock: own('undergrad', 1) },
    { id: 'monitor3', name: 'Third Monitor (Vertical)', cost: 3e5, group: 'click', clickPct: 0.01,
      effect: 'Clicks +1% of words/sec', flavor: 'For reading the 40-page reviewer response.', unlock: own('phd', 5) },
    { id: 'cloudtex', name: 'Cloud LaTeX Premium', cost: 3e8, group: 'click', clickPct: 0.02,
      effect: 'Clicks +2% of words/sec', flavor: 'Compile timeout extended from 10 s to 20 s.', unlock: own('copi', 5) },
    { id: 'dictation', name: 'Dictating Papers in the Shower', cost: 3e11, group: 'click', clickPct: 0.03,
      effect: 'Clicks +3% of words/sec', flavor: 'Work-life balance achieved: they are the same thing now.', unlock: own('papermill', 10) },

    // Paper value (citations per paper)
    { id: 'selfcite', name: 'Self-Citation', cost: 150, group: 'paper', paperMult: 1.5,
      effect: 'Citations per paper ×1.5', flavor: 'As we have shown before [1–23].', unlock: papers(4) },
    { id: 'honorary', name: 'Honorary Authorship', cost: 1500, group: 'paper', paperMult: 1.5,
      effect: 'Citations per paper ×1.5', flavor: 'The Dean is now on every paper. The Dean has not read any of them.', unlock: papers(24) },
    { id: 'salami', name: 'Salami Slicing', cost: 1.2e4, group: 'paper', paperMult: 2,
      effect: 'Citations per paper ×2', flavor: 'One result. Twelve papers. Least publishable units.', unlock: papers(120) },
    { id: 'goldoa', name: 'Gold Open Access (APC €11,690)', cost: 1e5, group: 'paper', paperMult: 2,
      effect: 'Citations per paper ×2. Unlocks Special Issue spam.', flavor: 'You pay them to publish the work you did for free, reviewed by people working for free.', unlock: papers(600) },
    { id: 'cartel', name: 'Citation Cartel', cost: 1.5e6, group: 'paper', paperMult: 2,
      effect: 'Citations per paper ×2', flavor: 'You cite us, we cite you. Science!', unlock: papers(3200) },
    { id: 'guested', name: 'Special Issue Guest Editor', cost: 2e7, group: 'paper', paperMult: 1.5,
      effect: 'Citations per paper ×1.5', flavor: 'Accept all your friends. Collect the badge.', unlock: papers(2e4) },
    { id: 'predatory', name: 'Predatory Journal Subscription', cost: 3e8, group: 'paper', paperMult: 2, risk: 0.15,
      effect: 'Citations per paper ×2. Raises retraction risk.', flavor: '"International Journal of Advanced Research in Everything." Accepted in 48 hours.', unlock: papers(1.2e5) },
    { id: 'tortured', name: 'Tortured-Phrase Thesaurus', cost: 4e9, group: 'paper', paperMult: 1.5, risk: 0.1,
      effect: 'Citations per paper ×1.5. Raises retraction risk.', flavor: '"Counterfeit consciousness" (n.): artificial intelligence. "Bosom peril": breast cancer.', unlock: own('papermill', 1) },
    { id: 'hallucinated', name: 'Hallucinated References', cost: 6e10, group: 'paper', paperMult: 2, risk: 0.2,
      effect: 'Citations per paper ×2. Raises retraction risk.', flavor: 'Smith et al. (2031), Nature 999:1. Very convincing.', unlock: own('llm', 1) },
    { id: 'impact', name: 'Impact Factor Inflation', cost: 1e12, group: 'paper', paperMult: 1.5,
      effect: 'Citations per paper ×1.5', flavor: 'Editor: "Please consider citing recent work in our journal." All 40 of them.', unlock: own('swarm', 1) },
    { id: 'aireview', name: 'Peer Review by the Authors\' Own AI', cost: 3e13, group: 'paper', paperMult: 2, risk: 0.1,
      effect: 'Citations per paper ×2. Raises retraction risk.', flavor: 'Reviewer 1: "You\'re absolutely right!" Reviewer 2: also an AI, also impressed.', unlock: own('ailab', 1) },

    // Grants, events, golden pop-ups
    { id: 'template', name: 'Proposal Template (Ctrl+C, Ctrl+V)', cost: 1500, group: 'misc', flag: 'template',
      effect: 'Grant proposals need half the clicks', flavor: 'Same proposal since 2009. Only the year changes.', unlock: st => st.grant.unlocked },
    { id: 'impactgen', name: 'Broader Impact Generator', cost: 1.5e4, group: 'misc', flag: 'longGrant',
      effect: 'Grants last twice as long', flavor: '"This research will benefit society, the economy and possibly whales."', unlock: st => st.grant.renewals >= 1 },
    { id: 'consultant', name: 'Grant Writing Consultant', cost: 3e5, group: 'misc', flag: 'autoGrant',
      effect: 'Grants renew automatically', flavor: 'Costs more than the grant. Worth it.', unlock: st => st.grant.renewals >= 3 },
    { id: 'autoreply', name: 'Out-of-Office Autoreply', cost: 1.5e4, group: 'misc', flag: 'fewerReviews',
      effect: 'Review requests are much rarer', flavor: '"I am on sabbatical until the heat death of the universe."', unlock: st => st.stats.reviewsAccepted + st.stats.reviewsDeclined + st.stats.reviewsLLM >= 2 },
    { id: 'backseat', name: 'Strategic Seat at the Back', cost: 4e4, group: 'misc', flag: 'shortMeetings',
      effect: 'Meetings take half as long', flavor: 'Near the door. Camera off. "Sorry, you\'re breaking up."', unlock: st => st.stats.meetings >= 2 },
    { id: 'prompt', name: 'Prompt: "Be Thorough and Kind"', cost: 2e5, group: 'misc', flag: 'safeLLM',
      effect: 'LLM-written reviews rarely cause scandals', flavor: 'Remove "As an AI language model" before submitting.', unlock: st => st.stats.reviewsLLM >= 1 },
    { id: 'lawyer', name: 'Retraction Lawyer', cost: 1e9, group: 'misc', flag: 'lawyer',
      effect: 'Retractions cost half as much', flavor: '"My client denies the existence of Western blots."', unlock: st => st.stats.retractions >= 1 },
    { id: 'socials', name: 'Social Media Presence', cost: 3000, group: 'misc', flag: 'moreGolden',
      effect: 'Windfalls appear more often', flavor: 'A 🧵 thread about your paper (1/47).', unlock: st => st.stats.golden >= 1 },
    { id: 'scicomm', name: 'Science Communicator', cost: 8e4, group: 'misc', flag: 'longBuffs',
      effect: 'Windfall effects last 50% longer', flavor: 'You explained your work on a podcast. Your mother still doesn\'t get it.', unlock: st => st.stats.golden >= 5 },
  );

  // Achievements. Each one gives +1% production.
  const h = n => st => PP.hIndex(st) >= n;
  PP.ACHIEVEMENTS = [
    { id: 'first', name: 'Hello, World of Science', desc: 'Publish your first paper.', test: papers(1) },
    { id: 'p100', name: 'Prolific', desc: 'Publish 100 papers.', test: papers(100) },
    { id: 'p1e4', name: 'Is This Even Possible?', desc: 'Publish 10,000 papers.', test: papers(1e4) },
    { id: 'p1e6', name: 'Publish AND Perish', desc: 'Publish 1 million papers.', test: papers(1e6) },
    { id: 'p1e9', name: 'One Paper per Human (Roughly)', desc: 'Publish 1 billion papers.', test: papers(1e9) },
    { id: 'h10', name: 'h-index 10', desc: 'You may now apply for tenure-track rejections.', test: h(10) },
    { id: 'h100', name: 'h-index 100', desc: 'Invited keynote speaker. Travel not reimbursed.', test: h(100) },
    { id: 'h1e4', name: 'h-index 10,000', desc: 'Your h-index is larger than your field.', test: h(1e4) },
    { id: 'click1000', name: 'Carpal Tunnel', desc: 'Click 1,000 times.', test: st => st.clicks >= 1000 },
    { id: 'phd10', name: 'Academic Pyramid Scheme', desc: 'Have 10 PhD students.', test: own('phd', 10) },
    { id: 'postdoc25', name: 'Postdoc Farm', desc: 'Have 25 postdocs on rolling one-year contracts.', test: own('postdoc', 25) },
    { id: 'intern50', name: 'Labour Law Is a Suggestion', desc: 'Have 50 unpaid interns.', test: own('intern', 50) },
    { id: 'quasi', name: 'Quasi-Solved', desc: 'Get an LLM. It proves the quasi-Riemann hypothesis. Close enough.', test: own('llm', 1) },
    { id: 'riemann', name: 'Proved 67.2% of the Riemann Hypothesis', desc: 'Own 10 LLM subscriptions. Mathematicians demand the remaining 32.8%.', test: own('llm', 10) },
    { id: 'navier', name: '10,000 Agents Blew Up a Fluid', desc: 'Own 10 Agent Swarms. Navier–Stokes: finite-time blow-up (reportedly).', test: own('swarm', 10) },
    { id: 'ailab', name: 'Human in the Loop (Optional)', desc: 'Buy an Autonomous AI Lab.', test: own('ailab', 1) },
    { id: 'rev5', name: 'Good Citizen', desc: 'Accept 5 review requests. Nobody will ever thank you.', test: st => st.stats.reviewsAccepted >= 5 },
    { id: 'decline5', name: 'Too Busy, Sorry', desc: 'Decline 5 review requests.', test: st => st.stats.reviewsDeclined >= 5 },
    { id: 'llmrev5', name: '"Delve"', desc: 'Let an LLM write 5 of your reviews.', test: st => st.stats.reviewsLLM >= 5 },
    { id: 'meet5', name: 'Parking Sign Veteran', desc: 'Sit through 5 parking-sign colour meetings.', test: st => st.stats.meetings >= 5 },
    { id: 'meet20', name: 'Still Undecided', desc: 'Sit through 20 meetings. The sign is still grey.', test: st => st.stats.meetings >= 20 },
    { id: 'r2', name: 'Reviewer 2 Survivor', desc: 'Get hit by Reviewer 2.', test: st => st.stats.reviewer2 >= 1 },
    { id: 'retract', name: 'Featured on Retraction Watch', desc: 'Get a paper retracted.', test: st => st.stats.retractions >= 1 },
    { id: 'golden10', name: 'Lucky Break', desc: 'Click 10 windfalls.', test: st => st.stats.golden >= 10 },
    { id: 'grant5', name: 'Grant Machine', desc: 'Renew 5 grants (8% success rate, allegedly).', test: st => st.grant.renewals >= 5 },
    { id: 'spam', name: 'Dear Esteemed Professor', desc: 'Answer 25 Special Issue invitations.', test: st => st.stats.spam >= 25 },
    { id: 'industry', name: 'Sold Out', desc: 'Move to industry.', test: st => st.careers >= 2 },
    { id: 'end', name: 'The End of Science', desc: 'The AI published every possible paper.', test: st => st.endingSeen },
  ];

  // Industry Perks: bought with Stock Options (gained when you Move to Industry). Kept forever.
  PP.PERKS = [
    { id: 'remote', name: 'Remote Work Policy', cost: 1,
      effect: 'Offline progress: your group keeps writing at 50% speed while the game is closed (up to 1 hour).',
      flavor: 'Nobody checks whether the camera is actually on.' },
    { id: 'chair', name: 'Ergonomic Chair from Big Tech', cost: 1,
      effect: 'Clicks ×2.', flavor: 'You smuggled it out in a taxi. Worth more than your old department\'s furniture budget.' },
    { id: 'vested', name: 'Vested Stock Options', cost: 2,
      effect: 'Start every career with 5,000 citations.', flavor: 'Your RSUs finally vested. You spent them on reputation.' },
    { id: 'linkedin', name: 'LinkedIn Influencer', cost: 3,
      effect: 'Windfalls appear 25% more often.', flavor: '"I was rejected by 40 journals. Here\'s what it taught me about B2B sales. 🙏"' },
    { id: 'alumni', name: 'Former Colleagues Follow You', cost: 5,
      effect: 'Start every career with 10 interns, 1 postdoc and a grant.', flavor: 'They heard you have free snacks now.' },
    { id: 'retainer', name: 'Grant Consultant on Retainer', cost: 8, flags: ['autoGrant'],
      effect: 'Grants renew automatically from the start.', flavor: 'Paid in equity. The equity is worthless. Nobody has noticed.' },
    { id: 'nda', name: 'Non-Disclosure Agreement', cost: 10, flags: ['lawyer', 'safeLLM'],
      effect: 'Retractions cost half as much; LLM-written reviews rarely cause scandals.', flavor: 'Legal says we can\'t tell you what this does.' },
    { id: 'brand', name: 'Personal Brand', cost: 12,
      effect: 'Each achievement gives +3% production instead of +1%.', flavor: 'Your keynote has a soundtrack now.' },
    { id: 'async', name: 'Async-First Culture', cost: 15, requires: 'remote',
      effect: 'Offline progress at 100% speed.', flavor: 'Meetings replaced by 40-minute screen recordings nobody watches.' },
    { id: 'exempt', name: 'Meeting Exemption', cost: 20, flags: ['noMeetingFreeze'],
      effect: 'Parking-sign meetings no longer freeze production. You attend "in spirit."', flavor: 'Your calendar says "FOCUS TIME" all week.' },
    { id: 'earlyapi', name: 'Early API Access', cost: 30,
      effect: 'LLM Subscriptions, Agent Swarms and AI Labs cost 25% less.', flavor: 'You know someone who knows someone at a frontier lab.' },
    { id: 'compound', name: 'Compound Interest', cost: 40,
      effect: '+1% production for every unspent Stock Option.', flavor: 'The only thing in academia that compounds is debt. Until now.' },
    { id: 'wiki', name: 'Wikipedia Page About Yourself', cost: 60, requires: 'brand',
      effect: 'Each achievement gives another +2% production.', flavor: 'Written by you. Flagged for "promotional tone." Still up.' },
  ];

  PP.GOLDEN = [
    { id: 'deadline', name: 'Deadline Extension!', weight: 45, icon: '⏳' },
    { id: 'viral', name: 'Viral Preprint!', weight: 30, icon: '📈' },
    { id: 'caffeine', name: 'Caffeine IV Drip!', weight: 8, icon: '☕' },
    { id: 'nature', name: 'Nature Accepts!', weight: 7, icon: '🏆' },
    { id: 'reviewer2', name: 'Reviewer 2', weight: 3, icon: '🖍️', cursed: true },
  ];
})(globalThis.PP = globalThis.PP || {});
