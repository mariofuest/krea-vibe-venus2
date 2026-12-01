// All the jokes: paper titles, abstracts, news headlines, event texts.
(function (PP) {
  PP.TEXT = {};

  const T = PP.TEXT;

  // ---- Paper titles: hand-written jokes, plus a small generator for variety ----
  T.titles = [
    'Towards Towards: A Framework for Frameworks',
    'We Have No Results, But We Do Have a Very Nice Figure',
    'A Novel Method That Is the Old Method With a New Name',
    'Reviewer 2 Was Right: A Retrospective (Written Under Duress)',
    'On the Statistical Significance of p = 0.049',
    'Coffee Is All You Need',
    'A Survey of Surveys of Surveys',
    'It Works on My Laptop: A Case Study (n = 1)',
    'Rethinking Everything (Extended Abstract, 94 Pages)',
    'Results Will Appear in Future Work, Which Will Not Exist',
    'The Gantt Chart Was a Lie: Lessons From a Three-Year Project',
    'Does Anyone Read the Supplementary Material? (Email Us If You Found This)',
    'Deep Learning for Choosing the Colour of Parking Signs',
    'Least Publishable Unit, Part 7 of 12',
    'Conference Location Predicts Acceptance of the Organisers\' Students',
    'We Tried It Again and It Didn\'t Work: A Replication Nobody Will Cite',
    'Overleaf Compile Timeouts at 3 a.m.: An Empirical Study',
    'Proof by Intimidation: A Formal Treatment',
    'Novelty Is Overrated: A Novel Perspective',
    'Our Method Beats the Baseline (We Only Tuned Ours)',
    'The Optimal Number of Authors: Evidence From a 3,000-Author Study',
    'As Shown in Our Previous 23 Papers',
    'Fixed-Term Contracts and Long-Term Thinking: An Impossibility Result',
    'A Grant-Agnostic Approach to Research (We Have No Grant)',
    'Why Postdocs Cry in the Cold Room: A Qualitative Study',
    'The Unreasonable Effectiveness of Ctrl+C, Ctrl+V in Grant Writing',
    'Lower Standards, Higher Output: A Longitudinal Study',
    'Toward a Theory of Everything (Small Sample, Preliminary)',
    'A Paper That Exists Mainly to Be Cited by Our Next Paper',
    'Peer Review as a Random Number Generator: A Calibration Study',
    'Ethics Approval Pending: Results From Our Pilot Study',
    'On the Half-Life of "Under Review"',
    'Sample Size Is a Social Construct',
    'Error Bars Were Removed for Clarity',
    'Interdisciplinary Synergies Between Two Departments That Don\'t Speak',
    'Ordering Authors via Nash Bargaining and Tears',
    'A Comprehensive Literature Review of the First Page of Search Results',
    'Mitochondria Are Still the Powerhouse of the Cell: A Reconfirmation',
    'Big Data, Small Sample, Medium Confidence',
    'We Asked Three Undergraduates and Here Is What They Said',
    'Scaling Laws for Meeting Durations',
    'More Experiments, Says Reviewer 2: A Coping Framework',
    'Is This Even a Paper? A Taxonomy of Desk Rejections',
    'The Dean Is on This Paper: Honorary Authorship in Practice',
    'Thirteen Months of Revisions for One Comma',
    'Our Funding Ends Before Our Sentence Does, So',
    'Correlation Implies Causation If You Believe Hard Enough',
    'Statistically Significant Results From an Insignificant Sample',
    'A Gentle Introduction to Things Everyone Already Knows',
    'Rejected From Nature, Accepted by Its Cousin: A Journey',
    'How I Learned to Stop Worrying and Love the Impact Factor',
    'Why Is the Printer Always Broken? Evidence From 40 Years of Complaints',
    'Twelve Years, One Thesis, Zero Readers: A Memoir',
    'Fast, Cheap and Peer-Reviewed: Pick Two',
    'Exploiting Unpaid Interns for Fun and Citations',
  ];

  // Unlocked once you own an LLM Subscription.
  T.aiTitles = [
    'Certainly! Here Is a Possible Title for Your Paper',
    'As an AI Language Model, We Propose a Novel Framework',
    'Proving 67.2% of the Riemann Hypothesis and Calling It a Day',
    'The Quasi-Riemann Hypothesis, Quasi-Proved',
    '10,000 Agents Walk Into a Fluid: Navier–Stokes Blow-Up for Beginners',
    'Regenerate Response: Toward Reproducible Science',
    'You\'re Absolutely Right! An AI Replies to Reviewer 2',
    'This Paper Was Reviewed by the Model That Wrote It',
    'Hallucinated References Considered Harmful [Smith et al., 2031]',
    'Counterfeit Consciousness for Bosom Peril Detection',
    'On the Ethics of Using AI to Write This Sentence About Ethics',
    'Human-in-the-Loop (Loop Optional)',
    'An Autonomous Lab Discovers Lunch',
    'Large Language Models Are Few-Shot Professors',
    'Delving Into the Intricate Tapestry of the Research Landscape',
    'Who Reads These Anyway? Evidence From 4 Million AI-Written Papers',
  ];

  const allYouNeed = ['Coffee', 'Tenure', 'A Second Monitor', 'One More Experiment', 'Sleep', 'Funding',
    'A Deadline Extension', 'Reviewer 2\'s Blessing', 'A Permanent Contract', 'Self-Citation'];
  const topics = ['Parking Sign Colours', 'Grant Rejections', 'Reviewer 2', 'Postdoc Contracts', 'the Coffee Machine',
    'Overleaf Errors', 'the h-Index', 'Mandatory Meetings', 'Travel Reimbursement Forms', 'Author Order Disputes'];
  const templates = [
    () => PP.pick(allYouNeed) + ' Is All You Need',
    () => PP.pick(topics) + ' Considered Harmful',
    () => 'Deep Learning for ' + PP.pick(topics) + ': A Shallow Analysis',
    () => 'A Blockchain Approach to ' + PP.pick(topics),
    () => 'Revisiting ' + PP.pick(topics) + ', Revisited',
    () => PP.pick(topics) + ' in the Wild: Preliminary Results',
  ];

  // Shuffle-bag so titles don't repeat until the pool is used up.
  let bag = [];
  T.title = function () {
    if (Math.random() < 0.2) return PP.pick(templates)();
    if (!bag.length) {
      bag = T.titles.concat(PP.state.staff.llm > 0 ? T.aiTitles.concat(T.aiTitles) : []);
      for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    }
    return bag.pop();
  };
  T.resetTitles = () => { bag = []; };

  // ---- Abstracts: short and readable, they "type" as the paper is written ----
  T.abstracts = [
    'We propose a novel method. It is the old method. Results are significant at a level we chose after seeing them.',
    'In this paper we do what we promised in the grant, except for all of it. Further research is needed (please fund us).',
    'We study a problem nobody had and solve it under assumptions nobody makes. Experiments on a dataset nobody can access confirm our claims.',
    'Building on our previous work [1–23], we extend our previous work. Our results strongly suggest more of our work.',
    'We observe a trend. We fit a line. The line goes up. We conclude that the line goes up.',
    'Our method outperforms every baseline we chose to compare against. Code is available upon reasonable request, which will be considered unreasonable.',
    'This work was carried out between 11 p.m. and 3 a.m. over six years. The authors declare no conflicts of interest, only conflicts with each other.',
    'We replicate a famous result. It does not replicate. We have decided to call this "context-dependent".',
    'Reviewer 2 asked us to cite their work, so we did [24–37]. Our results are otherwise unchanged.',
    'Due to space constraints, the method, results and conclusions have been moved to the 400-page supplementary material.',
    'We show that p < 0.05. Further details are not important.',
    'Limitations: everything. Strengths: the figure on page 3 is very pretty.',
    'Our sample consists of the three people who answered our email. Generalisation to humanity is left for future work.',
    'We thank the anonymous reviewers for their comments, which we ignored where possible.',
  ];
  T.aiAbstracts = [
    'Certainly! Here is a possible abstract: This paper delves into the intricate tapestry of the research landscape, underscoring its pivotal importance.',
    'This paper was written, reviewed and cited by an AI. No humans were consulted, harmed or informed.',
    'We let 10,000 agents work on the problem overnight. In the morning there were 40,000 papers and one very warm server room.',
  ];
  T.abstract = () => PP.pick(PP.state.staff.llm > 0 && Math.random() < 0.4 ? T.aiAbstracts : T.abstracts);

  T.venues = ['Journal of Incremental Results', 'Proceedings of the Conference Nobody Attended',
    'Nature (Rejected) → Scientific Reports', 'arXiv (unreviewed, but viral)', 'Int. J. of Advanced Everything',
    'Annals of Least Publishable Units', 'Workshop on Workshops', 'MDPI Special Issue #48,212',
    'Journal of Results We Could Reproduce Once', 'Transactions on Things We Already Knew'];

  T.reviewTitles = ['"Leveraging Blockchain for Sourdough Starter Optimization"',
    '"A Quantum Approach to Something (Extended Version, 94 pages)"',
    '"As an AI Language Model, We Propose a Novel Framework"',
    '"Deep Learning Predicts Which Papers Use Deep Learning"',
    '"Revisiting Revisiting Revisiting Attention"',
    '"Correlation Between Ice Cream Sales and Citation Counts: A Causal Analysis"'];

  T.meetingColours = ['Grey', 'Slightly darker grey', 'University blue', 'Teal (controversial)', 'Beige', 'Let\'s form a subcommittee'];

  // News headlines. Each: [condition, text]. Shown in the ticker.
  T.news = [
    [() => true, 'Local researcher spends 40 hours on grant with 8% success rate; "cautiously optimistic."'],
    [() => true, 'Study finds most papers are read only by their reviewers, and one of the reviewers was an LLM.'],
    [() => true, 'Publisher posts record profits; thanks unpaid reviewers with a "Certificate of Excellence" PDF.'],
    [() => true, 'University ranks itself #1 in new ranking it invented.'],
    [() => true, 'Reviewer 2 asks authors to cite Reviewer 2.'],
    [() => true, 'Department replaces coffee machine with a wellness webinar.'],
    [() => true, 'Conference moves to country that denies visas to 40% of accepted authors.'],
    [() => true, 'h-index declared legal tender in three faculties.'],
    [() => true, 'Survey: 12% of peer reviews AI-generated. The remaining 88% "vibe-checked."'],
    [st => st.stats.meetings > 0, 'Parking-sign committee meets again. Teal remains "on the table."'],
    [st => st.staff.phd > 0, 'PhD student discovers sunlight; supervisor asks for results by Monday.'],
    [st => st.staff.postdoc > 0, 'Postdoc signs sixth consecutive one-year contract. "Basically permanent," says HR.'],
    [st => st.upgrades.goldoa, 'Open-access fee now exceeds the annual salary of the PhD student who wrote the paper.'],
    [st => st.staff.papermill > 0, '"Counterfeit consciousness" found in 400 papers; authors deny owning a thesaurus.'],
    [st => st.staff.papermill > 0, 'Paper retracted after abstract begins "Certainly! Here is a possible abstract."'],
    [st => st.staff.llm > 0, 'AI raises fraction of Riemann zeta zeros proven on the critical line to 67.2%. Mathematicians demand the other 32.8%.'],
    [st => st.staff.llm > 0, 'AI proves the quasi-Riemann hypothesis. "Quasi" doing a lot of work, say experts.'],
    [st => st.staff.llm > 0, 'AI reviews AI paper, requests major revisions. AI author replies: "You\'re absolutely right!"'],
    [st => st.staff.swarm > 0, '10,000 AI agents reportedly blow up a fluid. Plumbers unimpressed.'],
    [st => st.staff.swarm > 0, 'Navier–Stokes blow-up claimed; Clay Institute "checking the Lean file" and its inbox.'],
    [st => st.staff.ailab > 0, 'Autonomous lab publishes 4 million papers before lunch. Lunch was also published.'],
    [st => st.staff.ailab > 0, 'Human researchers reassigned to "vibes and accountability."'],
    [st => st.careers > 1, 'Former professor joins Big Tech, rediscovers concept of "salary."'],
  ];

  T.staffDesc = function (s, n) {
    if (s.id === 'phd' && n >= 10) return 'Fully funded*. (*for 3 of the 6 years) You have ' + n + ' of them. They have a group chat about you.';
    if (s.id === 'intern' && n >= 25) return 'Paid in "experience." The labour inspectorate has sent a strongly worded email.';
    if (s.id === 'postdoc' && n >= 10) return 'They have stopped asking about permanent positions. That is not a good sign.';
    return s.desc;
  };
})(globalThis.PP = globalThis.PP || {});
