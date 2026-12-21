/* Cypress & Playwright: Modern Web Test Automation Essentials. Live webinar, Monday 21 December 2026, 4 hours.
   Structure follows the webinar TOC (7 modules), with Cypress before Playwright (Nag, 21 Dec).
   One app throughout: Wallet Lab (sign-in, dashboard, send money, small JSON API). Labs: /wallet-lab (README.md).
   Playwright labs 01–07 passed on 20 Dec 2026 (Google Chrome channel). Cypress labs were not run: rehearse them first. */
(function () {
  'use strict';
  Deck.config({
    course: 'Test Automation', session: 'Cypress & Playwright', title: 'Cypress & Playwright: Modern Web Test Automation Essentials',
    sessions: [{ id: 'pwcy', label: 'Cypress & Playwright', href: 'index.html' }], sessionId: 'pwcy', theme: 'indigo',
  });

  const N = (o) => Dg.node(o);
  const A = (x1, y1, x2, y2, o) => Dg.arrow(x1, y1, x2, y2, o);
  const TX = (x, y, s, o = {}) => Dg.text(x, y, s, Object.assign({ size: 22 }, o));
  const chain = (items, o = {}) => {
    const w = o.w || 220, gap = o.gap || 50, y = o.y || 40, h = o.h || 110, from = o.from || 0;
    return items.map((it, i) => {
      const x = (o.x || 0) + i * (w + gap);
      return N(Object.assign({ x, y, w, h, step: o.reveal === false ? undefined : from + i }, it)) +
        (i < items.length - 1 ? A(x + w, y + h / 2, x + w + gap, y + h / 2, { kind: it.arrow, label: it.link, step: o.reveal === false ? undefined : from + i + 1 }) : '');
    }).join('');
  };
  const H = (t) => ({ t, cls: 'hl' });
  /* Sequence diagram: lanes across the top, one message per row, one row per click. */
  const SEQ = (lanes, msgs, o = {}) => {
    const W = 1400, n = lanes.length, lw = o.lw || 290, gap = (W - lw * n) / (n - 1), H0 = o.h || 470;
    const cx = (i) => i * (lw + gap) + lw / 2;
    let out = lanes.map((l, i) => N({ x: i * (lw + gap), y: 0, w: lw, h: 84, label: l.label, sub: l.sub, kind: l.kind }) +
      `<line x1="${cx(i)}" y1="84" x2="${cx(i)}" y2="${H0}" stroke="#CBD5E1" stroke-width="2" stroke-dasharray="6 6"/>`).join('');
    msgs.forEach((m, k) => {
      const y = (o.y0 || 140) + k * (o.dy || 50), st = m.step != null ? m.step : k + 1;
      if (m.from === m.to) {
        out += `<g data-step="${st}"><rect x="${cx(m.from) - lw / 2}" y="${y - 24}" width="${lw}" height="36" rx="8" fill="#EEF2FF" stroke="#818CF8"/>` +
          `<text class="lbl" x="${cx(m.from)}" y="${y}" text-anchor="middle" style="font-size:20px">${k + 1}. ${m.text}</text></g>`;
      } else {
        const d = m.to > m.from ? 1 : -1;
        out += A(cx(m.from), y, cx(m.to) - d * 6, y, { label: `${k + 1}. ${m.text}`, kind: m.kind, step: st, ldy: -8 });
      }
    });
    return out;
  };
  /* 'What the code does': one numbered point per line, one per click. */
  const DOES = (items, from = 1) => `<div class="callout rule"><div class="label">What the code does</div>` +
    items.map((t, i) => `<p data-step="${from + i}" style="font-size:22px;line-height:1.4;margin:0 0 12px"><b>${i + 1}.</b> ${t}</p>`).join('') + `</div>`;

  /* ============================================================ OPENING */
  Deck.chapter({ title: 'Opening', num: 0 });

  Deck.slide(T.title({
    kicker: 'Live webinar · Monday 21 December 2026',
    title: 'Cypress &amp; Playwright<br>Modern Web Test Automation Essentials',
    sub: 'Write basic tests.<br>Investigate failures.<br>Choose the right tool.',
    facts: [['4 h', 'live demos'], ['1', 'app: Wallet Lab'], ['7 + 7', 'matched labs']],
    notes: { time: '1 min',
      say: 'Welcome. Over four hours we write the same tests twice, first in Playwright, then in Cypress, against one small payments app. By the end you can follow and adapt basic tests in both, and you know which questions decide between them.',
      explain: 'Audience: QA engineers, automation testers, SDETs and developers with basic JavaScript. Everything runs on Node.js. Projects are prepared in advance, so demo time goes to behaviour, not typing.',
      misconception: 'Do not promise a winner. The answer depends on the app and the team.',
      next: 'How the time is spent.' },
  }));

  Deck.slide(T.agenda({
    title: 'Today’s route',
    items: [
      { h: 'Modern web automation overview · 60 min', now: true },
      { h: 'Cypress: core concepts and UI demo · 45 min' },
      { h: 'Cypress: API, network, debugging · 20 min' },
      { h: 'Break · 10 min' },
      { h: 'Playwright: core concepts and UI demo · 45 min' },
      { h: 'Playwright: API, network, debugging · 20 min' },
      { h: 'Compare, best practices, CI · 20 min' },
      { h: 'Recap and Q&amp;A · 20 min' },
    ],
    notes: { time: '1 min',
      say: 'The overview is longer on purpose: understanding the web UI and the two architectures makes every lab faster. Each tool then gets the same 65 minutes and the same seven labs, so the comparison is fair. Lab numbers mean the same scenario in both tools.',
      explain: 'Advanced framework design, authentication strategies and building CI pipelines are follow-up topics. Today is introductory and demo-led.',
      next: 'The app we test.' },
  }));

  Deck.slide(T.groups({
    title: 'What you will leave with',
    groups: [
      { h: 'Understand', icon: 'search', items: ['What a web UI is made of', 'Why UI tests break', 'How each tool works inside'] },
      { h: 'Write', icon: 'code', items: ['Sign-in and payment journeys', 'Form validation checks', 'API checks and mocks'] },
      { h: 'Investigate and choose', icon: 'check', items: ['Read a trace and a command log', 'Find the real cause of a failure', 'Pick the right tool for a team'] },
    ],
    caption: 'For QA engineers and SDETs who know some JavaScript.<br>Every demo uses one small app, so the tools stay in focus.',
    notes: { time: '1 min',
      say: 'Three outcomes. Understand what you are testing and how the tools work. Write real tests for sign-in, payments, validation and APIs. Investigate failures with evidence and choose a tool with reasons.',
      explain: 'You do not need to be a JavaScript expert: async/await, arrow functions and objects are enough. All labs are in the wallet-lab folder and run offline.',
      next: 'The app we test all day.' },
  }));

  Deck.slide(T.diagram({
    title: 'Wallet Lab: one app for every demo',
    svg: Dg.svg(1400, 470,
      chain([
        { label: 'Sign in', sub: 'browser + server checks', icon: 'lock' },
        { label: 'Dashboard', sub: 'balance · history', icon: 'layout', kind: 'data' },
        { label: 'Send money', sub: 'payee · amount · note', icon: 'tap' },
        { label: 'Processing', sub: 'about 2 s, real network', icon: 'clock', kind: 'ctl' },
      ], { w: 290, gap: 80, y: 20, h: 130, from: 1 }) +
      A(1255, 150, 1255, 230, { step: 5 }) +
      N({ x: 1110, y: 230, w: 290, h: 110, label: 'Success', sub: 'reference PAY-1234', icon: 'check', kind: 'ok', step: 5 }) +
      TX(0, 260, 'API', { size: 24, weight: 700, step: 6 }) +
      TX(0, 295, 'POST /api/login', { size: 22, step: 6 }) + TX(0, 325, 'GET /api/account', { size: 22, step: 6 }) + TX(0, 355, 'GET /api/payees', { size: 22, step: 6 }) +
      TX(330, 295, 'GET /api/transactions', { size: 22, step: 6 }) + TX(330, 325, 'POST /api/payments', { size: 22, step: 6 }) +
      TX(0, 420, 'Sandbox: no real money, nothing stored.', { size: 24, weight: 600, step: 7 }) +
      TX(0, 455, 'Reload resets the dashboard.', { size: 24, weight: 600, step: 7 }),
      { title: 'Wallet Lab journey: sign in, dashboard, send money, processing, success, backed by a small JSON API' }),
    notes: { time: '3 min',
      say: 'Wallet Lab is built for this webinar. Sign in as Asha, see a balance of ₹25,000 and three transactions, send money to a payee. The payment takes about two seconds on purpose.',
      explain: 'Rules: amount required, above zero, at most two decimals, at most ₹10,000 per payment. Success shows a random reference such as PAY-4821, drops the balance and adds a row. A trainer switch, /?trainer=balance-bug, deducts payments twice for the failure demo. The server keeps no state, so every test starts from the same data.',
      demo: 'Terminal A: npm start in wallet-lab. Open http://127.0.0.1:3000, sign in with asha@walletlab.test / Wallet@2026, send ₹1,500 to Ravi Kumar.',
      misconception: 'This is not a real payment system: nothing is charged or stored.',
      next: 'Module 1: why UI automation is hard.' },
  }));

  Deck.slide(T.code({
    title: 'Demo checkpoint · Start Wallet Lab',
    subtitle: 'Run once before the first demo; leave this terminal open',
    blocks: [
      { title: 'Terminal', lang: 'text', lines: [
        '# 1. go to the lab folder',
        'cd ~/playwright-cypress-webinar/wallet-lab',
        '',
        '# 2. install once',
        H('npm install'),
        H('npx playwright install chromium'),
        H('npx cypress verify'),
        '',
        '# 3. start the app',
        H('npm start'),
        '',
        '# 4. open in a browser',
        'http://127.0.0.1:3000',
        '# sign in: asha@walletlab.test / Wallet@2026'] },
    ],
    side: DOES([
      'npm install fetches both tools.',
      'Playwright downloads its Chromium.',
      'cypress verify checks the Cypress app.',
      'npm start serves Wallet Lab on port 3000.',
      'Sign in and look around before any test.']),
    sideW: 460,
    notes: { time: '3 min', demo: 'Run the commands live. Show the sign-in page, sign in, send ₹1,500 to Ravi, wait for the success message, then reload to show the balance resets.', say: 'Every demo today starts from here: one folder, one app on port 3000.', explain: 'Node.js 20 or newer is required. Playwright can start the app itself through webServer; Cypress needs it running, so keep this terminal open.', next: 'What a UI is made of.' },
  }));

  /* ============================================================ 1 · OVERVIEW */
  Deck.chapter({ title: 'Modern web automation overview', num: 1 });
  Deck.slide(T.opener({ question: 'Before we automate a UI, what is a UI made of?',
    notes: { time: '30 s', say: 'We start from the ground: what a UI is, what a web UI is, and what the browser does with it. Every testing problem today traces back to one of these layers.', next: 'Three layers of any UI.' } }));
  Deck.slide(T.diagram({
    title: 'What makes a UI: data + style + behaviour',
    svg: Dg.svg(1400, 470,
      N({ x: 0, y: 20, w: 420, h: 150, label: 'Data', sub: 'what it shows', icon: 'db', kind: 'data', step: 1 }) +
      TX(455, 110, '+', { size: 44, weight: 700, anchor: 'middle', step: 2 }) +
      N({ x: 490, y: 20, w: 420, h: 150, label: 'Style', sub: 'how it looks', icon: 'layout', step: 2 }) +
      TX(945, 110, '+', { size: 44, weight: 700, anchor: 'middle', step: 3 }) +
      N({ x: 980, y: 20, w: 420, h: 150, label: 'Behaviour', sub: 'what it does', icon: 'flow', kind: 'ok', step: 3 }) +
      TX(0, 230, 'Balance ₹25,000.00', { size: 24, step: 1 }) + TX(0, 266, 'Payees, three transactions', { size: 24, step: 1 }) +
      TX(490, 230, 'Layout, colours, fonts', { size: 24, step: 2 }) + TX(490, 266, 'Errors in red, a greyed button', { size: 24, step: 2 }) +
      TX(980, 230, 'Validate, send, update', { size: 24, step: 3 }) + TX(980, 266, 'Disable while processing', { size: 24, step: 3 }) +
      TX(700, 380, 'A user sees all three at once.', { anchor: 'middle', size: 28, weight: 700, step: 4 }) +
      TX(700, 425, 'A test checks each one on purpose.', { anchor: 'middle', size: 28, weight: 700, step: 4 }),
      { title: 'A UI is data plus style plus behaviour, each with a Wallet Lab example' }),
    notes: { time: '3 min',
      say: 'Forget the technology for a moment. Every UI, web, mobile or desktop, is three things. Data: what it shows, like Asha’s balance and her transactions. Style: how it looks, like the layout and the red error text. Behaviour: what it does when you act, like validating the amount and sending the payment.',
      explain: 'The three change for different reasons. Data changes every time the account changes. Style changes when designers redesign. Behaviour changes when the business rules change. A good test says which of the three it protects.',
      ask: 'On the Wallet Lab dashboard, name one thing of each kind.', expect: 'Data: balance. Style: the green button. Behaviour: the button disables while processing.',
      misconception: '“If it looks right, it works.” Looks are style; working is behaviour plus correct data.',
      next: 'What a test checks in each layer.' },
  }));

  Deck.slide(T.code({
    title: 'Data: what the UI shows',
    subtitle: 'Wallet Lab: the balance travels from the server into the page',
    blocks: [
      { title: 'GET /api/account (JSON)', lang: 'js', lines: [
        '{', H('  "name": "Asha",'), H('  "balance": 25000'), '}'] },
      { title: 'In the live DOM', lang: 'text', step: 1, lines: [
        '<div data-testid="balance"', H('     data-amount="25000">'), H('  ₹25,000.00'), '</div>'] },
    ],
    notes: { time: '2 min',
      say: 'Data is the content: numbers, names, lists. Here the server sends 25000 as JSON, and the page shows it formatted as ₹25,000.00. After a click, data-amount also holds the plain number.',
      explain: 'Tests check data with exact expected values that come from the business rules: 25,000 − 1,500 = 23,500, written by hand. data-amount lets the test compare a plain number instead of parsing currency text.',
      misconception: '“Read the balance from the page and subtract in the test.” Then a bug in the page’s maths is copied into the test.',
      next: 'Style.' },
  }));

  Deck.slide(T.versus({
    title: 'Style: how the UI looks',
    left: { title: 'Style that changes meaning', sub: 'functional tests check it', icon: 'eye', kind: 'data', items: ['An error message appears', 'Send money greys out while processing', '“No transactions yet.” is shown'] },
    right: { title: 'Style that is only looks', sub: 'visual tests or review', icon: 'layout', items: ['Colours and fonts', 'Spacing and alignment', 'Rounded corners, shadows'] },
    statement: 'Assert visible, hidden, enabled, disabled.<br>Not pixels.', statementIcon: 'check',
    notes: { time: '2 min',
      say: 'Some style carries meaning: a message becomes visible, a button becomes disabled. Functional tests check those states. Other style is pure looks.',
      explain: 'For looks, use visual comparison: Playwright has expect(page).toHaveScreenshot(); Cypress uses plugins or services. Asserting a CSS colour value in a functional test is brittle and rarely the real requirement.',
      misconception: '“The button is grey, so it is disabled.” Grey is CSS; disabled is a state. Assert the state.',
      next: 'Behaviour.' },
  }));

  Deck.slide(T.diagram({
    title: 'Behaviour: what the UI does',
    svg: Dg.svg(1400, 400,
      chain([
        { label: 'Action', sub: 'click Send money', icon: 'tap' },
        { label: 'Rule', sub: 'amount ≤ ₹10,000', icon: 'decision', kind: 'ctl' },
        { label: 'Effect', sub: 'disable, call server', icon: 'flow' },
        { label: 'Outcome', sub: 'message · balance · row', icon: 'check', kind: 'ok' },
      ], { w: 290, gap: 80, y: 40, h: 140, from: 1 }) +
      TX(0, 300, 'A behaviour test performs the action and proves the outcome.', { size: 28, weight: 700, step: 5 }),
      { title: 'Behaviour: an action passes a rule, causes effects and produces an outcome' }),
    notes: { time: '2 min',
      say: 'Behaviour is cause and effect. A user acts, a rule decides, the app does something, and an outcome becomes visible. One box per click.',
      explain: 'Most of today’s labs are behaviour tests: they act like a user and assert the outcome, not the action. The rule box is where boundary tests live: ₹10,000 passes, ₹10,000.01 does not.',
      misconception: '“The click worked” is not an outcome.',
      next: 'How a web page builds these three layers.' },
  }));
  Deck.slide(T.diagram({
    title: 'What makes a Web UI: HTML + CSS + JS, on browser APIs',
    svg: Dg.svg(1400, 480,
      N({ x: 0, y: 20, w: 440, h: 140, label: 'HTML', sub: 'structure · meaning · the data shown', icon: 'code', step: 1 }) +
      N({ x: 480, y: 20, w: 440, h: 140, label: 'CSS', sub: 'style: layout, colour, state', icon: 'layout', step: 2 }) +
      N({ x: 960, y: 20, w: 440, h: 140, label: 'JavaScript', sub: 'behaviour: events, rules, updates', icon: 'flow', kind: 'ok', step: 3 }) +
      [220, 700, 1180].map((x) => A(x, 160, x, 270, { head: false, kind: 'tel', step: 4 })).join('') +
      N({ x: 0, y: 270, w: 1400, h: 120, label: 'The browser: exposes APIs', sub: 'DOM · events · fetch · timers and promises · storage · location', icon: 'globe', kind: 'data', step: 4 }) +
      TX(700, 432, 'Data arrives as JSON through fetch.', { anchor: 'middle', size: 24, weight: 600, step: 5 }) +
      TX(700, 466, 'JavaScript writes it into the DOM.', { anchor: 'middle', size: 24, weight: 600, step: 5 }),
      { title: 'HTML, CSS and JavaScript run inside a browser that exposes APIs; data arrives as JSON' }),
    notes: { time: '3 min',
      say: 'Now map the three layers onto the web. HTML gives structure and meaning: a label, an input, a button, a table. CSS gives style. JavaScript gives behaviour. All three run inside the browser, which exposes APIs. One box per click.',
      explain: 'fetch, setTimeout, sessionStorage, document.querySelector and location are not part of the JavaScript language: they are browser APIs that JavaScript calls. Node.js has a different set. In Wallet Lab the data is not in the HTML file: JavaScript fetches /api/account and /api/transactions as JSON and builds the rows.',
      misconception: '“The HTML file is the page.” It is the starting point; JavaScript keeps changing the page after it loads.',
      next: 'One feature, layer by layer.' },
  }));

  Deck.slide(T.code({
    title: 'HTML: structure and meaning',
    subtitle: 'Simplified from wallet-lab/app/index.html',
    blocks: [{ title: 'The Send money form', lang: 'text', lines: [
      H('<label for="amount">Amount (₹)</label>'),
      '<input id="amount" data-testid="amount">', '',
      H('<button type="submit">Send money</button>'), '',
      H('<div role="status"'),
      '     data-testid="payment-status"></div>', '',
      '<table> <caption>Recent transactions</caption>'] }],
    side: T.callout('rule', 'Why tests care', 'Labels, button names and roles are how users find things, and how getByLabel and getByRole find them.') + T.callout('ok', 'Test IDs', 'data-testid is an extra, stable hook for tests.', 1),
    sideW: 460,
    notes: { time: '2 min',
      say: 'HTML is the structure and its meaning: this is a label, this is a button called Send money, this area announces status. Browsers and screen readers understand that meaning.',
      explain: 'Good HTML makes good tests: getByLabel(\'Amount (₹)\') works because the label is tied to the input with for/id. getByRole(\'button\', { name: \'Send money\' }) works because it is a real button. Divs styled as buttons have no role, and are harder for users and tests alike.',
      misconception: '“Test IDs are always best.” Prefer what users perceive; add test IDs where text repeats or changes.',
      next: 'CSS.' },
  }));

  Deck.slide(T.code({
    title: 'CSS: style and visual state',
    subtitle: 'Simplified from wallet-lab/app/index.html',
    blocks: [{ title: 'Styles that change meaning', lang: 'text', lines: [
      '.status.error   { color: var(--red) }',
      '.status.success { color: var(--brand) }', '',
      H('.primary:disabled { opacity: .6 }'), '',
      H('.status:empty { display: none }')] }],
    side: T.callout('rule', 'Why tests care', 'Tests see the effect: visible or hidden, enabled or disabled.<br>Not the colour.') + T.callout('warn', 'Visible?', 'Hidden by CSS means not visible to the user, and not clickable for the tools.', 1),
    sideW: 460,
    notes: { time: '2 min',
      say: 'CSS decides how things look, and some of it decides whether they are visible at all. An empty status box is hidden; a disabled button looks faded.',
      explain: 'Both tools compute visibility from the rendered page, so toBeVisible / should(\'be.visible\') reflect CSS. Actionability checks refuse to click an element that is hidden or covered, and wait for it instead.',
      misconception: '“The element exists, so the user can see it.” Existing in the DOM and being visible are different checks.',
      next: 'JavaScript.' },
  }));

  Deck.slide(T.code({
    title: 'JavaScript: behaviour that changes the page',
    subtitle: 'Simplified from wallet-lab/app/index.html',
    blocks: [{ title: 'On submit', lang: 'js', lines: [
      "form.addEventListener('submit', async e => {",
      '  e.preventDefault();',
      '  if (!valid()) return;        // rules',
      H('  button.disabled = true;     // state'),
      H("  await fetch('/api/payments', …);"),
      '  balance -= amount;           // data',
      H('  render();                   // new DOM'),
      '});'] }],
    side: T.callout('rule', 'Why tests care', 'Every highlighted line is a moment a test must wait for or check.') + T.callout('ok', 'In a test', 'Type, click, then assert the message, balance and row.', 1),
    sideW: 440,
    notes: { time: '2 min',
      say: 'JavaScript is the behaviour. On submit it validates, disables the button, calls the server, updates the data and re-renders.',
      explain: 'The await fetch is where the two-second wait comes from. render() replaces the table rows, which is why element references go stale. A UI test never calls valid() directly; it types into the field and checks the message, like a user. Calling valid() directly is a unit test.',
      next: 'The browser APIs JavaScript relies on.' },
  }));
  Deck.slide(T.code({
    title: 'Browser API · DOM',
    blocks: [{ title: 'Wallet Lab: render the history', lang: 'js', lines: [H("tbody.innerHTML = '';   // old rows gone"), 'transactions.forEach(t => {', "  const tr = document.createElement('tr');", '  // …fill the cells', H('  tbody.append(tr);       // new rows'), '});'] }],
    side: T.callout('rule', 'Why tests care', 'Rows are rebuilt after every payment.<br>An element found before is now detached.') + T.callout('ok', 'In a test', 'Locators and cy.get() look again each time, so they find the new rows.', 1),
    sideW: 460,
    notes: { time: '2 min', say: 'The DOM is the live tree of the page. Wallet Lab throws away every row and builds new ones after each payment.', explain: 'A raw reference kept from before the change points at a node that is no longer in the page. Playwright locators re-resolve on every use; in Cypress, start a fresh cy.get() after an action that re-renders. Lab 03 checks that the row count goes from 3 to 4.', misconception: '“Same text, same element.” It is a new element with the same text.', next: 'Events.' },
  }));

  Deck.slide(T.code({
    title: 'Browser API · Events',
    blocks: [{ title: 'Wallet Lab: listen for the user', lang: 'js', lines: [H("form.addEventListener('submit', onSend);"), "amount.addEventListener('input', clearError);", "signOut.addEventListener('click', onSignOut);"] }],
    side: T.callout('rule', 'Why tests care', 'Nothing happens until an event fires.<br>Tests must cause the same events a user does.') + T.callout('ok', 'In a test', 'fill() and type() fire input events.<br>click() fires mouse events, then submit.', 1),
    sideW: 460,
    notes: { time: '2 min', say: 'JavaScript reacts to events: submit, input, click. The page is idle until one fires.', explain: 'Setting an input value directly from a script does not fire input events, so the app may never notice. That is why tests use fill / type and click, which go through the same events as a user. Playwright sends trusted events through the browser; Cypress dispatches them with JavaScript.', misconception: '“Set the value, then submit.” The app may ignore a value it never saw typed.', next: 'fetch.' },
  }));

  Deck.slide(T.code({
    title: 'Browser API · fetch',
    blocks: [{ title: 'Wallet Lab: call the server', lang: 'js', lines: [H("const r = await fetch('/api/payments', {"), "  method: 'POST',", "  headers: { 'Content-Type': 'application/json' },", '  body: JSON.stringify({ payeeId, amount })', '});'] }],
    side: T.callout('rule', 'Why tests care', 'The network is a seam between the page and the server: you can watch it or replace it.') + T.callout('ok', 'In a test', "Watch: cy.wait('@alias'), waitForResponse<br>Replace: cy.intercept, page.route", 1),
    sideW: 460,
    notes: { time: '2 min', say: 'fetch sends HTTP requests from the page. Wallet Lab uses it to sign in, load data and send payments.', explain: 'Every fetch is a point where a test can observe (did the page send the right body?) or mock (what if the server returns 503?). Labs 06 and 07 use exactly this seam.', misconception: '“UI tests cannot touch the backend.” They can watch and stub every request the page makes.', next: 'Promises and timers.' },
  }));

  Deck.slide(T.code({
    title: 'Browser API · Promises and timers',
    blocks: [{ title: 'Wallet Lab: the result arrives later', lang: 'js', lines: ["status.textContent = 'Processing payment…';", H("const r = await fetch('/api/payments', …);"), '// …resumes about 2 s later', H("status.textContent = '₹1,500.00 sent to …';")] }],
    side: T.callout('rule', 'Why tests care', 'The answer comes when the server decides.<br>A fixed sleep guesses, and guesses wrong.') + T.callout('ok', 'In a test', 'Assert the final text.<br>The assertion retries until it appears or times out.', 1),
    sideW: 460,
    notes: { time: '2 min', say: 'await pauses this function, not the page. The page keeps running; the rest of the handler resumes when the response arrives.', explain: 'Timers (setTimeout) and promises are how pages do work later. A test that checks right after the click sees Processing payment…; a retrying assertion waits for the outcome without a fixed sleep. Lab 05.', misconception: '“Sleep 2 seconds, the server is always 2 seconds.” Not on a slow CI machine.', next: 'Storage.' },
  }));

  Deck.slide(T.code({
    title: 'Demo · Watch the event loop in Loupe',
    subtitle: 'latentflip.com/loupe: paste this code, press Save + Run',
    blocks: [
      { title: 'Paste into Loupe', lang: 'js', lines: [
        'console.log(\'1. Click Send money\');',
        '',
        'setTimeout(function paymentReply() {',
        '    console.log(\'3. Payment reply arrives\');',
        '}, 2000);',
        '',
        'console.log(\'2. Page shows Processing...\');',
        '',
        '$.on(\'button\', \'click\', function onClick() {',
        '    console.log(\'User clicked the button\');',
        '});'] },
    ],
    side: DOES([
      'The call stack runs one thing at a time: logs 1 and 2.',
      'setTimeout hands the timer to the browser (Web APIs).',
      'After 2 s the callback waits in the queue.',
      'The event loop moves it to the stack when the stack is empty.',
      'Click the button: the handler is queued the same way.']) +
      T.callout('ok', 'Open it', '<a href="https://latentflip.com/loupe/?code=Y29uc29sZS5sb2coJzEuIENsaWNrIFNlbmQgbW9uZXknKTsKCnNldFRpbWVvdXQoZnVuY3Rpb24gcGF5bWVudFJlcGx5KCkgewogICAgY29uc29sZS5sb2coJzMuIFBheW1lbnQgcmVwbHkgYXJyaXZlcycpOwp9LCAyMDAwKTsKCmNvbnNvbGUubG9nKCcyLiBQYWdlIHNob3dzIFByb2Nlc3NpbmcuLi4nKTsKCiQub24oJ2J1dHRvbicsICdjbGljaycsIGZ1bmN0aW9uIG9uQ2xpY2soKSB7CiAgICBjb25zb2xlLmxvZygnVXNlciBjbGlja2VkIHRoZSBidXR0b24nKTsKfSk7!!!PGJ1dHRvbj5DbGljayBtZSE8L2J1dHRvbj4=" target="_blank" rel="noopener">Loupe with this code</a>', 6),
    sideW: 460,
    notes: { time: '4 min',
      demo: 'Open the link (or latentflip.com/loupe and paste the code). Press Save + Run. Slow the speed slider down. Point at the call stack, then the Web APIs box holding the timer, then the callback queue, then the event loop arrow. While it runs, click “Click me!” in the page area and show the click handler entering the queue.',
      say: 'This is how the browser runs JavaScript. One call stack, so one thing at a time. Slow work such as timers, network and clicks is handed to the browser, and its callbacks come back through a queue when the stack is free.',
      explain: 'Line 2 is logged before line 3 even though line 3 is written first: the timer callback must wait in the queue. Wallet Lab’s payment works the same way: the click handler starts fetch, the page shows Processing, and the reply comes back later as a callback. That is why a test must wait for the outcome instead of checking right after the click.',
      ask: 'Before running: which line prints first, 2 or 3?',
      expect: 'Line 2. The timer callback runs only after the current code finishes and 2 s have passed.',
      misconception: '“setTimeout(fn, 0) runs immediately.” It still waits for the stack to be empty.',
      next: 'Storage.' },
  }));

  Deck.slide(T.code({
    title: 'Demo checkpoint · Event loop in Loupe',
    subtitle: 'No install: it runs in any browser',
    blocks: [
      { title: 'Terminal', lang: 'text', lines: [
        '# 1. open the visualiser',
        'https://latentflip.com/loupe',
        '',
        '# 2. paste the code from the previous slide',
        '#    into the editor on the left',
        '',
        '# 3. run it',
        H('Save + Run'),
        '',
        '# 4. slow it down',
        H('drag the speed slider to the left'),
        '',
        '# 5. while it runs',
        H('click “Click me!” in the page area')] },
    ],
    side: DOES([
      'Open Loupe in a new tab.',
      'Paste the snippet, replacing the sample code.',
      'Save + Run starts the animation.',
      'A slow speed makes each step visible.',
      'A click adds a handler to the queue live.']) + T.callout('warn', 'Offline?', 'Loupe needs internet.<br>Without it, run the snippet in the browser console and read the log order.', 6),
    sideW: 460,
    notes: { time: '1 min', demo: 'Ask the audience to predict the order of the logs before pressing Save + Run.', say: 'Here are the exact steps, so you can repeat the demo after the session.', next: 'Storage.' },
  }));

  Deck.slide(T.code({
    title: 'Browser API · sessionStorage',
    blocks: [{ title: 'Wallet Lab: remember who signed in', lang: 'js', lines: [H("sessionStorage.setItem('walletUser',"), '  JSON.stringify(body.user));', '', "const user = JSON.parse(sessionStorage.getItem('walletUser'));", H("if (!user) location.replace('/login');")] }],
    side: T.callout('rule', 'Why tests care', 'Each test gets fresh storage, so the dashboard sends it back to /login.') + T.callout('ok', 'In a test', 'Sign in in beforeEach.<br>Restoring a saved sign-in is a follow-up topic.', 1),
    sideW: 460,
    notes: { time: '2 min', say: 'sessionStorage keeps small values for one tab. Wallet Lab stores the signed-in user there, and the dashboard checks it on load.', explain: 'Playwright gives each test a new context and Cypress clears storage between tests (testIsolation), so every test starts signed out. That is isolation working, not a bug. Shortcuts such as storageState or cy.session save time on big suites.', misconception: '“Test 2 is signed in because test 1 signed in.” Not with isolation, and that is good.', next: 'location.' },
  }));

  Deck.slide(T.code({
    title: 'Browser API · location',
    blocks: [{ title: 'Wallet Lab: move between pages', lang: 'js', lines: [H("location.assign('/');           // after sign-in"), "location.assign('/login');      // after sign-out", "location.replace('/login');     // not signed in"] }],
    side: T.callout('rule', 'Why tests care', 'Where the user ends up is an outcome too.') + T.callout('ok', 'In a test', "Cypress: cy.location('pathname').should('eq', '/')<br>Playwright: toHaveURL('/')", 1),
    sideW: 460,
    notes: { time: '1 min', say: 'location is the page address. Wallet Lab uses it to move to the dashboard after signing in and back to sign-in when needed.', explain: 'Lab 01 asserts the URL after a valid sign-in, and that a failed sign-in stays on /login. Both URL assertions retry, like other assertions.', next: 'One click, many moments.' },
  }));
  Deck.slide(T.diagram({
    title: 'One click, many moments',
    svg: Dg.svg(1400, 430,
      chain([
        { label: 'Click', sub: 'submit event', icon: 'tap' },
        { label: 'Handler runs', sub: 'validate, disable', icon: 'code' },
        { label: 'fetch sent', sub: 'page stays responsive', icon: 'plug', kind: 'ctl' },
        { label: 'Response', sub: 'about 2 s later', icon: 'clock', kind: 'data' },
        { label: 'Render', sub: 'DOM, then paint', icon: 'layout', kind: 'ok' },
      ], { w: 230, gap: 62, y: 30, h: 130, from: 1 }) +
      TX(0, 260, 'Right after the click, the page says “Processing payment…”.', { size: 26, step: 6 }) +
      TX(0, 300, 'The outcome exists only after the response.', { size: 26, weight: 600, step: 7 }) +
      TX(0, 340, 'Loaded is not done.', { size: 26, weight: 600, step: 7 }) +
      TX(0, 395, 'So tests assert the final outcome and let the tool retry until it appears.', { size: 24, fill: '#4B5563', step: 8 }),
      { title: 'A click starts a handler, a network request, a response two seconds later, then a render' }),
    notes: { time: '3 min',
      say: 'The browser runs JavaScript on one main thread with an event loop. The click runs the handler to completion, the fetch goes out, and the page stays responsive. When the response arrives two seconds later, the awaited code resumes and re-renders.',
      explain: 'This is why “wait for the page to load” is never enough: the page loaded long ago, but the payment result is a later event. Cypress and Playwright both answer this with retrying assertions, which we saw in “three kinds of waiting” and will use in lab 05.',
      misconception: '“The click succeeded, so the payment succeeded.” The click only started it.',
      next: 'What the test actually looks at.' },
  }));

  Deck.slide(T.versus({
    title: 'Source is the start; the DOM is now',
    left: { title: 'View source', sub: 'what the server sent', icon: 'file', items: ['Empty transactions table', 'Balance shows “…”', 'Never changes after load'] },
    right: { title: 'Elements panel', sub: 'the live DOM', icon: 'layers', kind: 'data', items: ['Rows built from JSON', '₹23,500.00 with data-amount', 'Changes after every event'] },
    statement: 'Cypress and Playwright both query the live DOM.', statementIcon: 'search',
    notes: { time: '2 min',
      say: 'View Source shows the HTML file the server sent: the transactions table is empty and the balance is a placeholder. The Elements panel shows the DOM as it is now, after JavaScript filled it in.',
      explain: 'Tests run against the live DOM. An element that JavaScript creates is findable once it exists, and an element in the source may already have been replaced. That is why locators are resolved when used, not when written.',
      demo: 'Optional: in Wallet Lab press Cmd+Option+U for the source, then open DevTools Elements and expand the table body after a payment.',
      misconception: '“If it is not in the source, the test cannot find it.”',
      next: 'Where that first HTML comes from.' },
  }));


  Deck.slide(T.diagram({
    title: 'Where does the first HTML come from?',
    svg: Dg.svg(1400, 440,
      N({ x: 0, y: 40, w: 320, h: 130, label: 'Static', sub: 'a ready-made file', icon: 'file', step: 1 }) +
      N({ x: 360, y: 40, w: 320, h: 130, label: 'Server-side (SSR)', sub: 'built per request', icon: 'server', step: 2 }) +
      N({ x: 720, y: 40, w: 320, h: 130, label: 'Client-side (CSR)', sub: 'built by JS in the browser', icon: 'globe', kind: 'ctl', step: 3 }) +
      N({ x: 1080, y: 40, w: 320, h: 130, label: 'Hybrid', sub: 'server first, then browser', icon: 'layers', kind: 'data', step: 4 }) +
      TX(700, 290, 'The rendering style decides what exists first, and what appears later.', { anchor: 'middle', size: 28, weight: 700, step: 5 }) +
      TX(700, 345, 'That decides what a test must wait for.', { anchor: 'middle', size: 26, step: 5 }),
      { title: 'Four ways a page gets its HTML: static, server-side, client-side, hybrid' }),
    notes: { time: '1.5 min',
      say: 'Before a test can find anything, the page has to be built. There are four common ways, one per click, and the next slides take each one.',
      explain: 'Framework names are secondary; the model is what matters: where is the HTML produced, what arrives at the browser first, and when does JavaScript attach behaviour or change content.',
      next: 'Static pages.' },
  }));

  Deck.slide(T.diagram({
    title: 'Static HTML',
    svg: Dg.svg(1400, 420,
      chain([
        { label: 'File on a server', sub: 'built before anyone asks', icon: 'file' },
        { label: 'Full HTML arrives', sub: 'same for every user', icon: 'code', kind: 'data' },
        { label: 'Visible at once', sub: 'JS may add behaviour', icon: 'layout', kind: 'ok' },
      ], { w: 400, gap: 100, y: 40, h: 140, from: 1 }) +
      TX(0, 290, 'Examples: docs sites, landing pages, Wallet Lab’s sign-in page.', { size: 26, step: 4 }) +
      TX(0, 340, 'For tests: content is there immediately.', { size: 26, weight: 600, step: 5 }) +
      TX(0, 380, 'Behaviour still needs JavaScript.', { size: 26, weight: 600, step: 5 }),
      { title: 'Static: a prebuilt file arrives complete and is visible at once' }),
    notes: { time: '1.5 min',
      say: 'Static means the HTML file already exists before the request. Every visitor gets the same file, and it is visible as soon as it arrives.',
      explain: 'Static does not mean no JavaScript: Wallet Lab’s login.html is a static file, and its JavaScript validates the form and calls the API. Static site generators (SSG) build these files ahead of time from templates and data.',
      misconception: '“Static pages are easy to test.” The content is, but any behaviour still runs in JavaScript and can be asynchronous.',
      next: 'Server-side rendering.' },
  }));

  Deck.slide(T.diagram({
    title: 'Server-side rendering (SSR)',
    svg: Dg.svg(1400, 420,
      chain([
        { label: 'Request', sub: 'GET /dashboard', icon: 'globe' },
        { label: 'Server builds HTML', sub: 'with this user’s data', icon: 'server', kind: 'data' },
        { label: 'Content visible', sub: 'before JS runs', icon: 'layout', kind: 'ok' },
        { label: 'JS takes over', sub: 'hydration', icon: 'flow', kind: 'ctl' },
      ], { w: 290, gap: 80, y: 40, h: 140, from: 1 }) +
      TX(0, 260, 'Good for first paint and search engines.', { size: 26, step: 5 }) +
      TX(0, 298, 'Often still ships a lot of JavaScript.', { size: 26, step: 5 }) +
      TX(0, 350, 'For tests: text is there early.', { size: 26, weight: 600, step: 6 }) +
      TX(0, 388, 'Buttons may not work until JavaScript takes over.', { size: 26, weight: 600, step: 6 }),
      { title: 'SSR: the server builds the HTML per request, content is visible early, then JavaScript takes over' }),
    notes: { time: '2 min',
      say: 'With SSR the server runs code for each request and sends HTML already filled with data. The user sees content quickly. Then the browser downloads JavaScript that makes the page interactive.',
      explain: 'Typical with Next.js, Nuxt, Angular SSR, SvelteKit, Remix, or classic server templates (JSP, Razor, Django). A test may find the button immediately, because the HTML is there, and click before the handlers are attached.',
      misconception: '“SSR means no JavaScript.” Most SSR apps still run substantial client-side JavaScript.',
      next: 'Client-side rendering.' },
  }));

  Deck.slide(T.diagram({
    title: 'Client-side rendering (CSR)',
    svg: Dg.svg(1400, 420,
      chain([
        { label: 'Small HTML shell', sub: 'almost empty', icon: 'file' },
        { label: 'JS bundle runs', sub: 'framework starts', icon: 'code', kind: 'ctl' },
        { label: 'fetch data', sub: 'GET /api/…', icon: 'plug', kind: 'data' },
        { label: 'Render', sub: 'content appears', icon: 'layout', kind: 'ok' },
      ], { w: 290, gap: 80, y: 40, h: 140, from: 1 }) +
      TX(0, 290, 'Wallet Lab’s dashboard: the table is empty until /api/transactions answers.', { size: 26, step: 5 }) +
      TX(0, 340, 'For tests: elements appear later.', { size: 26, weight: 600, step: 6 }) +
      TX(0, 380, 'Let locators wait; never assume they are there.', { size: 26, weight: 600, step: 6 }),
      { title: 'CSR: a small shell arrives, JavaScript fetches data and renders the content in the browser' }),
    notes: { time: '2 min',
      say: 'With CSR the server sends a near-empty shell and a JavaScript bundle. The JavaScript fetches data and builds the page in the browser. Typical of single-page apps built with React, Angular or Vue without SSR.',
      explain: 'Wallet Lab’s dashboard works this way for its data: View Source shows an empty table; the rows appear after fetch. This is why our tests assert the row count with a retrying assertion instead of reading it immediately. Navigation in a single-page app often changes the URL without a full page load, so wait for content, not for “load”.',
      misconception: '“The page fired load, so the data is there.” In CSR, load only means the shell and scripts arrived.',
      next: 'The gap in between: hydration.' },
  }));

  Deck.slide(T.diagram({
    title: 'Hydration: visible before interactive',
    svg: Dg.svg(1400, 400,
      Dg.boundary(200, 60, 1000, 200, { label: 'Looks ready, may not respond', trust: true, step: 2 }) +
      A(20, 200, 1380, 200, { kind: 'tel' }) + TX(1380, 240, 'time', { anchor: 'end', size: 22, fill: '#4B5563' }) +
      Dg.badge(200, 200, 1, { step: 1 }) + TX(200, 300, 'Server HTML painted', { anchor: 'middle', step: 1 }) + TX(200, 330, 'visible', { anchor: 'middle', size: 20, fill: '#4B5563', step: 1 }) +
      Dg.badge(700, 200, 2, { step: 2 }) + TX(700, 300, 'JavaScript loads', { anchor: 'middle', step: 2 }) + TX(700, 330, 'downloaded, parsed', { anchor: 'middle', size: 20, fill: '#4B5563', step: 2 }) +
      Dg.badge(1200, 200, 3, { step: 3 }) + TX(1200, 300, 'Handlers attached', { anchor: 'middle', step: 3 }) + TX(1200, 330, 'interactive', { anchor: 'middle', size: 20, fill: '#15803D', step: 3 }),
      { title: 'Timeline: server HTML painted, JavaScript loads, handlers attached; a gap between visible and interactive' }),
    caption: 'Wait for a signal that proves readiness, such as an enabled state or loaded data, never a fixed time.',
    notes: { time: '2 min',
      say: 'In SSR and hybrid apps the HTML is visible first; then JavaScript hydrates it by attaching handlers and state. During that gap a button looks enabled and does nothing.',
      explain: 'Actionability checks see a visible, enabled button and click it; if no handler is attached yet, the click is lost and the test fails randomly. Fixes: assert something that only appears after hydration (a data-hydrated attribute, an enabled control, loaded data) before acting, or ask developers to render controls disabled until ready. Wallet Lab does not hydrate, but the habit applies everywhere.',
      misconception: '“Visible means clickable means working.”',
      next: 'Most real apps mix all of this.' },
  }));

  Deck.slide(T.diagram({
    title: 'Hybrid rendering: per page, even per part',
    svg: Dg.svg(1400, 420,
      N({ x: 0, y: 30, w: 420, h: 120, label: '/pricing', sub: 'static, prebuilt', icon: 'file', step: 1 }) +
      N({ x: 490, y: 30, w: 420, h: 120, label: '/dashboard', sub: 'SSR, then hydrated', icon: 'server', kind: 'data', step: 2 }) +
      N({ x: 980, y: 30, w: 420, h: 120, label: '/settings', sub: 'client-side only', icon: 'globe', kind: 'ctl', step: 3 }) +
      N({ x: 0, y: 210, w: 1400, h: 100, label: 'Inside one page: server parts stream in, client parts load later', icon: 'layers', step: 4 }) +
      TX(0, 390, 'For tests: ask how this page renders, not how “the app” renders.', { size: 26, weight: 600, step: 5 }),
      { title: 'Hybrid apps choose static, SSR or CSR per route, and can mix server and client parts within one page' }),
    notes: { time: '1.5 min',
      say: 'Modern meta-frameworks let each route choose: static for marketing pages, SSR for personalised pages, client-only for heavy interactive screens. Some render parts of one page on the server and stream them in.',
      explain: 'Examples: Next.js (static, SSR, server components, streaming), Nuxt, Angular with SSR and hydration, SvelteKit, Astro islands. For a tester the practical question per screen is the same four: what is present at first, what appears later, what re-renders, and what proves readiness.',
      next: 'What JavaScript frameworks do.' },
  }));

  Deck.slide(T.diagram({
    title: 'JavaScript frameworks: components and state',
    svg: Dg.svg(1400, 440,
      chain([
        { label: 'State', sub: 'balance = 25000', icon: 'memory', kind: 'data' },
        { label: 'Component', sub: 'function of state', icon: 'code' },
        { label: 'DOM', sub: 'framework updates it', icon: 'layout', kind: 'ok' },
      ], { w: 400, gap: 100, y: 30, h: 130, from: 1 }) +
      Dg.path('M1200 160V300H200V160', { step: 4, label: 'event → new state → re-render', lx: 700, ly: 285 }) +
      TX(0, 390, 'React · Angular · Vue · Svelte: different syntax, same loop.', { size: 26, weight: 600, step: 5 }),
      { title: 'Frameworks render components from state; an event changes state and the framework re-renders the DOM' }),
    notes: { time: '2 min',
      say: 'Wallet Lab is plain JavaScript, so we called render() ourselves. Frameworks automate that loop: you describe the UI as components that depend on state, and when an event changes the state, the framework updates the DOM.',
      explain: 'React and Vue compare a virtual description with the last one and patch the DOM; Angular uses change detection; Svelte compiles updates ahead of time; newer approaches use signals. For a tester the effect is the same: elements are created, replaced and removed as state changes, often asynchronously.',
      misconception: '“Playwright or Cypress need framework-specific tools.” They test the DOM the framework produces, whatever the framework.',
      next: 'What that means for locators and waiting.' },
  }));

  Deck.slide(T.code({
    title: 'What frameworks mean for your tests',
    subtitle: 'Illustration: a React component',
    blocks: [{ title: 'Balance.jsx', lang: 'js', lines: [
      'function Balance({ amount }) {',
      '  return (',
      { t: '    <div className="css-1q2w3e">   // generated', cls: 'bad' },
      H('      <span data-testid="balance"'),
      H('            data-amount={amount}>'),
      '        {formatINR(amount)}',
      '      </span>',
      '    </div>);',
      '}'] }],
    side: T.callout('fail', 'Avoid', 'Generated class names change on every build.') + T.callout('ok', 'Use', 'Roles, labels, test IDs the team adds on purpose.', 1) + T.callout('rule', 'Expect', 'Re-renders replace elements: locators find them again.', 2),
    sideW: 440,
    notes: { time: '2 min',
      say: 'Three habits follow from frameworks. Do not select by generated class names: CSS-in-JS and CSS modules produce names like css-1q2w3e that change between builds. Do ask the team for stable hooks: test IDs, real labels, real roles. And expect re-rendering: an element you held a moment ago may be a new one now.',
      explain: 'Both tools also offer component testing, which mounts a single React, Vue or Angular component in a real browser; that is a follow-up topic. Today we test the whole app through its DOM, which works the same for every framework.',
      misconception: '“The framework’s internal state is what I should assert.” Assert what the user sees.',
      next: 'Why we automate at all.' },
  }));
  Deck.slide(T.diagram({
    title: 'Why automate UI tests?',
    svg: Dg.svg(1400, 440,
      chain([
        { label: 'A change', sub: 'new feature, fix, upgrade', icon: 'code' },
        { label: 'Manual check', sub: 'minutes to hours', icon: 'eye', kind: 'ctl' },
        { label: 'Automated check', sub: 'seconds, every time', icon: 'play', kind: 'data' },
        { label: 'Confidence', sub: 'release without fear', icon: 'check', kind: 'ok' },
      ], { w: 290, gap: 80, y: 30, h: 130, from: 1 }) +
      TX(0, 250, 'Repeatable: the same steps, the same checks, on every change.', { size: 26, step: 5 }) +
      TX(0, 295, 'Fast feedback: a broken sign-in is found in minutes, not by a customer.', { size: 26, step: 6 }) +
      TX(0, 340, 'Evidence: a failing test leaves a report, a screenshot, a trace.', { size: 26, step: 7 }) +
      TX(0, 400, 'Automation does not replace exploratory testing; it frees time for it.', { size: 24, fill: '#4B5563', step: 8 }),
      { title: 'A change, a slow manual check or a fast automated check, then confidence' }),
    notes: { time: '2 min',
      say: 'Every change can break something that worked yesterday. Checking the sign-in and the payment flow by hand after every change is slow and boring, so it gets skipped. An automated UI test does the same steps in seconds, every time, and leaves evidence when it fails.',
      explain: 'Regression is the main reason: the risk that a change breaks existing behaviour. People are still better at noticing the unexpected; automation is better at checking the expected, again and again.',
      ask: 'Which check in your product do you repeat by hand most often?',
      next: 'Where UI tests fit among other tests.' },
  }));

  Deck.slide(T.diagram({
    title: 'Where UI tests fit: the test pyramid',
    svg: Dg.svg(1400, 470,
      `<polygon points="350,20 470,20 590,150 230,150" fill="#ECFDF3" stroke="#15803D" stroke-width="2" data-step="3"/>` +
      `<polygon points="230,160 590,160 710,290 110,290" fill="#EEF2FF" stroke="#4F46E5" stroke-width="2" data-step="2"/>` +
      `<polygon points="110,300 710,300 820,430 0,430" fill="#FFF7ED" stroke="#B45309" stroke-width="2" data-step="1"/>` +
      TX(410, 100, 'UI / end-to-end', { anchor: 'middle', size: 24, weight: 700, step: 3 }) +
      TX(410, 235, 'API / integration', { anchor: 'middle', size: 24, weight: 700, step: 2 }) +
      TX(410, 375, 'Unit', { anchor: 'middle', size: 24, weight: 700, step: 1 }) +
      TX(880, 70, 'Few: the main user journeys.', { size: 24, weight: 600, step: 3 }) +
      TX(880, 105, 'Slowest, most realistic.', { size: 24, step: 3 }) +
      TX(880, 205, 'More: each endpoint and rule.', { size: 24, weight: 600, step: 2 }) +
      TX(880, 240, 'Fast, no browser needed.', { size: 24, step: 2 }) +
      TX(880, 345, 'Most: functions and components.', { size: 24, weight: 600, step: 1 }) +
      TX(880, 380, 'Milliseconds each.', { size: 24, step: 1 }),
      { title: 'Test pyramid: many unit tests at the base, API tests in the middle, few UI tests at the top' }),
    notes: { time: '2 min',
      say: 'The test pyramid. Many small unit tests at the bottom, a layer of API tests, and a few UI tests on top. UI tests are the most realistic, because they use a real browser like a user, but also the slowest and the most sensitive to timing.',
      explain: 'In Wallet Lab: the rule “amount at most ₹10,000” deserves unit and API tests for every edge; one UI test proves the user sees the error. Both Cypress and Playwright can test the top two layers: UI and API.',
      misconception: '“More UI tests means more quality.” Too many make the suite slow and flaky; push detail down.',
      next: 'What exactly an end-to-end test proves.' },
  }));

  Deck.slide(T.diagram({
    title: 'What an end-to-end test proves',
    svg: Dg.svg(1400, 440,
      chain([
        { label: 'Browser', sub: 'real rendering', icon: 'globe' },
        { label: 'Front end', sub: 'HTML, CSS, JS', icon: 'layout' },
        { label: 'API', sub: '/api/payments', icon: 'plug', kind: 'ctl' },
        { label: 'Server', sub: 'rules, data', icon: 'server', kind: 'data' },
      ], { w: 290, gap: 80, y: 30, h: 130, from: 1, reveal: false }) +
      TX(0, 245, 'One test crosses every layer, the way a user does.', { size: 26, weight: 600, step: 1 }) +
      TX(0, 290, 'It proves the pieces work together, not each piece alone.', { size: 26, step: 2 }) +
      TX(0, 335, 'When it fails, the cause can be in any layer: read the evidence.', { size: 26, step: 3 }) +
      TX(0, 395, 'Mocking the API (later today) tests the front end alone, on purpose.', { size: 24, fill: '#4B5563', step: 4 }),
      { title: 'An end-to-end test goes through browser, front end, API and server' }),
    notes: { time: '1.5 min',
      say: 'End-to-end means from the user’s browser all the way to the server and back. When the Wallet Lab payment test passes, we know the page, the JavaScript, the API and the server rules all work together.',
      explain: 'That breadth is the value and the cost: a failure could come from any layer. Later we mock the payments API to test the front end alone, for example to show the 503 error message on demand.',
      next: 'What every UI test is made of.' },
  }));

  Deck.slide(T.diagram({
    title: 'Every UI test: find, act, prove',
    svg: Dg.svg(1400, 440,
      chain([
        { label: '1. Find', sub: 'the amount field', icon: 'search', kind: 'data' },
        { label: '2. Act', sub: 'type 1500, click Send', icon: 'tap', kind: 'ctl' },
        { label: '3. Prove', sub: '“sent” and ₹23,500.00', icon: 'check', kind: 'ok' },
      ], { w: 400, gap: 100, y: 30, h: 140, from: 1 }) +
      TX(0, 260, 'Find: a locator describes the element, the way a user would.', { size: 26, step: 4 }) +
      TX(0, 305, 'Act: fill, click, select, as a user does.', { size: 26, step: 5 }) +
      TX(0, 350, 'Prove: assert what the user sees, not how the code works.', { size: 26, step: 6 }) +
      TX(0, 410, 'Every lab today is these three steps, repeated.', { size: 24, weight: 600, step: 7 }),
      { title: 'Find the element, act on it, prove the outcome' }),
    notes: { time: '2 min',
      say: 'Every UI test in both tools follows the same rhythm. Find an element, act on it, prove the outcome. If you remember one slide from this module, make it this one.',
      explain: 'In Playwright: page.getByLabel(…) finds, .fill() acts, expect(…).toHaveText(…) proves. In Cypress: cy.get(…) finds, .type() acts, .should(…) proves. The next three slides take one step each.',
      next: 'Find.' },
  }));

  Deck.slide(T.code({
    title: 'Find: describe the element like a user',
    blocks: [
      { title: 'The same amount field, three ways', lang: 'js', lines: [
        "// Cypress",
        H("cy.get('[data-cy=amount]')"),
        "cy.contains('label', 'Amount')",
        '',
        { t: "// avoid: '#app > div:nth-child(3) input'", cls: 'bad' },
        '',
        "// Playwright",
        H("page.getByLabel('Amount')"),
        "page.getByTestId('amount')"] },
    ],
    side: DOES([
      'Cypress uses CSS selectors, often on data-cy.',
      'cy.contains finds the label by the text users read.',
      'Playwright’s getByLabel does the same in one call.',
      'Long CSS paths break when the layout changes.']) +
      T.callout('ok', 'Rule', 'Prefer what the user sees.<br>Then test IDs.<br>Never layout paths.', 5),
    sideW: 460,
    notes: { time: '2 min',
      say: 'A locator is a description of an element. The best descriptions are the ones a user would give: the field labelled Amount, the button named Send money.',
      explain: 'Playwright’s getByRole and getByLabel use the accessibility tree, so they also nudge the app towards being accessible. Cypress’s core commands are CSS and text based; the Testing Library plugin adds role queries. Both look the element up again on every use, so re-rendered elements are found again.',
      misconception: '“XPath copied from DevTools is fine.” It encodes today’s layout; tomorrow it breaks.',
      next: 'Act.' },
  }));

  Deck.slide(T.code({
    title: 'Act: do what a user does',
    blocks: [
      { title: 'Send ₹1,500 to Ravi', lang: 'js', lines: [
        "// Cypress",
        H("cy.get('[data-cy=payee]').select('ravi');"),
        H("cy.get('[data-cy=amount]').type('1500');"),
        H("cy.contains('button', 'Send money').click();"),
        '',
        "// Playwright",
        H("await page.getByLabel('Payee').selectOption('ravi');"),
        H("await page.getByLabel('Amount').fill('1500');"),
        H("await page.getByRole('button', { name: 'Send money' })"),
        "  .click();"] },
    ],
    side: DOES([
      'Pick the payee from the list.',
      'Type the amount into the field.',
      'Click Send money.',
      'Before each action, the tool waits until the element is ready.']) +
      T.callout('rule', 'Real events', 'Actions fire the same events a user does: input, change, click.', 5),
    sideW: 460,
    notes: { time: '1.5 min',
      say: 'Actions mirror what a user does: select, type, click. Before each one, both tools check the element is visible, enabled and not covered, so you do not need sleeps.',
      explain: 'fill replaces the value in one go; Cypress type sends key by key. Both fire input and change events, so the app reacts as it would for a person.',
      next: 'Prove.' },
  }));

  Deck.slide(T.code({
    title: 'Prove: assert what the user sees',
    blocks: [
      { title: 'After sending ₹1,500', lang: 'js', lines: [
        "// Cypress",
        H("cy.get('[data-cy=payment-status]')"),
        H("  .should('contain', 'sent to Ravi Kumar');"),
        "cy.get('[data-cy=balance]')",
        "  .should('have.text', '₹23,500.00');",
        '',
        "// Playwright",
        H("await expect(page.getByTestId('payment-status'))"),
        H("  .toContainText('sent to Ravi Kumar');"),
        "await expect(page.getByTestId('balance'))",
        "  .toHaveText('₹23,500.00');"] },
    ],
    side: DOES([
      'Check the success message the user reads.',
      'Check the new balance on screen.',
      'Each assertion retries until it passes or times out.']) +
      T.callout('warn', 'Not this', 'Do not assert internals: state, variables, CSS colours.', 4),
    sideW: 460,
    notes: { time: '2 min',
      say: 'An assertion is the proof. Assert what a user would notice: the message and the new balance. Both tools retry these assertions, which is how they cope with the two-second payment.',
      explain: 'Playwright’s expect(locator) assertions are web-first: they re-query and retry for up to 5 s. Cypress’s .should() retries the query and the assertion for up to 4 s. A one-off read, such as textContent() followed by a plain expect, does not retry.',
      misconception: '“The click worked, so the test passed.” A test without an assertion proves nothing.',
      next: 'What makes these tests hard.' },
  }));

  Deck.slide(T.cards({
    title: 'Common automation challenges',
    cols: 3,
    cards: [
      { h: 'Timing', d: 'a payment takes about 2 s', step: 1 },
      { h: 'Dynamic DOM', d: 'the history table re-renders', step: 2 },
      { h: 'Ambiguous elements', d: '“Send money” is a heading and a button', step: 3 },
      { h: 'State and data', d: 'each payment changes the balance', step: 4 },
      { h: 'Backends', d: 'slow, random references, hard-to-reach errors', step: 5 },
      { h: 'Environment', d: 'a missing browser is not an app defect', step: 6 },
    ],
    notes: { time: '3 min',
      say: 'Now we know the layers, here is what makes automating them hard. One tile per click, each with its Wallet Lab example. Every one returns in a lab today.',
      explain: 'Timing: the result appears seconds after the click. Dynamic DOM: rows are rebuilt, so old element references go stale. Ambiguity: text alone can match two elements. State: if test 3 depends on test 2’s payment, test 3 alone fails. Backends: the real server is slow and its reference is random, and a 503 is hard to trigger on demand. Environment: a browser that was never installed fails before the app is touched.',
      ask: 'Which of these broke your last flaky test?',
      next: 'Habits that make them worse.' },
  }));

  Deck.slide(T.code({
    title: 'Fragile habit 1 · Fixed sleeps',
    blocks: [
      { title: 'Fragile', lang: 'js', lines: [{ t: 'await button.click();', cls: 'bad' }, { t: 'await page.waitForTimeout(2000);', cls: 'bad' }, { t: '// 2 s: too short on a slow day,', cls: 'bad' }, { t: '// wasted on a fast one', cls: 'bad' }, { t: 'expect(await status.textContent())', cls: 'bad' }, { t: "  .toContain('sent');", cls: 'bad' }] },
      { title: 'Reliable', lang: 'js', step: 1, lines: ['await button.click();', H('await expect(status)'), H("  .toContainText('sent');"), '// retries until true or timeout'] },
    ],
    notes: { time: '1.5 min', say: 'A sleep guesses how long the app needs. The guess is wrong on a slow CI machine and wasteful on a fast laptop.', explain: 'Wait for the condition that proves the outcome. The retrying assertion continues the moment the text appears. Cypress: cy.get(...).should(...) instead of cy.wait(2000).', misconception: '“Just make the sleep longer.” Then every run is slower and it still breaks one day.', next: 'Habit 2.' },
  }));

  Deck.slide(T.code({
    title: 'Fragile habit 2 · Position-based selectors',
    blocks: [
      { title: 'Fragile', lang: 'js', lines: [{ t: "page.locator('button').nth(2)", cls: 'bad' }, { t: "cy.get('form > div:nth-child(3) input')", cls: 'bad' }, { t: '// breaks when the layout changes', cls: 'bad' }] },
      { title: 'Reliable', lang: 'js', step: 1, lines: [H("page.getByRole('button',"), H("  { name: 'Send money' })"), H("page.getByLabel('Amount (₹)')"), "cy.get('[data-cy=amount]')"] },
    ],
    notes: { time: '1.5 min', say: 'Position is an accident of the current layout. Add one button and the third button is now a different one.', explain: 'Find elements by what users perceive (role and name, label) or by a stable contract (test IDs). Both survive redesigns that do not change meaning.', next: 'Habit 3.' },
  }));

  Deck.slide(T.code({
    title: 'Fragile habit 3 · Tests that depend on order',
    blocks: [
      { title: 'Fragile', lang: 'js', lines: [{ t: "test('1: pay ₹1,500', …);", cls: 'bad' }, { t: "test('2: balance is 23,500', …);", cls: 'bad' }, { t: "// test 2 needs test 1's payment:", cls: 'bad' }, { t: '// fails alone, fails in parallel', cls: 'bad' }] },
      { title: 'Reliable', lang: 'js', step: 1, lines: [H("test('payment updates balance', …"), '  // sign in, pay ₹1,500,', '  // expect 23,500 in the same test', H('beforeEach: sign in, fresh page')] },
    ],
    notes: { time: '1.5 min', say: 'If test 2 needs test 1 to run first, test 2 fails whenever it runs alone, in another order or in parallel.', explain: 'Each test arranges its own state: sign in, create data, act, assert. Shared setup goes in hooks, not in earlier tests.', misconception: '“Our suite always runs in order.” Until someone runs one test to debug it.', next: 'Habit 4.' },
  }));

  Deck.slide(T.code({
    title: 'Fragile habit 4 · Repeating the app’s maths',
    blocks: [
      { title: 'Fragile', lang: 'js', lines: [{ t: 'const before = Number(await balance', cls: 'bad' }, { t: "  .getAttribute('data-amount'));", cls: 'bad' }, { t: '// …pay 1500', cls: 'bad' }, { t: 'await expect(balance).toHaveAttribute(', cls: 'bad' }, { t: "  'data-amount', String(before - 1500));", cls: 'bad' }, { t: '// same formula as the app: a bug passes', cls: 'bad' }] },
      { title: 'Reliable', lang: 'js', step: 1, lines: ['// worked out from the rule, by hand:', '// 25,000 − 1,500 = 23,500', H('await expect(balance)'), H("  .toHaveAttribute('data-amount',"), H("    '23500');")] },
    ],
    notes: { time: '1.5 min', say: 'If the test computes the expected value the same way the app does, the test inherits the app’s bugs.', explain: 'Expected values come from the business rules, worked out independently. The balance defect demo later proves this: the app deducts twice, and only a hand-written 23,500 catches it.', next: 'Habit 5.' },
  }));

  Deck.slide(T.code({
    title: 'Fragile habit 5 · Retrying until green',
    blocks: [
      { title: 'Fragile', lang: 'js', lines: [{ t: '// playwright.config.js', cls: 'bad' }, { t: 'retries: 3,', cls: 'bad' }, { t: '// a real bug fails 3 times, passes once', cls: 'bad' }, { t: '// on timing luck, and nobody looks', cls: 'bad' }] },
      { title: 'Reliable', lang: 'js', step: 1, lines: [H('retries: 0,      // locally'), H("trace: 'retain-on-failure',"), '// read the evidence, fix the cause;', '// in CI, track tests that pass on retry'] },
    ],
    notes: { time: '1.5 min', say: 'Retries make red go away. That is not the same as making the problem go away.', explain: 'Both lab configs use retries 0. If CI uses retries, treat a pass-on-retry as a flaky test to fix. Cypress Cloud and Playwright reports both flag these.', misconception: '“Retries make tests reliable.” They make failures quieter.', next: 'The two tools.' },
  }));
  Deck.slide(T.diagram({
    title: 'A short history of browser automation',
    svg: Dg.svg(1400, 440,
      A(0, 150, 1400, 150, { kind: 'tel', head: true }) +
      Dg.badge(120, 150, 1, { step: 1 }) + TX(120, 105, '2004', { anchor: 'middle', size: 26, weight: 700, step: 1 }) +
      TX(120, 205, 'Selenium', { anchor: 'middle', size: 24, weight: 600, step: 1 }) + TX(120, 240, 'scripts drive', { anchor: 'middle', size: 20, fill: '#4B5563', step: 1 }) + TX(120, 268, 'real browsers', { anchor: 'middle', size: 20, fill: '#4B5563', step: 1 }) +
      Dg.badge(420, 150, 2, { step: 2 }) + TX(420, 105, '2017', { anchor: 'middle', size: 26, weight: 700, step: 2 }) +
      TX(420, 205, 'Puppeteer', { anchor: 'middle', size: 24, weight: 600, step: 2 }) + TX(420, 240, 'Node drives Chrome', { anchor: 'middle', size: 20, fill: '#4B5563', step: 2 }) + TX(420, 268, 'over DevTools', { anchor: 'middle', size: 20, fill: '#4B5563', step: 2 }) +
      Dg.badge(720, 150, 3, { step: 3 }) + TX(720, 105, '2017', { anchor: 'middle', size: 26, weight: 700, step: 3 }) +
      TX(720, 205, 'Cypress', { anchor: 'middle', size: 24, weight: 600, step: 3 }) + TX(720, 240, 'tests run inside', { anchor: 'middle', size: 20, fill: '#4B5563', step: 3 }) + TX(720, 268, 'the browser', { anchor: 'middle', size: 20, fill: '#4B5563', step: 3 }) +
      Dg.badge(1020, 150, 4, { step: 4 }) + TX(1020, 105, '2018', { anchor: 'middle', size: 26, weight: 700, step: 4 }) +
      TX(1020, 205, 'WebDriver', { anchor: 'middle', size: 24, weight: 600, step: 4 }) + TX(1020, 240, 'becomes a', { anchor: 'middle', size: 20, fill: '#4B5563', step: 4 }) + TX(1020, 268, 'W3C standard', { anchor: 'middle', size: 20, fill: '#4B5563', step: 4 }) +
      Dg.badge(1290, 150, 5, { step: 5 }) + TX(1290, 105, '2020', { anchor: 'middle', size: 26, weight: 700, step: 5 }) +
      TX(1290, 205, 'Playwright', { anchor: 'middle', size: 24, weight: 600, step: 5 }) + TX(1290, 240, 'one API for', { anchor: 'middle', size: 20, fill: '#4B5563', step: 5 }) + TX(1290, 268, 'three engines', { anchor: 'middle', size: 20, fill: '#4B5563', step: 5 }) +
      TX(0, 360, 'Each step removed a pain: waiting by hand, slow feedback, one browser only.', { size: 26, weight: 600, step: 6 }) +
      TX(0, 405, 'Selenium is still widely used; the new tools changed the defaults.', { size: 24, fill: '#4B5563', step: 7 }),
      { title: 'Timeline: Selenium 2004, Puppeteer 2017, Cypress 2017, WebDriver standard 2018, Playwright 2020' }),
    notes: { time: '2 min',
      say: 'A quick history so the two tools make sense. Selenium made browser automation mainstream. Puppeteer showed a Node script could drive Chrome directly over the DevTools protocol. Cypress moved the test inside the browser for fast, visible feedback. WebDriver became a W3C standard. And Playwright, from Microsoft, brought a Puppeteer-style approach to Chromium, Firefox and WebKit with one API.',
      explain: 'Several Playwright creators previously built Puppeteer at Google. A newer standard, WebDriver BiDi, is bringing two-way, event-driven control to all browsers; it is worth watching but not needed today.',
      misconception: '“Selenium is dead.” It is widely used and standards-based; Cypress and Playwright simply made waiting and debugging the default.',
      next: 'What the classic model looks like.' },
  }));

  Deck.slide(T.diagram({
    title: 'The classic WebDriver model',
    svg: Dg.svg(1400, 440,
      chain([
        { label: 'Your test', sub: 'Java, Python, JS…', icon: 'code', link: 'HTTP' },
        { label: 'Driver', sub: 'chromedriver, geckodriver', icon: 'server', kind: 'ctl', link: 'native' },
        { label: 'Browser', sub: 'real Chrome, Firefox…', icon: 'globe' },
        { label: 'Page', sub: 'the app', icon: 'layout', kind: 'ok' },
      ], { w: 290, gap: 80, y: 30, h: 130, from: 1 }) +
      TX(0, 250, 'Each command is an HTTP request to a separate driver program.', { size: 26, step: 5 }) +
      TX(0, 295, 'Waiting is mostly your job: explicit waits, or flaky tests.', { size: 26, weight: 600, step: 6 }) +
      TX(0, 340, 'Strong points: any language, any browser, a W3C standard.', { size: 26, step: 7 }),
      { title: 'WebDriver: test sends HTTP commands to a driver, which controls the browser and the page' }),
    notes: { time: '1.5 min',
      say: 'The classic model: your test, in any language, sends HTTP requests to a driver program, which controls the real browser. It is a standard, so it works everywhere.',
      explain: 'The pain points that modern tools target: every command is a separate request, there is no built-in auto-waiting for most actions, and debugging usually means screenshots and logs. Selenium has improved, for example with WebDriver BiDi, but these were the defaults for years.',
      next: 'What modern tools changed.' },
  }));

  Deck.slide(T.groups({
    title: 'What modern tools changed',
    groups: [
      { h: 'Waiting built in', icon: 'clock', items: ['Actions wait until ready', 'Assertions retry', 'No sleeps in tests'] },
      { h: 'Evidence built in', icon: 'eye', items: ['Traces and command logs', 'Screenshots on failure', 'Time-travel through steps'] },
      { h: 'Everything in one box', icon: 'layers', items: ['Runner, assertions, reports', 'Network control and mocks', 'One npm install'] },
    ],
    caption: 'Cypress and Playwright share these goals.<br>They reach them with different designs: that is the rest of this module.',
    notes: { time: '1.5 min',
      say: 'Three things changed. Waiting is built in, so tests do not need sleeps. Evidence is built in: traces, command logs, screenshots. And everything comes in one package: runner, assertions, reporting and network control.',
      explain: 'With Selenium you typically assemble a runner, an assertion library, a reporter and a waiting strategy yourself. Both modern tools ship these together, which is why a first test takes minutes.',
      next: 'The two tools.' },
  }));

  Deck.slide(T.versus({
    title: 'Two tools, two models',
    left: { title: 'Cypress', sub: 'test code runs in the browser', icon: 'globe', kind: 'ai', items: ['Runs beside the app', 'Queued commands, no await', 'Interactive runner, command log', 'Node side: config, tasks, cy.request'] },
    right: { title: 'Playwright', sub: 'test code runs in Node.js', icon: 'code', kind: 'data', items: ['Drives browsers from outside', 'async / await', 'Chromium, Firefox, WebKit', 'Trace viewer, HTML report'] },
    statement: 'Same outcomes.<br>Auto-waiting and retries are engineering, not AI.', statementIcon: 'check',
    notes: { time: '2 min',
      say: 'Both are free, open-source, JavaScript-friendly tools for testing web apps in real browsers. Both do UI, API calls and network control.',
      explain: 'Playwright (Microsoft) controls browsers over a protocol from a Node.js test runner. Cypress runs your test inside the browser next to the app, with a Node process for configuration, tasks and network. Check each tool’s current browser list before quoting it.',
      misconception: 'Avoid “better”. Choose by the app’s needs and the team’s workflow; module 6 covers how.',
      next: 'How each one executes.' },
  }));

  Deck.slide(T.groups({
    title: 'Three browser engines',
    groups: [
      { h: 'Chromium', icon: 'globe', items: ['Engine: Blink + V8', 'Chrome, Edge, Brave, Opera', 'Open source, led by Google'] },
      { h: 'Firefox', icon: 'globe', items: ['Engine: Gecko + SpiderMonkey', 'Firefox', 'Open source, by Mozilla'] },
      { h: 'WebKit', icon: 'globe', items: ['Engine: WebKit + JavaScriptCore', 'Safari on Mac, iPhone, iPad', 'Open source, led by Apple'] },
    ],
    caption: 'Each engine has its own rendering, layout and JavaScript code.<br>The same page can behave a little differently in each.',
    notes: { time: '2 min',
      say: 'When people say Chromium, Firefox and WebKit, they mean browser engines, not brands. An engine turns HTML, CSS and JavaScript into the page you see. Almost every browser today is built on one of these three.',
      explain: 'Chromium uses the Blink rendering engine and the V8 JavaScript engine; Chrome, Edge, Brave and Opera are all built on it. Firefox uses Gecko and SpiderMonkey. WebKit, with JavaScriptCore, powers Safari; on iPhone and iPad, browsers have long been required to use WebKit (the EU now allows other engines). So testing three engines covers nearly all real users.',
      ask: 'Which engine does your team’s most important customer use?',
      misconception: '“Chrome and Edge are different browsers, so I must test both.” They share the Chromium engine; differences are small.',
      next: 'How each tool runs Chromium.' },
  }));

  Deck.slide(T.versus({
    title: 'Chromium in both tools',
    left: { title: 'Cypress', sub: 'uses browsers on your machine', icon: 'globe', kind: 'ai', items: ['Chrome', 'Edge', 'Chromium'] },
    right: { title: 'Playwright', sub: 'downloads its own Chromium', icon: 'code', kind: 'data', items: ['<b>Default:</b> Playwright’s own Chromium build', '<b>Headless:</b> a lighter headless shell', "<b>channel: 'chrome'</b> → your installed Chrome", "<b>channel: 'msedge'</b> → your installed Edge"] },
    statement: 'Cypress: npx cypress run --browser chrome<br>Playwright: npx playwright test --project=chromium', statementIcon: 'play',
    notes: { time: '1.5 min',
      say: 'Chromium is the default in both tools and the one most teams run on every change.',
      explain: 'Cypress finds Chrome, Edge and Chromium (also Chrome for Testing, a Chrome build made for automation) on the machine; its built-in Electron browser is deprecated, so pick Chrome in CI: npx cypress run --browser chrome. Playwright downloads an open-source Chromium matched to its version, plus a lighter headless shell for headless runs; channel: \'chrome\' or \'msedge\' uses the branded browser installed on the machine instead. Run it with npx playwright test --project=chromium.',
      next: 'Firefox.' },
  }));

  Deck.slide(T.versus({
    title: 'Firefox in both tools',
    left: { title: 'Cypress', sub: 'uses Firefox on your machine', icon: 'globe', kind: 'ai', items: ['Firefox', 'Firefox Developer Edition', 'Firefox Nightly'] },
    right: { title: 'Playwright', sub: 'its own patched Firefox', icon: 'code', kind: 'data', items: ['<b>Default:</b> Playwright’s own Firefox build', '<b>Version:</b> follows the current Firefox release', '<b>Patched</b> → so Playwright can control it', '<b>Your installed Firefox</b> → not used'] },
    statement: 'Cypress: npx cypress run --browser firefox<br>Playwright: npx playwright install firefox, then --project=firefox', statementIcon: 'play',
    notes: { time: '1.5 min',
      say: 'Firefox is the second engine. Both tools support it, in different ways.',
      explain: 'Playwright ships a Firefox build with small patches that let it control the browser over its own protocol; it follows the current stable release, so you cannot point it at your branded Firefox. Cypress launches the Firefox installed on the machine, including Developer Edition and Nightly, and supports recent major versions. Typical Firefox-only failures: focus and keyboard handling, date inputs, and layout edge cases.',
      next: 'WebKit.' },
  }));

  Deck.slide(T.versus({
    title: 'WebKit in both tools',
    left: { title: 'Cypress', sub: 'experimental only', icon: 'globe', kind: 'ai', items: ['Turn it on in the config', 'Add the playwright-webkit package', 'Not for your main CI run'] },
    right: { title: 'Playwright', sub: 'full support', icon: 'code', kind: 'data', items: ['<b>Default:</b> Playwright’s own WebKit build', '<b>Source:</b> WebKit’s latest code, often ahead of Safari', '<b>Runs on</b> → Linux, Windows and macOS', '<b>Closest to Safari</b> → on macOS'] },
    statement: 'Cypress: npx cypress run --browser webkit (experimental)<br>Playwright: npx playwright install webkit, then --project=webkit', statementIcon: 'play',
    notes: { time: '1.5 min',
      say: 'WebKit is how you test for Safari users without owning a Mac for every CI job.',
      explain: 'Playwright’s WebKit is built from the WebKit main branch, often ahead of Safari, and runs on every OS; it is not branded Safari, and results are closest to Safari on macOS. Cypress can run WebKit only as an experiment: set experimentalWebKitSupport in cypress.config.js and install playwright-webkit, which borrows Playwright’s WebKit build. For final confidence on iPhone, use real devices or a device cloud.',
      misconception: '“It passed in WebKit, so it works on every iPhone.” Close, not identical.',
      next: 'Running the labs on all three.' },
  }));

  Deck.slide(T.code({
    title: 'Running the labs on three engines',
    blocks: [
      { title: 'Cypress: terminal', lang: 'text', lines: [
        '# browsers Cypress found here',
        'npx cypress info',
        '',
        H('npx cypress run --browser chrome'),
        H('npx cypress run --browser edge'),
        H('npx cypress run --browser firefox'),
        '',
        '# WebKit: experimental',
        '# in cypress.config.js:',
        'experimentalWebKitSupport: true'] },
      { title: 'playwright.config.js', lang: 'js', step: 1, lines: [
        'projects: [',
        "  { name: 'chromium',",
        H("    use: { ...devices['Desktop Chrome'] } },"),
        "  { name: 'firefox',",
        H("    use: { ...devices['Desktop Firefox'] } },"),
        "  { name: 'webkit',",
        H("    use: { ...devices['Desktop Safari'] } },"),
        '],',
        '// npx playwright install firefox webkit',
        '// npx playwright test --project=webkit'] }
    ],
    notes: { time: '2 min',
      say: 'Same tests, several browsers. In Cypress, you choose the browser per run. In Playwright, one config file lists a project per engine, and one command runs them all.',
      explain: 'Playwright runs every project by default; --project picks one. The devices presets set the engine plus a matching viewport and user agent. Cypress’s cypress info lists the browsers it detected on this machine; --browser picks one per run, so CI usually runs one job per browser.',
      demo: 'Optional: npx playwright install firefox webkit, then npx playwright test 01-login --project=firefox.',
      next: 'How each tool executes a test.' },
  }));

  Deck.slide(T.code({
    title: 'Demo checkpoint · Run the labs on three engines',
    subtitle: 'From the wallet-lab folder; the app can stay running',
    blocks: [
      { title: 'Terminal', lang: 'text', lines: [
        '# 1. install the two extra engines (once)',
        H('npx playwright install firefox webkit'),
        '',
        '# 2. one lab, one engine',
        H('npx playwright test 01-login --project=chromium'),
        '',
        '# 3. all labs, all three engines',
        H('npm run pw:engines'),
        '',
        '# 4. see the results per engine',
        H('npm run pw:report'),
        '',
        '# Cypress: pick the browser per run',
        H('npx cypress run --browser firefox')] },
    ],
    side: DOES([
      'Downloads Playwright’s Firefox and WebKit.',
      'Runs one file on Chromium only.',
      'Runs every lab on all three engines.',
      'The report groups results by engine.',
      'Cypress uses the Firefox installed on the machine.']),
    sideW: 460,
    notes: { time: '3 min', demo: 'Run step 2, then step 3, and open the report filtered by project. Point out that the same tests pass on all three engines.', say: 'One command runs every lab on Chromium, Firefox and WebKit.', explain: 'pw:engines uses playwright.engines.config.js, which reuses the lab config with three projects. The normal npm run test:pw stays on Chromium only, so it is quick. Rehearse once: the first install downloads several hundred megabytes.', next: 'How each tool executes a test.' },
  }));

  Deck.slide(T.diagram({
    title: 'Execution models side by side',
    svg: Dg.svg(1400, 480,
      TX(0, 28, 'Cypress', { size: 26, weight: 700, step: 1 }) +
      N({ x: 0, y: 50, w: 330, h: 150, label: 'Node process', sub: 'config · tasks · cy.request', icon: 'server', step: 1 }) +
      A(330, 125, 440, 125, { head: false, step: 1 }) +
      Dg.boundary(440, 45, 960, 170, { label: 'One browser', step: 1 }) +
      N({ x: 470, y: 80, w: 400, h: 110, label: 'Runner + your test', sub: 'command log, snapshots', icon: 'eye', step: 1 }) +
      A(870, 135, 960, 135, { step: 1 }) +
      N({ x: 960, y: 80, w: 410, h: 110, label: 'Wallet Lab', sub: 'app under test', icon: 'layout', kind: 'ok', step: 1 }) +
      TX(0, 290, 'Playwright', { size: 26, weight: 700, step: 2 }) +
      `<g data-step="2">` + chain([
        { label: 'Your test', sub: 'Node.js', icon: 'code', link: 'protocol' },
        { label: 'Browser', sub: 'Chromium · Firefox · WebKit', icon: 'globe' },
        { label: 'Context', sub: 'fresh per test', icon: 'lock', kind: 'data' },
        { label: 'Page', sub: 'Wallet Lab', icon: 'layout', kind: 'ok' },
      ], { w: 290, gap: 80, y: 310, h: 120, from: 2, reveal: false }) + `</g>`,
      { title: 'Cypress: Node process plus a browser running the runner, test and app. Playwright: Node test drives browser, context, page' }),
    notes: { time: '3 min',
      say: 'Top: Cypress puts the runner and your test in the same browser as the app, and keeps a Node process for config, tasks and requests. Bottom: Playwright’s test sits outside the browser and sends commands over a protocol. Each test gets a fresh browser context.',
      explain: 'Consequences: Playwright code is async and awaits every step; it can open several pages, contexts and browser engines from one test. Cypress code is synchronous-looking and queued; it can see and stub the app’s network from inside the browser, and its runner shows every step live.',
      misconception: '“Cypress has no Node process.” It does; your test code just runs in the browser.',
      next: 'What “auto-waiting” really means.' },
  }));

  Deck.slide(T.versus({
    title: 'Where does the test code live?',
    left: { title: 'Cypress', sub: 'inside the browser', icon: 'globe', kind: 'ai', items: ['Cypress bundles the spec into browser JavaScript', 'It loads it into an iframe next to the app', 'Same tab, same JavaScript world as the app', 'A Node process helps: proxy, tasks, files'] },
    right: { title: 'Playwright', sub: 'outside, in a Node.js process', icon: 'code', kind: 'data', items: ['The spec file runs in Node.js', 'Each call is sent to the browser as a message', 'The answer comes back to Node: you await it', 'The browser never sees your test code'] },
    statement: 'Cypress: the test lives in the browser.<br>Playwright: the test lives outside and drives the browser.', statementIcon: 'search',
    notes: { time: '2 min',
      say: 'The single question that explains most differences: where does your test code run? Playwright: in Node.js, outside the browser, like a remote control. Cypress: inside the browser, loaded as a script next to the app.',
      explain: 'When you run Cypress, its Node server bundles your .cy.js file (with webpack or a similar preprocessor) and serves it to the browser, where the runner executes it in a spec iframe. Playwright never sends your spec to the browser; only individual commands travel, and their results come back. The next slides show each architecture and the flow of a run.',
      ask: 'If the test runs inside the browser, what can it touch directly that a remote control cannot?',
      expect: 'The app’s window, DOM and storage, with no round trip.',
      next: 'Cypress first: running beside the app.' },
  }));

  Deck.slide(T.diagram({
    title: 'Cypress: running beside the app',
    svg: Dg.svg(1400, 500,
      Dg.boundary(0, 10, 1400, 350, { label: 'One browser tab: the Cypress runner', step: 1 }) +
      N({ x: 30, y: 60, w: 330, h: 270, label: 'Command log', sub: 'every step, live', icon: 'eye', step: 1 }) +
      Dg.boundary(390, 50, 980, 290, { label: 'Same tab, same JavaScript world', step: 2 }) +
      N({ x: 420, y: 110, w: 380, h: 200, label: 'Spec iframe', sub: 'your test code runs here', icon: 'code', kind: 'data', step: 2 }) +
      A(800, 210, 960, 210, { label: 'reaches in', step: 3 }) +
      N({ x: 960, y: 110, w: 380, h: 200, label: 'App iframe', sub: 'Wallet Lab, really running', icon: 'layout', kind: 'ok', step: 3 }) +
      TX(0, 410, '1. Your test is JavaScript loaded into the same tab as the app.', { size: 26, weight: 600, step: 4 }) +
      TX(0, 450, '2. It reads and clicks the app’s DOM directly: no protocol in between.', { size: 26, step: 5 }) +
      TX(0, 490, '3. The command log lists each step as it runs; hover one to see that moment.', { size: 26, step: 6 }),
      { title: 'Cypress runner in one browser tab: command log, a spec iframe with your test, and an app iframe with Wallet Lab' }),
    notes: { time: '2.5 min',
      say: 'Cypress loads your test into the browser, in the same tab as the app. Left, the command log. Right, two frames side by side: one runs your spec, the other runs Wallet Lab for real.',
      explain: 'Because the spec and the app share one tab, the test can read the app’s DOM, window and storage directly, with no messages going back and forth. Cypress first runs its actionability checks, then dispatches events like click from JavaScript in the page. The command log records each command with a DOM snapshot, which is why you can hover back in time.',
      ask: 'What is one thing a test inside the page can do that a remote control cannot?',
      expect: 'Read app state directly, for example window or storage, without a round trip.',
      misconception: '“Cypress drives the browser like Selenium.” It runs inside it.',
      next: 'But a browser cannot do everything: the Node side.' },
  }));

  Deck.slide(T.diagram({
    title: 'Cypress: the Node side',
    svg: Dg.svg(1400, 500,
      Dg.boundary(0, 10, 420, 340, { label: 'Browser tab', step: 1 }) +
      N({ x: 30, y: 60, w: 360, h: 120, label: 'App iframe', sub: 'fetch /api/payments', icon: 'layout', kind: 'ok', step: 1 }) +
      N({ x: 30, y: 205, w: 360, h: 120, label: 'Spec iframe', sub: 'cy.task · cy.request', icon: 'code', kind: 'data', step: 3 }) +
      Dg.boundary(500, 10, 520, 340, { label: 'Cypress Node process', step: 2 }) +
      N({ x: 530, y: 60, w: 460, h: 120, label: 'Proxy', sub: 'sees every request: cy.intercept', icon: 'decision', kind: 'ctl', step: 2 }) +
      N({ x: 530, y: 205, w: 460, h: 120, label: 'Tasks and plain HTTP', sub: 'what a browser cannot do', icon: 'server', step: 3 }) +
      A(390, 120, 530, 120, { step: 2 }) + A(990, 120, 1110, 120, { step: 2 }) +
      N({ x: 1110, y: 60, w: 290, h: 120, label: 'Wallet Lab server', icon: 'server', step: 2 }) +
      A(390, 265, 530, 265, { step: 3 }) + A(990, 265, 1110, 265, { step: 3 }) +
      N({ x: 1110, y: 205, w: 290, h: 120, label: 'Files, DB, APIs', icon: 'db', step: 3 }) +
      TX(0, 410, '1. Every request from the app passes the proxy, so a test can watch or stub it.', { size: 26, weight: 600, step: 4 }) +
      TX(0, 450, '2. cy.task runs Node code: read a file, seed a database.', { size: 26, step: 5 }) +
      TX(0, 490, '3. cy.request calls an API from Node: no page, no CORS.', { size: 26, step: 6 }),
      { title: 'Cypress Node process: a proxy between the app and its server, plus tasks and plain HTTP for the spec' }),
    notes: { time: '2 min',
      say: 'The second half of Cypress lives outside the browser, in a Node process. It does two jobs. It is a proxy: every request Wallet Lab makes goes through it on the way to the server. And it runs things a browser is not allowed to do.',
      explain: 'Because of the proxy, cy.intercept can see, wait for or replace any request, even ones the app sends before your test code runs. cy.task calls functions you define in cypress.config.js, which runs in Node: read files, reset a database. cy.request sends HTTP from Node, so the browser’s CORS rules do not apply; we use it in lab 06.',
      misconception: '“Cypress is only browser JavaScript.” The Node process is essential: proxy, tasks, files, config.',
      next: 'What happens when you run it.' },
  }));

  Deck.slide(T.diagram({
    title: 'Cypress flow: one test run',
    svg: Dg.svg(1400, 470,
      chain([
        { label: 'npx cypress run', sub: 'you start the run', icon: 'play' },
        { label: 'Node server starts', sub: 'reads cypress.config.js', icon: 'server' },
        { label: 'Bundle the spec', sub: 'into browser JavaScript', icon: 'file' },
        { label: 'Launch the browser', sub: 'traffic via the proxy', icon: 'globe', kind: 'data' },
      ], { w: 290, gap: 80, y: 20, h: 130, from: 1 }) +
      TX(0, 215, 'Then, inside the browser:', { size: 26, weight: 700, step: 5 }) +
      chain([
        { label: 'Runner page opens', sub: 'spec iframe + app iframe', icon: 'layout' },
        { label: 'Test body runs', sub: 'builds the queue', icon: 'code', kind: 'data' },
        { label: 'Commands run', sub: 'one by one, logged', icon: 'flow' },
        { label: 'Results to Node', sub: 'terminal, screenshots', icon: 'check', kind: 'ok' },
      ], { w: 290, gap: 80, y: 245, h: 130, from: 5 }) +
      TX(0, 440, 'The app must already be running: start it with npm start.', { size: 24, fill: '#4B5563', step: 9 }),
      { title: 'Cypress run: Node server, bundle spec, launch browser; in the browser: runner page, queue, commands, results back to Node' }),
    notes: { time: '2 min',
      say: 'Top row: the Node side gets ready. It reads cypress.config.js, bundles your spec file into JavaScript the browser can load, and launches the browser with its traffic going through the Cypress proxy. Bottom row: inside the browser, the runner page loads your spec in one iframe and Wallet Lab in another. Your test body runs once to build the queue, the runner executes each command and logs it, and results go back to Node for the terminal, screenshots and videos.',
      explain: 'This is why the spec file “lives in the browser”: it is literally served to the browser as a script. In cypress open, the same flow runs, but you pick the spec and watch it live. Cypress does not start your app; our labs use npm start first.',
      next: 'One command, step by step.' },
  }));

  Deck.slide(T.diagram({
    title: 'Cypress: one command, step by step',
    svg: Dg.svg(1400, 500,
      SEQ([
        { label: 'Your test body', sub: 'spec iframe', kind: 'data' },
        { label: 'Runner + queue', sub: 'same tab' },
        { label: 'Wallet Lab page', sub: 'app iframe', kind: 'ok' },
        { label: 'Cypress proxy', sub: 'Node process', kind: 'ctl' },
      ], [
        { from: 0, to: 1, text: 'queue: get, click, should' },
        { from: 1, to: 2, text: 'find Send money in the DOM' },
        { from: 1, to: 1, text: 'wait until actionable' },
        { from: 1, to: 2, text: 'dispatch click events (JS)' },
        { from: 2, to: 3, text: 'POST /api/payments' },
        { from: 3, to: 2, text: 'response (real or stubbed)', kind: 'res' },
        { from: 1, to: 2, text: 'should: retry until “sent”' },
        { from: 1, to: 1, text: 'log + snapshot, next command' },
      ], { h: 500, y0: 135, dy: 48 }),
      { title: 'Cypress click sequence: queue, runner finds and checks, JavaScript events, request through the proxy, retrying assertion' }),
    notes: { time: '2 min',
      say: 'The same click in Cypress. Your test body has already run and filled the queue. The runner takes each command: finds the button in the app’s DOM, waits until it can be clicked, and dispatches the click events with JavaScript. The app sends its payment request, which passes the Cypress proxy. The should assertion retries until the message says sent, and every step is logged with a snapshot.',
      explain: 'No messages cross a process boundary for the click itself: the runner and the app share the tab. The proxy step is where cy.intercept can watch or replace the response. Events are simulated in JavaScript, which matters only in rare cases.',
      next: 'Now Playwright’s architecture.' },
  }));

  Deck.slide(T.diagram({
    title: 'Playwright architecture',
    svg: Dg.svg(1400, 540,
      Dg.boundary(0, 10, 440, 400, { label: 'Node.js process (your laptop or CI)', step: 1 }) +
      N({ x: 25, y: 55, w: 390, h: 100, label: 'Test runner', sub: 'finds specs, workers, fixtures, report', icon: 'flow', step: 1 }) +
      N({ x: 25, y: 175, w: 390, h: 100, label: 'Your spec', sub: 'test() steps with await', icon: 'code', kind: 'data', step: 1 }) +
      N({ x: 25, y: 295, w: 390, h: 100, label: 'Playwright library', sub: 'turns calls into messages', icon: 'plug', step: 2 }) +
      A(415, 345, 570, 345, { label: 'protocol', step: 2, both: true }) +
      Dg.boundary(570, 10, 830, 400, { label: 'Browser process', step: 3 }) +
      N({ x: 595, y: 55, w: 780, h: 100, label: 'Engine: Chromium, Firefox or WebKit', sub: 'runs checks and real input', icon: 'globe', step: 3 }) +
      N({ x: 595, y: 175, w: 380, h: 220, label: 'Context A', sub: 'Page: Wallet Lab', icon: 'lock', kind: 'data', step: 4 }) +
      N({ x: 995, y: 175, w: 380, h: 220, label: 'Context B', sub: 'Page: another test', icon: 'lock', step: 4 }) +
      TX(0, 455, '1. Your test runs in Node.js, outside the browser.', { size: 26, weight: 600, step: 5 }) +
      TX(0, 495, '2. Each call travels as a message; the result travels back.', { size: 26, step: 6 }) +
      TX(0, 535, '3. Each test gets its own context: a private browser profile.', { size: 26, step: 7 }),
      { title: 'Playwright: a Node.js process with runner, spec and library talks over a protocol to a browser process holding isolated contexts' }),
    notes: { time: '3 min',
      say: 'Left, everything in Node.js: the test runner that finds your specs and manages workers, your spec, and the Playwright library. Right, the browser, a separate process. They talk over a protocol, like a remote control. Inside the browser, each test gets its own context with its own pages.',
      explain: 'For Chromium the protocol is the Chrome DevTools Protocol; for Firefox and WebKit, Playwright ships patched builds with their own protocols. The runner starts one browser per worker and reuses it; contexts are cheap, so each test gets a fresh one. Because the test is outside, it can drive several pages, contexts, origins and even engines in one test.',
      misconception: '“Playwright injects a script that clicks for you.” Clicks go through the browser’s own input pipeline.',
      next: 'What happens when you run it.' },
  }));

  Deck.slide(T.diagram({
    title: 'Playwright flow: one test run',
    svg: Dg.svg(1400, 470,
      chain([
        { label: 'npx playwright test', sub: 'you start the run', icon: 'play' },
        { label: 'Read the config', sub: 'baseURL, projects', icon: 'file' },
        { label: 'Start Wallet Lab', sub: 'webServer', icon: 'server' },
        { label: 'Launch the browser', sub: 'one per worker', icon: 'globe', kind: 'data' },
      ], { w: 290, gap: 80, y: 20, h: 130, from: 1 }) +
      TX(0, 215, 'Then, for each test:', { size: 26, weight: 700, step: 5 }) +
      chain([
        { label: 'New context, page', sub: 'clean storage', icon: 'lock', kind: 'data' },
        { label: 'Run the steps', sub: 'each await: a round trip', icon: 'code' },
        { label: 'Close the context', sub: 'trace kept on failure', icon: 'layers' },
        { label: 'HTML report', sub: 'npx playwright show-report', icon: 'check', kind: 'ok' },
      ], { w: 290, gap: 80, y: 245, h: 130, from: 5 }) +
      TX(0, 440, 'Tests in different workers run at the same time, each in its own context.', { size: 24, fill: '#4B5563', step: 9 }),
      { title: 'Playwright run: start, read config, start the app, launch the browser; per test: new context, run steps, close, then report' }),
    notes: { time: '2 min',
      say: 'Top row happens once per run: read the config, start Wallet Lab through webServer, launch a browser for each worker. Bottom row happens for every test: a fresh context and page, the steps, then the context is closed. At the end, the HTML report.',
      explain: 'Workers are separate Node processes, so tests run in parallel; that is why tests must not depend on each other. The trace and screenshot are written when the context closes, only for failing tests with our settings.',
      next: 'One command, step by step.' },
  }));

  Deck.slide(T.diagram({
    title: 'Playwright: one command, step by step',
    svg: Dg.svg(1400, 500,
      SEQ([
        { label: 'Your test', sub: 'Node.js', kind: 'data' },
        { label: 'Playwright library', sub: 'Node.js' },
        { label: 'Browser', sub: 'separate process', kind: 'ctl' },
        { label: 'Wallet Lab page', sub: 'in a context', kind: 'ok' },
      ], [
        { from: 0, to: 1, text: 'await click(Send money)' },
        { from: 1, to: 2, text: 'message: click this locator' },
        { from: 2, to: 2, text: 'find it, wait until actionable' },
        { from: 2, to: 3, text: 'real mouse events' },
        { from: 3, to: 3, text: 'app starts the payment' },
        { from: 2, to: 1, text: 'reply: done', kind: 'res' },
        { from: 1, to: 0, text: 'await resolves', kind: 'res' },
        { from: 0, to: 0, text: 'next line runs' },
      ], { h: 500, y0: 135, dy: 48 }),
      { title: 'Playwright click sequence: test, library, browser, page, and the reply back' }),
    notes: { time: '2 min',
      say: 'One click, followed across the four players. The test awaits. The library sends a message. The browser finds the button and waits until it can be clicked, then sends real mouse events to the page. The reply travels back, the await finishes, and only then does the next line run.',
      explain: 'Actionability checks run inside the browser: attached, visible, stable, enabled, receives events. The input events are trusted, exactly as if a person clicked. Every await in a Playwright test is one such round trip.',
      next: 'A word we keep using: context.' },
  }));

  Deck.slide(T.diagram({
    title: 'What is a browser context?',
    svg: Dg.svg(1400, 500,
      Dg.boundary(0, 10, 1400, 330, { label: 'One browser process (started once)', step: 1 }) +
      Dg.boundary(30, 60, 650, 260, { label: 'Context A: test 1', step: 2 }) +
      N({ x: 60, y: 110, w: 290, h: 180, label: 'Its own storage', sub: 'cookies, sessionStorage', icon: 'lock', kind: 'data', step: 2 }) +
      N({ x: 370, y: 110, w: 280, h: 180, label: 'Its pages (tabs)', sub: 'Wallet Lab', icon: 'layout', step: 2 }) +
      Dg.boundary(720, 60, 650, 260, { label: 'Context B: test 2', step: 3 }) +
      N({ x: 750, y: 110, w: 290, h: 180, label: 'Its own storage', sub: 'empty at the start', icon: 'lock', kind: 'data', step: 3 }) +
      N({ x: 1060, y: 110, w: 280, h: 180, label: 'Its pages (tabs)', sub: 'signs in again', icon: 'layout', step: 3 }) +
      TX(0, 395, 'A context is a private browser profile, like a new incognito window.', { size: 26, weight: 600, step: 4 }) +
      TX(0, 440, 'It takes milliseconds to create, so every test gets a new one.', { size: 26, step: 5 }) +
      TX(0, 485, 'Closing it throws away its cookies, storage and tabs.', { size: 26, step: 6 }),
      { title: 'One browser process holds isolated contexts; each context has its own storage and its own pages' }),
    notes: { time: '2 min',
      say: 'The word context will come up all day, so here is what it means. One browser process is started once. Inside it, Playwright opens a context for each test. A context is a private profile: its own cookies, its own local and session storage, its own cache and permissions, and its own tabs, called pages.',
      explain: 'Think of an incognito window: it shares the browser program, but nothing you do there leaks into your normal window. Creating a new browser process is slow; creating a context is fast. So Playwright gives each test a fresh context through the context and page fixtures, and closes it when the test ends. Cypress reaches a similar result differently: with testIsolation on, it clears cookies, storage and the page between tests in the same browser.',
      ask: 'In Wallet Lab the sign-in lives in sessionStorage. What does test 2 see when it opens the dashboard?',
      expect: 'An empty storage, so the dashboard sends it to /login. Each test signs in.',
      misconception: '“Same browser means shared state.” Tests share the process, not the context.',
      next: 'Both journeys side by side.' },
  }));

  Deck.slide(T.diagram({
    title: 'One click, two journeys',
    svg: Dg.svg(1400, 450,
      TX(0, 28, 'Cypress', { size: 26, weight: 700, step: 1 }) +
      `<g data-step="1">` + chain([
        { label: 'cy.click()', sub: 'queued earlier' },
        { label: 'Runner dequeues', sub: 'in the browser', kind: 'ctl' },
        { label: 'Actionability', sub: 'in the page', kind: 'data' },
        { label: 'DOM events', sub: 'dispatched by JS' },
        { label: 'Next command', sub: 'from the queue', kind: 'ok' },
      ], { w: 230, gap: 62, y: 45, h: 110, from: 1, reveal: false }) + `</g>` +
      TX(0, 248, 'Playwright', { size: 26, weight: 700, step: 2 }) +
      `<g data-step="2">` + chain([
        { label: 'await click()', sub: 'in Node.js' },
        { label: 'Message', sub: 'over the protocol', kind: 'ctl' },
        { label: 'Actionability', sub: 'in the browser', kind: 'data' },
        { label: 'Real input', sub: 'trusted event' },
        { label: 'Reply', sub: 'next line runs', kind: 'ok' },
      ], { w: 230, gap: 62, y: 265, h: 110, from: 2, reveal: false }) + `</g>` +
      TX(0, 430, 'Same goal, same checks before acting, different place where it happens.', { size: 24, weight: 600, step: 3 }),
      { title: 'Playwright click: Node, protocol, browser checks, real input, reply. Cypress click: queue, runner, checks, JavaScript events, next command' }),
    notes: { time: '3 min',
      say: 'Top: Cypress. The command was queued when the test function ran; the runner takes it, checks it in the page, dispatches the events with JavaScript, then moves to the next command. Bottom: Playwright. The click is awaited in Node, sent as a message, checked by the browser, performed as real input, and the reply lets the next line run.',
      explain: 'Both wait for the element to be visible, stable, enabled and not covered. The visible difference: Playwright events are trusted (event.isTrusted is true); Cypress events are simulated, which matters only for rare cases such as native file pickers or some hover menus (plugins add native events if needed).',
      next: 'What these two models mean for you.' },
  }));

  Deck.slide(T.code({
    title: 'Code style · Cypress: the command queue',
    blocks: [
      { title: 'Read the balance, then decide', lang: 'js', lines: [
        "cy.get('[data-cy=balance]')",
        "  .invoke('text')",
        H('  .then(text => {'),
        H("    if (text.includes('25,000')) {"),
        H("      cy.log('Starting balance is correct');"),
        '    }',
        '  });',
        '',
        { t: '// const t = cy.get(…)  ✗ not the element', cls: 'bad' }] },
    ],
    side: DOES([
      'cy.get queues a command: find the balance.',
      ".invoke('text') queues another: read its text.",
      'The test body only builds the queue; Cypress runs it after.',
      '.then() receives the text once those commands have run.']) +
      T.callout('warn', 'Use the value inside .then()', 'const t = cy.get(…) gives a chainer.<br>It is not the element or its text.', 5),
    sideW: 460,
    notes: { time: '2 min',
      say: 'Beside the app, Cypress first reads your whole test and builds a queue of commands, then runs them one by one. So a value only exists when its command has run, and that is inside the .then() callback.',
      explain: 'Cypress commands are not promises and must not be awaited. For straight chains of checks, this is shorter: cy.get(…).should(…). When you need a value, use .then() or an alias.',
      misconception: '“const x = cy.get(…) gives me the element.” It gives a chainer, not the element.',
      next: 'The same read in Playwright.' },
  }));

  Deck.slide(T.code({
    title: 'Code style · Playwright: ordinary async code',
    blocks: [
      { title: 'Read the balance, then decide', lang: 'js', lines: [
        H('const text = await page'),
        H("  .getByTestId('balance')"),
        H('  .textContent();'),
        '',
        "if (text.includes('25,000')) {",
        "  console.log('Starting balance is correct');",
        '}'] },
    ],
    side: DOES([
      "getByTestId('balance') points at the balance element.",
      'textContent() asks the browser for its text.',
      'await waits for the answer and stores it in text.',
      'text is a normal string: use it in if, loops, variables.']) +
      T.callout('ok', 'Why it matters', 'Reads like everyday JavaScript.<br>Easy when a test needs real logic.', 5),
    sideW: 460,
    notes: { time: '1.5 min',
      say: 'Outside the browser, Playwright code is ordinary async JavaScript. Each await sends a request to the browser and waits for the reply. The value lands in a variable, and from then on it is just a string.',
      explain: 'Because values come back to Node.js, you can branch, loop, compute and log with plain JavaScript. In real tests prefer a web-first assertion such as toHaveText, which retries; textContent reads once.',
      misconception: '“await makes Playwright slow.” Each await is a small round trip; the waiting is for the browser, not for await itself.',
      next: 'Tabs and windows.' },
  }));

  Deck.slide(T.code({
    title: 'Tabs and windows · Cypress: one tab, check the intent',
    blocks: [
      { title: 'Open the receipt: check where it goes', lang: 'js', lines: [
        H('cy.window().then(win => {'),
        H("  cy.stub(win, 'open').as('open');"),
        '});',
        "cy.contains('Receipt').click();",
        H("cy.get('@open')"),
        "  .should('have.been.calledWith', '/receipt');",
        '',
        "cy.visit('/receipt');  // then check it here"] },
    ],
    side: DOES([
      'Replace the app’s window.open with a stub.',
      'Click Receipt: the app calls the stub, no tab opens.',
      'Assert the stub was called with /receipt.',
      'Visit /receipt in the same tab and check the page.']) +
      T.callout('rule', 'Why this way', 'Cypress lives in one tab.<br>It tests the intent, then the destination.', 5),
    sideW: 460,
    notes: { time: '2 min',
      say: 'Cypress lives in one tab, so the usual pattern is: stub window.open, check the URL it was called with, then visit that URL in the same tab.',
      explain: 'Links with target="_blank" are handled similarly: assert the href, or remove the target attribute and click. This is an illustration; Wallet Lab has no new tabs.',
      misconception: '“Cypress cannot test anything with tabs.” It tests the intent and the destination, one tab at a time.',
      next: 'The same in Playwright.' },
  }));

  Deck.slide(T.code({
    title: 'Tabs and windows · Playwright: a real second page',
    blocks: [
      { title: 'Open the receipt in a new tab', lang: 'js', lines: [
        H('const popupPromise ='),
        H("  page.waitForEvent('popup');"),
        "await page.getByText('Receipt').click();",
        H('const popup = await popupPromise;'),
        '',
        "await expect(popup.getByRole('heading'))",
        "  .toHaveText('Receipt');"] },
    ],
    side: DOES([
      'Start listening for a new tab before the click.',
      'Click the link that opens the receipt.',
      'popup is the new tab: a second page object.',
      'Assert on it exactly as on the first page.']) +
      T.callout('rule', 'Why it works', 'Playwright drives the browser from outside.<br>It can see every tab.', 5),
    sideW: 460,
    notes: { time: '1.5 min',
      say: 'Playwright controls the browser from outside, so a new tab is just another page object. Start waiting for the popup first, then click, so you do not miss it.',
      explain: 'Wallet Lab has no new tabs; this is an illustration. Playwright can also open extra contexts in one test, for example two users chatting.',
      next: 'Other origins.' },
  }));

  Deck.slide(T.code({
    title: 'Other origins · Cypress: wrap them in cy.origin',
    blocks: [
      { title: 'Wallet Lab, then a payment gateway', lang: 'js', lines: [
        "cy.visit('/');",
        '// …the app sends the user to a gateway:',
        H("cy.origin('https://pay.example.test', () => {"),
        H("  cy.contains('h1', 'Confirm payment');"),
        '});',
        '',
        '// values go in with args:',
        "cy.origin('https://pay.example.test',",
        "  { args: { amount: '1,500' } }, ({ amount }) => {",
        '    cy.contains(amount);',
        '  });'] },
    ],
    side: DOES([
      'Start on Wallet Lab.',
      'cy.origin opens a block for the other site.',
      'Commands for that site go inside the block.',
      'Variables do not cross in: pass them with args.']) +
      T.callout('rule', 'Why', 'The test runs inside the page of one origin.<br>Another site needs its own block.', 5),
    sideW: 460,
    notes: { time: '1.5 min',
      say: 'Cypress runs inside the page, and browsers keep origins apart. So commands for another origin go inside a cy.origin block.',
      explain: 'The callback is sent to the other origin, so it cannot see variables from the outer test by closure; pass them with the args option. Wallet Lab stays on one origin; this is an illustration.',
      next: 'The same in Playwright.' },
  }));
  Deck.slide(T.code({
    title: 'Other origins · Playwright: just navigate',
    blocks: [
      { title: 'Wallet Lab, then a payment gateway', lang: 'js', lines: [
        "await page.goto('http://127.0.0.1:3000/');",
        '// …the app sends the user to a gateway:',
        H("await page.goto('https://pay.example.test/');"),
        "await expect(page.getByRole('heading'))",
        "  .toHaveText('Confirm payment');"] },
    ],
    side: DOES([
      'Start on Wallet Lab.',
      'Move to a different site: a payment gateway.',
      'Same page object, same commands, no extra setup.']) +
      T.callout('ok', 'Origin', 'Scheme + host + port.<br>127.0.0.1:3000 and pay.example.test differ.', 4),
    sideW: 460,
    notes: { time: '1 min',
      say: 'Real journeys can leave your site: a payment gateway, a sign-in provider. Playwright is outside the browser, so it simply navigates.',
      explain: 'Wallet Lab stays on one origin; this is an illustration.',
      next: 'Reaching into the app.' },
  }));

  Deck.slide(T.code({
    title: 'Crossing the boundary: read the sign-in',
    subtitle: 'Illustration, not a lab file',
    blocks: [
      { title: 'Cypress: the test is already there', lang: 'js', lines: [
        '// the test lives in the browser',
        '// and can touch the app window',
        H('cy.window().then(win => {'),
        '  const user = JSON.parse(',
        "    win.sessionStorage.getItem('walletUser'));",
        "  expect(user.name).to.eq('Asha');",
        '});'] },
      { title: 'Playwright: code sent into the page', lang: 'js', step: 1, lines: [
        '// runs in the page; the result',
        '// is copied back to Node.js',
        H('const user = await page.evaluate(() =>'),
        '  JSON.parse(',
        "    sessionStorage.getItem('walletUser')));",
        "expect(user.name).toBe('Asha');"] }
    ],
    notes: { time: '2 min',
      say: 'Same check, two models. Cypress yields the app’s real window object, because the test already runs beside it. Playwright serialises the function, runs it in the page, and copies the result back; the function cannot see variables from your test unless you pass them as an argument.',
      explain: 'Prefer checking what users see over reading storage. This slide is here to make the architecture concrete, not as a pattern for every test.',
      misconception: '“page.evaluate runs in Node.” It runs in the browser; only the return value comes back.',
      next: 'Three kinds of waiting.' },
  }));

  Deck.slide(T.diagram({
    title: 'Network control: where the hook sits',
    svg: Dg.svg(1400, 440,
      TX(0, 28, 'Cypress', { size: 26, weight: 700, step: 1 }) +
      `<g data-step="1">` + chain([{ label: 'Page fetch', icon: 'layout' }, { label: 'Proxy in Node', sub: 'cy.intercept', icon: 'decision', kind: 'ctl' }, { label: 'Server or stub', icon: 'server', kind: 'ok' }],
        { w: 400, gap: 100, y: 45, h: 110, from: 1, reveal: false }) + `</g>` +
      TX(0, 238, 'Playwright', { size: 26, weight: 700, step: 2 }) +
      `<g data-step="2">` + chain([{ label: 'Page fetch', icon: 'layout' }, { label: 'Route in the browser', sub: 'page.route', icon: 'decision', kind: 'ctl' }, { label: 'Server or mock', icon: 'server', kind: 'ok' }],
        { w: 400, gap: 100, y: 255, h: 110, from: 2, reveal: false }) + `</g>` +
      TX(0, 425, 'Same power: watch, wait for, or replace any request the page makes.', { size: 24, weight: 600, step: 3 }),
      { title: 'Cypress routes requests through its Node proxy; Playwright routes them inside the browser' }),
    notes: { time: '2 min',
      say: 'Both tools can stand between the page and the server. Playwright hooks the request inside the browser it controls; Cypress hooks it in its Node proxy, which all page traffic passes through.',
      explain: 'For you as a tester the result is the same: observe a request, wait for it, check its body, or answer it with a mock. Labs 07 in both tools do exactly that.',
      next: 'Debugging feedback.' },
  }));

  Deck.slide(T.versus({
    title: 'Feedback while you debug',
    left: { title: 'Cypress', sub: 'evidence during the run', icon: 'globe', kind: 'ai', items: ['Live runner beside the app', 'Hover a command to time-travel', 'Browser DevTools on the real app'] },
    right: { title: 'Playwright', sub: 'evidence after the run', icon: 'code', kind: 'data', items: ['UI mode: watch and re-run', 'Trace: every step, DOM, network', 'HTML report for the whole run'] },
    statement: 'Both show what the page looked like at each step.', statementIcon: 'eye',
    notes: { time: '1.5 min',
      say: 'Running beside the app, Cypress shows every command live and lets you hover back in time. Driving from outside, Playwright records a trace you open after the run, and UI mode gives a similar watch-and-time-travel view while writing tests.',
      explain: 'Modules 3 and 5 demo both toolboxes on the same failing test.',
      next: 'Three kinds of waiting.' },
  }));
  Deck.slide(T.diagram({
    title: 'Three kinds of waiting',
    svg: Dg.svg(1400, 500,
      TX(0, 40, '1 · Actionability', { size: 26, weight: 700, step: 1 }) +
      N({ x: 0, y: 60, w: 560, h: 90, label: 'visible · stable · enabled · receives events', step: 1 }) +
      A(560, 105, 680, 105, { step: 1 }) + N({ x: 680, y: 60, w: 260, h: 90, label: 'act once', kind: 'ok', step: 1 }) +
      TX(0, 210, '2 · Assertion / query retry', { size: 26, weight: 700, step: 2 }) +
      N({ x: 0, y: 230, w: 560, h: 90, label: 're-check the condition until timeout', kind: 'data', step: 2 }) +
      A(560, 275, 680, 275, { step: 2 }) + N({ x: 680, y: 230, w: 260, h: 90, label: 'pass or fail', kind: 'ok', step: 2 }) +
      TX(0, 380, '3 · Test retry', { size: 26, weight: 700, step: 3 }) +
      N({ x: 0, y: 400, w: 940, h: 90, label: 'whole test runs again after a failure', kind: 'ctl', step: 3 }) +
      TX(990, 430, 'Can hide real defects.', { size: 24, fill: '#965B0B', weight: 600, step: 4 }) +
      TX(990, 466, 'Both lab configs: retries 0.', { size: 24, step: 4 }),
      { title: 'Actionability before an action, assertion retry after it, test retry after a failure' }),
    notes: { time: '2 min',
      say: 'Three different mechanisms that people lump together as “waiting”. One lane per click.',
      explain: 'Actionability: before clicking Send money, the tool waits until the button can take the click. Assertion retry: after clicking, it re-checks “status contains sent” until it passes or times out (Playwright expect 5 s, Cypress 4 s by default). Test retry: the runner re-runs a failed test from the start. The first two are designed-in synchronisation; the third is a safety net.',
      misconception: '“Auto-waiting means I never think about timing.” You still choose what outcome to wait for, and how long.',
      next: 'Where these tools are used.' },
  }));

  Deck.slide(T.diagram({
    title: 'Actionability: checks before every action',
    svg: Dg.svg(1400, 440,
      chain([
        { label: 'Attached', sub: 'in the DOM', icon: 'code' },
        { label: 'Visible', sub: 'has size, not hidden', icon: 'eye' },
        { label: 'Stable', sub: 'not animating', icon: 'clock' },
        { label: 'Enabled', sub: 'not disabled', icon: 'check', kind: 'data' },
      ], { w: 290, gap: 80, y: 20, h: 130, from: 1 }) +
      N({ x: 0, y: 200, w: 660, h: 100, label: 'Receives events', sub: 'not covered by another element', icon: 'tap', step: 5 }) +
      A(660, 250, 740, 250, { step: 6 }) +
      N({ x: 740, y: 200, w: 660, h: 100, label: 'Then act, once', sub: 'or fail with the reason after the timeout', kind: 'ok', step: 6 }) +
      TX(0, 370, 'Wallet Lab: Send money is disabled while a payment is processing.', { size: 26, step: 7 }) +
      TX(0, 415, 'A second click waits until it is enabled again, or fails clearly.', { size: 26, weight: 600, step: 8 }),
      { title: 'Before acting: attached, visible, stable, enabled, receives events; then act once' }),
    notes: { time: '2 min',
      say: 'Before every click or fill, both tools run a set of checks. Is the element in the DOM, visible, not moving, enabled, and not covered by something else? Only then do they act. If the checks never pass, the test fails with the reason.',
      explain: 'This is the first kind of waiting from the previous slide. Playwright documents the exact checks per action; Cypress runs similar checks and scrolls the element into view. force: true skips them, which is almost always hiding a real problem.',
      misconception: '“Auto-waiting means the tool waits for the page to be done.” It waits for one element to be ready for one action.',
      next: 'The second kind: assertions that retry.' },
  }));

  Deck.slide(T.diagram({
    title: 'Retrying assertions: check until true',
    svg: Dg.svg(1400, 440,
      A(20, 120, 1380, 120, { kind: 'tel' }) + TX(1380, 160, 'time', { anchor: 'end', size: 22, fill: '#4B5563' }) +
      Dg.badge(120, 120, 1, { step: 1 }) + TX(120, 75, '0.0 s', { anchor: 'middle', size: 22, step: 1 }) + TX(120, 175, '“Processing…”', { anchor: 'middle', size: 22, step: 1 }) + TX(120, 205, 'retry', { anchor: 'middle', size: 20, fill: '#B45309', step: 1 }) +
      Dg.badge(420, 120, 2, { step: 2 }) + TX(420, 75, '0.5 s', { anchor: 'middle', size: 22, step: 2 }) + TX(420, 175, '“Processing…”', { anchor: 'middle', size: 22, step: 2 }) + TX(420, 205, 'retry', { anchor: 'middle', size: 20, fill: '#B45309', step: 2 }) +
      Dg.badge(720, 120, 3, { step: 3 }) + TX(720, 75, '1.0 s', { anchor: 'middle', size: 22, step: 3 }) + TX(720, 175, '“Processing…”', { anchor: 'middle', size: 22, step: 3 }) + TX(720, 205, 'retry', { anchor: 'middle', size: 20, fill: '#B45309', step: 3 }) +
      Dg.badge(1100, 120, 4, { step: 4 }) + TX(1100, 75, '2.1 s', { anchor: 'middle', size: 22, step: 4 }) + TX(1100, 175, '“₹1,500.00 sent…”', { anchor: 'middle', size: 22, step: 4 }) + TX(1100, 205, 'pass', { anchor: 'middle', size: 20, fill: '#15803D', step: 4 }) +
      TX(0, 300, 'The assertion re-checks the page until it passes, or the timeout ends.', { size: 26, weight: 600, step: 5 }) +
      TX(0, 345, 'Cypress: .should() retries the query and the check for 4 s.', { size: 26, step: 6 }) +
      TX(0, 390, 'Playwright: expect(locator) retries for 5 s by default.', { size: 26, step: 7 }),
      { title: 'A retrying assertion checks the status repeatedly until the success message appears at about 2 seconds' }),
    notes: { time: '2 min',
      say: 'After clicking Send money, the status says Processing for about two seconds. The assertion does not fail on the first look: it keeps checking until the success text appears, then passes. If it never appears, it fails after the timeout, with what it last saw.',
      explain: 'The exact retry interval is an implementation detail; what matters is that the check repeats. This is why tests should assert the final outcome rather than wait a fixed time. Give one assertion a longer timeout when a step is genuinely slow.',
      misconception: '“Retrying assertions hide bugs.” They wait for the expected state; if it never comes, they fail.',
      next: 'Where these tools are used.' },
  }));

  Deck.slide(T.groups({
    title: 'Typical use cases',
    groups: [
      { h: 'UI journeys', icon: 'tap', items: ['Sign in, landing page', 'Forms and validation', 'Critical paths: pay, order'] },
      { h: 'API and network', icon: 'plug', items: ['Check API responses', 'Mock slow or failing services', 'Set up data quickly'] },
      { h: 'Regression in CI', icon: 'flow', items: ['Headless on every change', 'Reports, traces, screenshots', 'Fast feedback on PRs'] },
    ],
    caption: 'Keep detailed rules in unit and API tests.<br>Keep UI tests for what users do.',
    notes: { time: '2 min',
      say: 'One column per click. Today’s labs cover all three.',
      explain: 'Both tools also offer component testing, which we do not cover. A UI test is the slowest layer: use it for journeys and visible behaviour, and push detailed calculations down to unit or API tests.',
      next: 'Module 2: Playwright.' },
  }));

  /* ============================================================ 2 · CYPRESS CORE */
  Deck.chapter({ title: 'Cypress: core concepts and UI demo', num: 2 });

  /* Modules 4–5 helpers. cyWhy: a side callout in the DOES style, one numbered point per click, with its own label.
     cyCode: a code slide whose side panel explains the code (DOES). */
  const cyWhy = (items, o = {}) => `<div class="callout rule"><div class="label">${o.label || 'What the code does'}</div>` +
    items.map((t, i) => `<p data-step="${(o.from || 1) + i}" style="font-size:22px;line-height:1.4;margin:0 0 12px"><b>${i + 1}.</b> ${t}</p>`).join('') + `</div>`;
  const cyCode = (o) => T.code(Object.assign({ sideW: 520, side: DOES(o.points, o.from || 1) }, o));

  /* Demo checkpoint: the exact commands to run a lab, one per line, and what to expect. */
  const cyDemo = (o) => T.code({
    title: 'Demo checkpoint · ' + o.name, subtitle: o.sub || 'Run it now',
    blocks: [{ title: 'Terminal', lang: 'text', lines: o.cmds }],
    side: T.callout('ok', 'Expect', o.expect.join('<br>')) + (o.watch ? T.callout('rule', 'Watch for', o.watch.join('<br>'), 1) : ''),
    sideW: 480, notes: o.notes,
  });

  Deck.slide(T.opener({ question: 'Same app, same labs. What changes when the test runs inside the browser?',
    notes: { time: '30 s', say: 'Module 1 showed where Cypress runs: inside the browser, beside the app. Now we learn to write tests with it, one idea at a time, and then run five labs that Playwright repeats after the break: sign in, locators, send money, validation, waiting.', next: 'What Cypress is.' } }));

  Deck.slide(T.bulletsSlide({
    title: 'What Cypress is',
    items: [
      { t: 'A test runner that lives in the browser', sub: 'spec and app share one tab (module 1)', em: 'globe' },
      { t: 'Mocha and Chai, bundled', sub: 'describe, it, expect: nothing to wire up', em: 'check' },
      { t: 'JavaScript and TypeScript only', sub: 'no Python, Java or .NET bindings', em: 'code' },
      { t: 'Free and open source', sub: 'the App is MIT licensed; Cloud is paid', em: 'book' },
      { t: 'Chrome family, Firefox, Electron', sub: 'WebKit is experimental', em: 'layers' },
    ],
    notes: { time: '1.5 min',
      say: 'Cypress is one product: the runner, the assertion library and the interactive App come together. You install one package and you can write a test.',
      explain: 'Electron ships inside Cypress, so a run works even with no browser installed. Chrome, Edge, Chromium and Firefox are used if present. WebKit needs experimentalWebKitSupport and the playwright-webkit package. Cypress 16 (September 2026) turned on HTTP/2 for Chrome-family browsers.',
      misconception: '“Cypress is a Selenium wrapper.” It has no WebDriver at all; it runs in the page.',
      next: 'The four stages of work.' },
  }));

  Deck.slide(T.groups({
    title: 'The Cypress workflow: create, run, debug, improve',
    groups: [
      { h: 'Create', icon: 'code', items: ['Write specs, watch them run', 'Studio: record clicks into code', 'cy.prompt: plain-language steps'] },
      { h: 'Run', icon: 'play', items: ['cy:open while writing', 'cypress run in CI', 'Cloud: parallel, failed first'] },
      { h: 'Debug', icon: 'search', items: ['Command Log, time travel', 'Screenshots in run mode', 'Cloud: Test Replay'] },
      { h: 'Improve', icon: 'flow', items: ['Cloud: flake detection', 'Cloud: UI Coverage', 'Cloud: accessibility checks'] },
    ],
    caption: 'Today: the free, open-source App.<br>Items marked Cloud are paid services.',
    notes: { time: '2 min',
      say: 'This is how cypress.io presents its product: create, run, debug, improve. One column per click. This module covers create and run; module 3 covers debug.',
      explain: 'Studio records your clicks in the runner and writes editable test code. cy.prompt turns plain-language steps into actions; it is in beta, so check docs.cypress.io/api/commands/prompt for its current status and requirements. Cloud adds parallel runs, Test Replay, flake detection, UI Coverage and accessibility reports. None is needed for the labs.',
      misconception: '“Cypress needs Cloud.” The App and cypress run are free and open source; Cloud is optional.',
      next: 'Create: install Cypress.' },
  }));

  /* ---------- Create: install, structure, scripts ---------- */
  Deck.slide(cyCode({
    title: 'Install Cypress in a project',
    blocks: [
      { title: 'Terminal', lang: 'text', lines: [
        'npm install --save-dev cypress', '',
        '# check the binary once',
        H('npx cypress verify'), '',
        '# first open: choose E2E Testing',
        'npx cypress open', '',
        '# it writes for you:',
        'cypress.config.js',
        'cypress/e2e/',
        'cypress/fixtures/example.json',
        'cypress/support/e2e.js'] },
    ],
    points: [
      'npm installs the cypress package',
      'A postinstall step downloads the App',
      'verify proves the App can start',
      'First open scaffolds config and folders',
      'Wallet Lab already has these files',
    ],
    notes: { time: '2 min',
      say: 'One dev dependency. When npm installs it, Cypress downloads its desktop App, a few hundred megabytes, into a cache in your home folder. verify starts it once to prove it works.',
      explain: 'The cache is shared by every project on the machine, per version. Behind a corporate proxy, set HTTP_PROXY before npm install, or point CYPRESS_INSTALL_BINARY at an internal mirror. On the first cypress open, the Launchpad offers to scaffold the config, support file and an example fixture.',
      misconception: '“npm install is enough.” If the binary download was blocked, cypress verify fails: check it before the training day.',
      next: 'Where the files live in Wallet Lab.' },
  }));

  Deck.slide(cyCode({
    title: 'Wallet Lab: where the Cypress files live',
    blocks: [
      { title: 'wallet-lab/', lang: 'text', lines: [
        'app/              index.html, login.html',
        'server.js         npm start',
        H('cypress.config.js'),
        'cypress.defect.config.js',
        'cypress/',
        H('  e2e/            01-login.cy.js … 07'),
        '  fixtures/       payment-success.json',
        '  defects/        balance-defect.cy.js',
        'playwright/       module 4',
        'package.json'] },
    ],
    points: [
      'Same app for both tools',
      'Specs end in .cy.js',
      'fixtures/ holds stub data for lab 07',
      'The red demo lives apart in defects/',
      'No support/ folder: supportFile is off',
    ],
    notes: { time: '1.5 min',
      say: 'One repository for both tools. The Cypress folders sit beside the Playwright ones, and both test the same app on port 3000.',
      explain: 'Lab numbers match across tools, so 03-send-money.cy.js and 03-send-money.spec.js prove the same thing. Most real projects keep a cypress/support/e2e.js for global setup and custom commands; Wallet Lab turns it off so every line a test runs is visible in the spec.',
      next: 'The commands we type.' },
  }));

  Deck.slide(cyCode({
    title: 'npm scripts: the Cypress commands we use',
    blocks: [
      { title: 'package.json (scripts, wrapped)', lang: 'js', lines: [
        '"start": "node server.js",', '',
        H('"cy:open":'),
        '  "cypress open --e2e",', '',
        H('"test:cy":'),
        '  "cypress run --e2e --browser electron",', '',
        '"cy:defect":',
        '  "cypress run --e2e --browser electron',
        '   --config-file cypress.defect.config.js"'] },
    ],
    points: [
      'start: Wallet Lab on port 3000',
      'cy:open: the interactive App',
      'test:cy: every spec, headless',
      'cy:defect: only the red demo',
      'npm start first, in its own terminal',
    ],
    notes: { time: '1.5 min',
      say: 'Four scripts. Two terminals: one runs npm start and stays open, the other runs Cypress.',
      explain: '--e2e skips the choice between end-to-end and component testing. --browser electron uses the browser bundled with Cypress, so the run behaves the same on every machine. Teams often add start-server-and-test to start the app, wait for the port and then run Cypress in one command.',
      misconception: '“Cypress starts the app for me.” It does not: without npm start, cy.visit fails to connect.',
      next: 'Open mode, step by step.' },
  }));

  Deck.slide(cyDemo({
    name: 'Setup, once', sub: 'Before the first Cypress lab',
    cmds: [
        '# terminal 1',
        'cd ~/playwright-cypress-webinar/wallet-lab',
        'npm install',
        H('npx cypress verify'),
        H('npm start'),
        '',
        '# terminal 2',
        'cd ~/playwright-cypress-webinar/wallet-lab',
        H('npm run cy:open')],
    expect: ['verify: “Verified Cypress!”', 'npm start: Wallet Lab ready', 'http://127.0.0.1:3000', 'Runner lists 7 specs'],
    
    notes: { time: '1.5 min',
      say: 'Do this once before the labs. Two terminals: the first installs, verifies and starts the app; the second opens Cypress.',
      explain: 'npm install is only needed once per machine. If verify fails, the Cypress App download was blocked: run npx cypress install, or set the proxy variables first. Leave terminal 1 open for the whole module.',
      next: 'What open mode shows.' },
  }));

  Deck.slide(T.process({
    title: 'cypress open: from launch to a running spec',
    steps: [
      { h: 'Launchpad', d: 'pick the project, if asked', icon: 'app' },
      { h: 'E2E Testing', d: 'skipped by --e2e', icon: 'globe' },
      { h: 'Choose a browser', d: 'Electron, Chrome, Firefox…', icon: 'layout' },
      { h: 'Spec list', d: 'every file in specPattern', icon: 'file', kind: 'data' },
      { h: 'Runner', d: 'log on the left, app on the right', icon: 'play', kind: 'ok' },
    ],
    side: T.callout('rule', 'Watch mode', 'Save the spec file.<br>The runner re-runs it at once.'),
    sideW: 480,
    notes: { time: '1.5 min',
      say: 'Open mode is for writing tests. You pick a browser, pick a spec, and the runner shows the Command Log beside the live app.',
      explain: 'The runner watches the spec file: every save re-runs it, which makes writing a test a tight loop. Open mode keeps the browser open after the run, so you can hover commands and inspect the DOM. It does not save screenshots on failure; run mode does.',
      demo: 'npm start in one terminal; npm run cy:open in another; choose Electron; click 01-login.cy.js.',
      next: 'Run mode, for terminals and CI.' },
  }));

  Deck.slide(T.bulletsSlide({
    title: 'cypress run: headless, for terminals and CI',
    items: [
      { t: 'Runs every spec in specPattern', sub: 'or only the ones passed with --spec', em: 'flow' },
      { t: 'Headless by default', sub: 'Electron unless you pass --browser', em: 'eye' },
      { t: 'A summary table per spec', sub: 'passing, failing, pending, duration', em: 'log' },
      { t: 'Screenshot on every failure', sub: 'cypress/screenshots/<spec>/', em: 'file' },
      { t: 'Exit code = number of failed tests', sub: '0 means green, so CI can gate on it', em: 'check' },
    ],
    notes: { time: '1.5 min',
      say: 'Run mode is what CI uses. No window, no watching: it runs everything, prints a table and exits with the number of failures.',
      explain: 'Add --headed to watch a run-mode run, which helps when a test passes in open mode but fails in run mode. Run mode differs from open mode in small ways: a fresh browser profile, a fixed viewport and no hovering. Video is off in Wallet Lab’s config.',
      demo: 'npm run test:cy. Expected: all specs green, a summary table at the end.',
      next: 'What the config file says.' },
  }));

  /* ---------- Config, one idea per slide ---------- */
  Deck.slide(cyCode({
    title: 'Config 1 · Where the app and the specs are',
    blocks: [
      { title: 'cypress.config.js', lang: 'js', lines: [
        "const { defineConfig } = require('cypress');", '',
        'module.exports = defineConfig({',
        '  e2e: {',
        H("    baseUrl: 'http://127.0.0.1:3000',"),
        H("    specPattern: 'cypress/e2e/**/*.cy.js',"),
        "    fixturesFolder: 'cypress/fixtures',",
        '    supportFile: false,',
        '  },',
        '});'] },
    ],
    points: [
      'defineConfig gives editor hints',
      'baseUrl prefixes cy.visit and cy.request',
      'specPattern says which files are tests',
      'fixturesFolder holds stub data',
      'supportFile false: no global setup file',
    ],
    notes: { time: '1.5 min',
      say: 'Settings inside e2e apply to end-to-end tests. baseUrl is the most important line: it lets every test say cy.visit(\'/login\') instead of the full address.',
      explain: 'With baseUrl set, Cypress also checks the server is up before it starts, and warns if not. Change it per environment with --config baseUrl=https://staging…, so the same specs run against test and staging. The config file runs in Node, so it can read environment variables.',
      misconception: '“Hard-code the URL in each cy.visit.” Then switching environments means editing every spec.',
      next: 'How long Cypress waits.' },
  }));

  Deck.slide(cyCode({
    title: 'Config 2 · How long Cypress waits, how often it retries',
    blocks: [
      { title: 'cypress.config.js', lang: 'js', lines: [
        H('defaultCommandTimeout: 4000,'),
        H('retries: 0,'), '',
        '// defaults we did not change:',
        '// pageLoadTimeout: 60000,',
        '// requestTimeout: 5000,',
        '// responseTimeout: 30000,', '',
        '// a common CI setting:',
        '// retries: { runMode: 2, openMode: 0 }'] },
    ],
    points: [
      'Queries and assertions retry up to 4 s',
      'A page load may take 60 s',
      'A request must start within 5 s',
      'Its response may take 30 s',
      'retries 0: a failure is a failure',
    ],
    notes: { time: '2 min',
      say: 'defaultCommandTimeout is the budget for every query and its assertion: Cypress keeps checking for up to 4 seconds, then fails. Wallet Lab’s payment takes 2 seconds, so 4 is enough.',
      explain: 'requestTimeout and responseTimeout apply to cy.wait(\'@alias\') and cy.request. Retries re-run a whole failed test; runMode applies to cypress run and openMode to cypress open. We keep retries at 0 today so every failure is visible; module 3 shows how retries reveal flaky tests.',
      ask: 'Playwright’s default, after the break, is 5 s. What happens to a 4.5 s payment here?', expect: 'It fails in Cypress and passes in Playwright, unless that one query gets a longer timeout.',
      next: 'Isolation and evidence.' },
  }));

  Deck.slide(cyCode({
    title: 'Config 3 · Isolation and evidence',
    blocks: [
      { title: 'cypress.config.js', lang: 'js', lines: [
        'e2e: {',
        H('  testIsolation: true,'),
        '},',
        H('screenshotOnRunFailure: true,'),
        'video: false,', '',
        '// defaults we did not change:',
        '// viewportWidth: 1000,',
        '// viewportHeight: 660,'] },
    ],
    points: [
      'testIsolation: a clean page per test',
      'Screenshot when a run-mode test fails',
      'No video: faster runs, less disk',
      'Default viewport is 1000 × 660',
      'cy.viewport() changes it in a test',
    ],
    notes: { time: '1.5 min',
      say: 'testIsolation true is what makes each test independent. Before every test Cypress clears the page, cookies and storage. We see exactly what it clears in a few slides.',
      explain: 'screenshotOnRunFailure saves a PNG of the whole runner at the moment of failure, in run mode only. video records the whole spec; it is off by default since Cypress 13 because it slows runs. Any setting can also be overridden per test: it(\'name\', { defaultCommandTimeout: 10000 }, () => …).',
      next: 'A second config for the red demo.' },
  }));

  Deck.slide(cyCode({
    title: 'Config 4 · A second config for the red demo',
    blocks: [
      { title: 'cypress.defect.config.js', lang: 'js', lines: [
        "const { defineConfig } = require('cypress');",
        H("const base = require('./cypress.config.js');"), '',
        'module.exports = defineConfig({',
        '  ...base,',
        '  e2e: {',
        '    ...base.e2e,',
        H("    specPattern: 'cypress/defects/**/*.cy.js',"),
        '  },',
        '});'] },
    ],
    points: [
      'Starts from the normal config',
      'Copies every setting',
      'Replaces only specPattern',
      'Normal runs never see the red test',
      '--config-file picks this file',
    ],
    notes: { time: '1 min',
      say: 'The deliberately failing test must not turn the normal run red, so it has its own config that points at a different folder.',
      explain: 'Spreading base keeps timeouts, baseUrl and isolation identical, so the red demo fails for the product reason only. Teams use the same trick for smoke and regression suites: one base config, small files that change specPattern.',
      next: 'Test fundamentals: anatomy of a spec.' },
  }));

  /* ---------- Test fundamentals ---------- */
  Deck.slide(cyCode({
    title: 'Anatomy of a spec file',
    blocks: [
      { title: 'cypress/e2e/01-login.cy.js (shape)', lang: 'js', lines: [
        "describe('Sign in', () => {",
        '  beforeEach(() => {',
        "    cy.visit('/login');",
        '  });', '',
        "  it('lands on the dashboard', () => {",
        "    cy.get('[data-cy=login-email]')",
        "      .type('asha@walletlab.test');",
        '    // … more commands',
        H("    cy.location('pathname')"),
        H("      .should('eq', '/');"),
        '  });',
        '});'] },
    ],
    points: [
      'describe groups related tests',
      'beforeEach runs before every it',
      'it is one test with one name',
      'cy is a global: no import',
      'No async, no await',
    ],
    notes: { time: '1.5 min',
      say: 'describe, it and beforeEach come from Mocha, which Cypress bundles. Inside, every line starts with cy. There is no async keyword and no await.',
      explain: 'describe is optional: Wallet Lab’s files put it() at the top level, and the file name groups them. context() is an alias of describe and specify() of it. The test name should read like a requirement, because it is what appears in reports.',
      misconception: '“Add async/await like Playwright.” Cypress commands are queued, not awaited; await breaks the queue.',
      next: 'Hooks, only and skip.' },
  }));

  Deck.slide(cyCode({
    title: 'Hooks, only and skip',
    blocks: [
      { title: 'Mocha hooks', lang: 'js', lines: [
        'before(() => { /* once per file */ });',
        H('beforeEach(() => { /* every test */ });'),
        'afterEach(() => { /* every test, after */ });',
        'after(() => { /* once, at the end */ });', '',
        H("it.only('focus on this one', () => {"),
        '  // only tests marked .only run',
        '});',
        "it.skip('not ready yet', () => {",
        '  // shown as pending',
        '});'] },
    ],
    points: [
      'before: once, ahead of the first test',
      'beforeEach: setup every test needs',
      'after hooks: avoid cleanup there',
      '.only focuses a run while debugging',
      '.skip parks a test as pending',
    ],
    notes: { time: '1.5 min',
      say: 'Wallet Lab uses beforeEach to open the login page or to sign in. That is the hook you will use most.',
      explain: 'Cypress recommends resetting state before a test, not after: an after hook does not run if you stop a test halfway in the runner, so the next run starts dirty. With testIsolation, state set in before() is wiped before the second test, so per-test setup belongs in beforeEach. Never commit .only: CI would run one test and report green.',
      misconception: '“Clean up in afterEach.” Clean up, or set up, in beforeEach so each test is sure of its start.',
      next: 'What else Cypress bundles.' },
  }));

  Deck.slide(T.bulletsSlide({
    title: 'Bundled libraries: Mocha, Chai, Sinon, jQuery',
    items: [
      { t: 'Mocha: structure', sub: 'describe, it, hooks, .only, .skip', em: 'layers' },
      { t: 'Chai: assertions', sub: 'expect(x).to.eq(…) and the should chainers', em: 'check' },
      { t: 'Chai-jQuery: DOM assertions', sub: 'have.text, be.visible, have.attr', em: 'eye' },
      { t: 'Sinon: stubs and spies', sub: 'cy.stub(), cy.spy(), cy.clock()', em: 'tool' },
      { t: 'jQuery: subjects', sub: 'an element subject is a jQuery object, $el', em: 'code' },
    ],
    notes: { time: '1.5 min',
      say: 'Cypress is a bundle of well-known libraries. When the docs say “Chai chainer” or “jQuery object”, this is where it comes from.',
      explain: 'The string inside should(\'have.text\', …) is a Chai or Chai-jQuery chainer, so the Chai docs list what you can write. Inside .then($el => …) the subject is a jQuery wrapper: $el.text(), $el.attr(\'data-amount\'). Lodash is there too, as Cypress._.',
      next: 'The idea that changes everything: the queue.' },
  }));

  /* ---------- The command queue ---------- */
  Deck.slide(T.diagram({
    title: 'Commands are queued, then run in order',
    svg: Dg.svg(1400, 460,
      N({ x: 0, y: 20, w: 420, h: 120, label: 'Test function runs', sub: 'enqueues cy commands', icon: 'code', step: 1 }) +
      A(420, 80, 520, 80, { step: 2 }) +
      `<g data-step="2"><rect x="520" y="20" width="880" height="120" rx="12" style="fill:#F6F7F9;stroke:#C9CED6;stroke-width:2"/></g>` +
      ['visit', 'get', 'select', 'click', 'should'].map((c, i) => N({ x: 545 + i * 168, y: 45, w: 150, h: 70, label: c, step: 2 })).join('') +
      TX(520, 180, 'Runner executes one command at a time', { size: 24, weight: 600, step: 3 }) +
      chain([
        { label: 'Query', sub: 'yields a subject', icon: 'search', kind: 'data' },
        { label: 'Action', sub: 'runs once', icon: 'tap' },
        { label: 'Fresh query', sub: 'element may be new', icon: 'search', kind: 'data' },
        { label: 'Assertion', sub: 'retries until true', icon: 'check', kind: 'ok' },
      ], { w: 290, gap: 80, y: 230, h: 130, from: 4 }) +
      TX(0, 415, 'Cypress commands are not promises.', { size: 26, weight: 700, fill: '#C81E1E', step: 8 }) +
      TX(0, 452, 'Do not await them.', { size: 26, weight: 700, fill: '#C81E1E', step: 8 }),
      { title: 'Cypress test function queues commands; the runner executes query, action, fresh query, assertion in order' }),
    notes: { time: '3 min',
      say: 'Your test function runs first and fast: it only adds commands to a queue. Then the runner executes them one by one, each yielding a subject to the next.',
      explain: 'Queries (get, contains, find) retry until the element exists and the following assertion passes. Actions (click, type, select) run once after actionability checks. After an action that re-renders, query again. Commands are thenable but not promises; async/await breaks the model.',
      ask: 'A console.log between two cy lines prints when?', expect: 'Before either command runs, while the queue is being built.',
      misconception: '“cy.get() returns the element.” It queues a command that yields it later.',
      next: 'Proving it with console.log.' },
  }));

  Deck.slide(T.code({
    title: 'Your code runs first; commands run later',
    blocks: [
      { title: 'A test with four logs', lang: 'js', lines: [
        "it('order of events', () => {",
        "  console.log('1 · body starts');",
        "  cy.visit('/login');",
        "  console.log('2 · still building');",
        "  cy.get('[data-cy=login-email]')",
        H("    .then(() => console.log('4 · in the queue'));"),
        "  console.log('3 · body ends');",
        '});'] },
      { title: 'Browser console', lang: 'text', step: 1, lines: [
        '1 · body starts',
        '2 · still building',
        '3 · body ends',
        H('4 · in the queue')] },
    ],
    notes: { time: '1.5 min',
      say: 'Left: logs between commands. Right, after the click: the order they print. The three plain logs print first, because the body only builds the queue. The one inside .then() prints when the runner reaches it.',
      explain: 'This is why “const email = cy.get(…)” never holds an element, and why a plain if statement cannot react to what the page shows. To use a value from the page, put the code inside .then(), which runs in queue order.',
      ask: 'Why is a plain if (…) on page text unreliable here?', expect: 'It runs while the queue is being built, before the page has even loaded.',
      next: 'Subjects: what each command hands on.' },
  }));

  Deck.slide(cyCode({
    title: 'Subjects: each command hands one to the next',
    blocks: [
      { title: 'One chain, one subject at a time', lang: 'js', lines: [
        "cy.get('[data-cy=txn-row]')   // 3 rows",
        '  .first()                    // row 1',
        "  .find('td')                 // its cells",
        '  .eq(1)                      // 2nd cell',
        H("  .should('have.text', 'City Power bill');")] },
    ],
    points: [
      'get yields every matching row',
      'first narrows to one row',
      'find searches inside that row',
      'eq picks by index, from 0',
      'should checks the final subject',
    ],
    notes: { time: '1.5 min',
      say: 'Every command receives a subject from the one before and yields a subject to the one after. Reading a chain means following the subject.',
      explain: 'Some commands start a chain (cy.get, cy.contains, cy.visit); others need a subject (find, first, click, should). cy.find() without a parent is an error. should yields the same subject it checked, so you can keep chaining after it.',
      misconception: '“cy.find() searches the whole page.” Only inside the previous subject; cy.get() searches the page.',
      next: 'Three kinds of commands.' },
  }));

  Deck.slide(T.bulletsSlide({
    title: 'Three kinds of commands',
    items: [
      { t: 'Queries: get, contains, find, its, invoke', sub: 'retry and re-run until the next assertion passes', em: 'search' },
      { t: 'Actions: click, type, select, check', sub: 'wait until actionable, then run once', em: 'tap' },
      { t: 'Assertions: should, and', sub: 'retry together with the query before them', em: 'check' },
      { t: 'Others: visit, request, wait, then', sub: 'run once, each with its own timeout', em: 'clock' },
    ],
    notes: { time: '1.5 min',
      say: 'Knowing which kind a command is tells you whether it retries. Queries and assertions retry; actions and the rest do not.',
      explain: 'Since Cypress 12, queries are re-run from the start of the chain on each retry, so a re-rendered element is found again. Actions are not repeated: a click that ran once is never sent twice. That is why the labs put an assertion right after each important query.',
      misconception: '“Everything in Cypress retries.” Actions, .then() and cy.request run once.',
      next: 'Retry-ability in pictures.' },
  }));

  Deck.slide(T.diagram({
    title: 'Retry-ability: the query chain re-runs as a unit',
    svg: Dg.svg(1400, 470,
      chain([
        { label: "get status", sub: '[data-cy=payment-status]', icon: 'search', kind: 'data' },
        { label: "invoke('text')", sub: 'query: reads text', icon: 'search', kind: 'data' },
        { label: "should match", sub: '/Reference PAY-\\d{4}/', icon: 'check' },
      ], { w: 360, gap: 90, y: 30, h: 130, from: 1 }) +
      Dg.path('M1170 160 C1170 260 180 260 180 165', { kind: 'ctl', label: 'not yet: run the chain again', lx: 675, ly: 285, step: 4 }) +
      TX(0, 330, '0 s   “Processing payment…”  → retry', { size: 24, step: 5 }) +
      TX(0, 372, '2 s   “₹1,500.00 sent … PAY-4821.”  → pass', { size: 24, weight: 600, fill: '#15803D', step: 6 }) +
      TX(0, 414, '4 s   still not true  → fail with expected vs actual', { size: 24, weight: 600, fill: '#C81E1E', step: 7 }),
      { title: 'Query chain get, invoke, should re-runs until the assertion passes or 4 seconds pass' }),
    notes: { time: '2 min',
      say: 'This is lab 03’s status check. Cypress runs get, then invoke, then the assertion. If the assertion fails, it runs the whole chain again, from get, every few milliseconds.',
      explain: 'At 0 s the status says Processing, so the regex fails and Cypress retries. Around 2 s the server answers and the text matches: pass. If it never matches, after defaultCommandTimeout (4 s) Cypress fails and shows the last value it saw. Only queries take part in the loop; an action before them is not repeated.',
      misconception: '“The assertion retries, the query does not.” The query re-runs too, which is how it finds new elements.',
      next: 'Why re-running the query matters: detached elements.' },
  }));

  Deck.slide(T.code({
    title: 'Detached elements: why queries re-run',
    blocks: [
      { title: 'Avoid: keeping an element', lang: 'js', lines: [
        { t: 'let row;', cls: 'bad' },
        { t: "cy.get('[data-cy=txn-row]').first()", cls: 'bad' },
        { t: '  .then($r => { row = $r; });', cls: 'bad' },
        { t: '// … send ₹1,500: rows re-render …', cls: 'bad' },
        { t: 'cy.then(() => {', cls: 'bad' },
        { t: '  expect(row.text())', cls: 'bad' },
        { t: "    .to.contain('Ravi'); // old row", cls: 'bad' },
        { t: '});', cls: 'bad' }] },
      { title: 'Prefer: a chain that looks again', lang: 'js', step: 1, lines: [
        H("cy.get('[data-cy=txn-row]')"),
        "  .should('have.length', 4)",
        H('  .first()'),
        H("  .should('contain.text', 'To Ravi Kumar');")] },
    ],
    notes: { time: '2 min',
      say: 'Wallet Lab rebuilds every transaction row after a payment. Left: a saved row is the old City Power row, now removed from the page. Right, after the click: a chain that queries again finds the new first row.',
      explain: 'Frameworks such as React re-render often, so saved element references go stale. A query chain with an assertion re-queries on each retry, so it always works on the current DOM. Waiting for length 4 first proves the re-render happened.',
      misconception: '“Store elements in variables like in Selenium.” In Cypress, store the query, not the element.',
      next: 'Two rules: then and should.' },
  }));

  Deck.slide(T.code({
    title: '.then() consumes once; .should() retries',
    blocks: [
      { title: 'Avoid', lang: 'js', lines: [
        { t: "const el = await cy.get('…');", cls: 'bad' },
        { t: '// await breaks the queue', cls: 'bad' }, '',
        { t: "cy.get('[data-cy=payment-status]')", cls: 'bad' },
        { t: '  .then($s => {', cls: 'bad' },
        { t: "    expect($s.text())", cls: 'bad' },
        { t: "      .to.contain('sent');", cls: 'bad' },
        { t: '  }); // checked once: fails', cls: 'bad' }] },
      { title: 'Prefer', lang: 'js', step: 1, lines: [
        H("cy.get('[data-cy=payment-status]')"),
        H("  .should('contain.text', 'sent');"),
        '// retries until true or timeout', '',
        '// .then() to use a value once:',
        "cy.request('/api/payees')",
        '  .then(response => {',
        '    expect(response.status)',
        '      .to.eq(200);',
        '  });'] },
    ],
    notes: { time: '2 min',
      say: 'Left: two beginner mistakes. Right, after the click: the patterns the labs use.',
      explain: 'A .then() callback receives the subject once; an expect inside does not retry, so it fails while the status still says “Processing payment…”. .should() re-runs until it passes, so its callback may run many times: no side effects and no cy commands inside it. Use .then() for a value that is already final, such as an API response.',
      misconception: '“.then() is just a promise .then().” It is a Cypress command in the queue.',
      next: 'Naming a subject for later: aliases.' },
  }));

  Deck.slide(cyCode({
    title: 'Aliases: name a subject, use it later',
    blocks: [
      { title: 'as() and @', lang: 'js', lines: [
        H("cy.get('[data-cy=balance]').as('balance');"), '',
        '// … send ₹1,500 to Ravi Kumar …', '',
        H("cy.get('@balance')"),
        "  .should('have.attr', 'data-amount', '23500');", '',
        '// requests too (module 3):',
        "cy.intercept('POST', '/api/payments')",
        "  .as('pay');",
        "cy.wait('@pay');"] },
    ],
    points: [
      'as() gives the subject a name',
      'A query alias re-runs when used',
      'So @balance reads the latest value',
      '@ also names intercepted requests',
      'Aliases reset before every test',
    ],
    notes: { time: '1.5 min',
      say: 'Instead of storing a variable, give the query a name with as() and refer to it with an @ sign. Because it is a query alias, Cypress runs the query again when you use it.',
      explain: 'This is the safe answer to the detached-element problem: the alias stores the recipe, not the element. Aliases also exist for values (this.balance inside a function() callback) and for intercepted requests, which module 3 uses with cy.wait(\'@pay\').',
      next: 'Locators: finding elements in Cypress.' },
  }));

  /* ---------- Locators ---------- */
  Deck.slide(cyCode({
    title: 'cy.get with data-cy: a stable contract',
    blocks: [
      { title: 'HTML (rendered), then the spec', lang: 'js', lines: [
        '// app/index.html',
        '<div id="balance"',
        '     data-testid="balance"',
        H('     data-cy="balance">₹25,000.00</div>'), '',
        '// cypress/e2e/01-login.cy.js',
        H("cy.get('[data-cy=balance]')"),
        "  .should('have.text', '₹25,000.00');"] },
    ],
    points: [
      'data-cy names the element for tests',
      'Wallet Lab copies data-testid to data-cy',
      'Both tools share one contract',
      'Survives text, style and layout changes',
      'cy.get takes any CSS selector',
    ],
    notes: { time: '1.5 min',
      say: 'Cypress’s own docs recommend a data-cy attribute: it exists only for tests, so nobody changes it by accident when restyling the page.',
      explain: 'Wallet Lab writes data-testid in its HTML and a small script copies it into data-cy, so Playwright’s getByTestId and Cypress’s cy.get use the same names. cy.get accepts any CSS selector, so #balance would also work, but ids and classes change for design reasons.',
      misconception: '“data attributes are a hack.” They are an explicit agreement between developers and testers.',
      next: 'Finding by text with cy.contains.' },
  }));

  Deck.slide(cyCode({
    title: 'cy.contains: find by visible text',
    blocks: [
      { title: 'Three forms', lang: 'js', lines: [
        '// text only',
        "cy.contains('Welcome back, Asha');", '',
        '// selector + text: close to a role',
        H("cy.contains('button', 'Send money');"),
        H("cy.contains('h2', 'Send money');"), '',
        '// a regular expression',
        "cy.contains('[data-cy=payment-status]',",
        '  /Reference PAY-\\d{4}/);'] },
    ],
    points: [
      'Text only: the deepest element with it',
      'Selector + text: element type and name',
      'Picks the button, not the heading',
      'Regex for parts that change',
      'Retries until the text appears',
    ],
    notes: { time: '1.5 min',
      say: 'cy.contains finds an element by what the user reads. With a selector first, it is close to Playwright’s getByRole with a name: a button called Send money.',
      explain: 'Wallet Lab has a heading and a button both reading Send money; the selector picks the right one. contains matches substrings and is case-sensitive; pass { matchCase: false } to relax that. It yields only the first match.',
      misconception: '“Cypress can’t find by text.” cy.contains does exactly that.',
      next: 'What happens with several matches.' },
  }));

  Deck.slide(T.code({
    title: 'Several matches: actions want exactly one',
    blocks: [
      { title: 'Dashboard: two buttons', lang: 'js', lines: [
        { t: "cy.get('button').click();", cls: 'bad' },
        { t: '// CypressError: cy.click() can only be', cls: 'bad' },
        { t: '// called on a single element. Your', cls: 'bad' },
        { t: '// subject contained 2 elements.', cls: 'bad' },
        '',
        { t: '// be specific', step: 1 },
        { t: "cy.contains('button', 'Send money')", cls: 'hl', step: 1 },
        { t: '  .click();', cls: 'hl', step: 1 },
        { t: "cy.get('[data-cy=send-button]').click();", cls: 'hl', step: 1 }] },
    ],
    side: cyWhy(['get yields every match', 'Actions refuse a group', 'contains yields only the first', 'Fix: data-cy, or type + text'], { from: 2, label: 'Why it matters' }),
    sideW: 520,
    notes: { time: '1.5 min',
      say: 'The dashboard has two buttons: Sign out and Send money. cy.get(\'button\') matches both, and click refuses to guess.',
      explain: 'click({ multiple: true }) clicks every match, which is rarely what you want. Assertions such as should(\'have.length\', 3) work on groups by design. Unlike Playwright’s strict mode, cy.contains silently takes the first match, so make its selector specific.',
      misconception: '“Add .first() to fix it.” That ties the test to position; prefer a more specific selector.',
      next: 'Scoping inside part of the page.' },
  }));

  Deck.slide(cyCode({
    title: 'Scope: within, find and first',
    blocks: [
      { title: 'Inside one row', lang: 'js', lines: [
        H("cy.contains('[data-cy=txn-row]',"),
        H("  'From Meera Shah').within(() => {"),
        "  cy.contains('+₹2,500.00');",
        "  cy.get('td').should('have.length', 3);",
        '});', '',
        "cy.get('[data-cy=txn-row]').first()",
        "  .find('td').last()",
        "  .should('have.text', '−₹1,850.00');"] },
    ],
    points: [
      'contains finds the row by its text',
      'within scopes every query inside',
      'cy.get in within stays in the row',
      'find searches inside one subject',
      'first and last: only when order matters',
    ],
    notes: { time: '1.5 min',
      say: 'Real pages repeat things: rows, cards, list items. Find the container by something unique, then look inside it.',
      explain: 'Inside within(), cy.get and cy.contains search only the row. Outside, they search the page again. The second example uses first() on purpose: the newest transaction is shown first, and order is part of the requirement. Wallet Lab shows the minus sign as U+2212, the typographic minus, so copy text from the page, not from your keyboard.',
      misconception: '“within changes the page.” It changes only where queries look, for the commands inside it.',
      next: 'Which selector to choose.' },
  }));

  Deck.slide(T.process({
    title: 'Which selector to choose, in order',
    steps: [
      { h: 'data-cy, data-test', d: 'test-only attributes', icon: 'code', kind: 'ok' },
      { h: 'cy.contains with a type', d: 'when the text is the requirement', icon: 'file' },
      { h: 'id or name', d: 'stable if developers agree', icon: 'key' },
      { h: 'Class or tag', d: 'changes with design', icon: 'alert', kind: 'warn' },
      { h: 'Position, nth-child', d: 'last resort, fragile', icon: 'cross', kind: 'fail' },
    ],
    side: T.callout('rule', 'Rule of thumb', 'Would a style change break it?<br>Then choose another selector.'),
    sideW: 500,
    notes: { time: '1.5 min',
      say: 'This order comes from the Cypress best-practices guide. It differs a little from Playwright’s: Cypress puts test IDs first, Playwright puts roles first.',
      explain: 'Use cy.contains when the wording matters to the business: if someone renames Send money to Pay, the test should fail. Use data-cy when the text is not the point. The runner’s Selector Playground suggests data-cy first for the same reason.',
      next: 'If you want role queries anyway.' },
  }));

  Deck.slide(cyCode({
    title: 'Optional: role queries with Testing Library',
    blocks: [
      { title: 'Plugin (not in Wallet Lab)', lang: 'js', lines: [
        '// npm i -D @testing-library/cypress',
        '// cypress/support/e2e.js',
        "import '@testing-library/cypress/add-commands';", '',
        H("cy.findByRole('button',"),
        H("  { name: 'Send money' }).click();"),
        "cy.findByLabelText('Amount (₹)')",
        "  .type('1500');"] },
    ],
    points: [
      'A plugin, not built in',
      'Adds findByRole, findByLabelText…',
      'Needs a support file to load it',
      'Same idea as Playwright’s getByRole',
      'Wallet Lab stays plain Cypress',
    ],
    notes: { time: '1 min',
      say: 'Teams who like Playwright’s user-facing locators add Testing Library to Cypress. It gives the same family of queries.',
      explain: 'findBy* commands retry like other queries. Role queries also catch accessibility gaps: a button without a name cannot be found. We leave the plugin out so the labs need nothing beyond Cypress itself.',
      next: 'Lab 02: locators.' },
  }));

  Deck.slide(cyCode({
    title: '02 · Locators lab',
    subtitle: 'Demo · npm run cy:open · 02-locators',
    blocks: [
      { title: 'cypress/e2e/02-locators.cy.js', lang: 'js', lines: [
        "cy.contains('h2', 'Send money')",
        "  .should('be.visible');",
        "cy.contains('button', 'Send money')",
        "  .should('be.enabled');", '',
        "cy.get('[data-cy=amount]').should('have.value', '');",
        H("cy.get('[data-cy=txn-row]').should('have.length', 3);"), '',
        "cy.contains('[data-cy=txn-row]', 'From Meera Shah')",
        '  .within(() => {',
        H("    cy.contains('+₹2,500.00').should('be.visible');"),
        '  });'] },
    ],
    points: [
      'Heading found by type and text',
      'Button found by type and text',
      'Amount field starts empty',
      'Exactly three transactions',
      'One row, checked inside',
    ],
    notes: { time: '4 min',
      say: 'The beforeEach in this file signs in through the form. Then each locator style appears once: type plus text, test ID, and a scoped row.',
      explain: 'have.length 3 proves the list loaded from GET /api/transactions. The within block proves the amount belongs to that row, not just somewhere on the page.',
      demo: 'Run 02-locators. Open the Selector Playground (crosshair icon), click the amount field and show it suggests [data-cy=amount].',
      misconception: '“be.visible is enough to prove the right element.” Check its text or value too.',
      next: 'Actions: what a user does.' },
  }));

  /* ---------- Actions ---------- */
  Deck.slide(cyDemo({
    name: 'Lab 02', sub: '02-locators.cy.js',
    cmds: [
        '# terminal 1: the app (leave it running)',
        'cd ~/playwright-cypress-webinar/wallet-lab',
        'npm start',
        '',
        '# terminal 2: watch it in the runner',
        H('npm run cy:open'),
        '# E2E Testing → Electron → 02-locators.cy.js',
        '',
        '# or headless, this spec only',
        H('npx cypress run --spec cypress/e2e/02-locators.cy.js')],
    expect: ['1 test passes', 'Green in the runner', 'Exit code 0 headless'],
    watch: ['Selector Playground suggests data-cy', 'within() scopes the row'],
    notes: { time: '1 min',
      say: 'Checkpoint: everyone runs lab 02 now. Terminal 1 keeps Wallet Lab running; terminal 2 runs Cypress.',
      explain: 'If npm start says the port is busy, the app is already running in another terminal: reuse it. If cy:open shows no specs, check you are in the wallet-lab folder. cypress run without --browser uses Electron, the same as npm run test:cy.',
      next: 'Actions: what a user does.' },
  }));

  Deck.slide(cyCode({
    title: 'Actions: what a user does',
    blocks: [
      { title: 'Wallet Lab actions', lang: 'js', lines: [
        "cy.get('[data-cy=payee]').select('ravi');",
        "// or by visible text:",
        "// .select('Ravi Kumar · ••4821')", '',
        H("cy.get('[data-cy=amount]').type('1500');"),
        "cy.get('[data-cy=note]').type('Rent share');",
        "cy.get('[data-cy=amount]').clear();", '',
        H("cy.contains('button', 'Send money').click();"),
        "// also: check, uncheck, dblclick,",
        "//       rightclick, trigger, scrollIntoView"] },
    ],
    points: [
      'select picks an option by value or text',
      'type sends key events, one per character',
      'clear empties a field',
      'click fires mouse events in order',
      'Each waits until the element is ready',
    ],
    notes: { time: '1.5 min',
      say: 'Actions do what a user does. Each one runs once, after Cypress checks that a user could do it.',
      explain: 'type fires keydown, keypress, input and keyup for each character, so validation that listens to keystrokes behaves as for a real user. select accepts the option value (ravi) or its text. Events are dispatched from JavaScript inside the page, which matters only for rare cases such as native file dialogs.',
      misconception: '“type sets the value directly.” It types key by key; invoke(\'val\', …) would skip the events.',
      next: 'Keys and the keyboard.' },
  }));

  Deck.slide(cyCode({
    title: 'Special keys and keyboard navigation',
    blocks: [
      { title: 'Keys', lang: 'js', lines: [
        '// submit the form with Enter',
        H("cy.get('[data-cy=amount]').type('1500{enter}');"), '',
        '// replace what is there',
        "cy.get('[data-cy=amount]')",
        "  .type('{selectall}{backspace}250');", '',
        '// Tab to the next field (Cypress 15.1+)',
        "cy.get('[data-cy=amount]').focus();",
        H('cy.press(Cypress.Keyboard.Keys.TAB);'),
        "cy.focused().should('have.attr', 'data-cy', 'note');"] },
    ],
    points: [
      '{enter} presses Enter: the form submits',
      'Braces name keys inside type',
      '{selectall}{backspace} empties first',
      'cy.press sends a real Tab key',
      'cy.focused checks where focus went',
    ],
    notes: { time: '1.5 min',
      say: 'Inside type, words in braces are keys. Enter in the amount field submits the form, just as a user would.',
      explain: 'cy.press arrived in Cypress 15.1 for keys that move focus, such as Tab, which type cannot do. Keyboard tests matter for accessibility: a payment form must be usable without a mouse. To type a literal brace, pass { parseSpecialCharSequences: false }.',
      next: 'What Cypress checks before an action.' },
  }));

  Deck.slide(T.process({
    title: 'Actionability: what Cypress checks before a click',
    steps: [
      { h: 'Scroll into view', d: 'like a user would', icon: 'eye' },
      { h: 'Visible', d: 'not hidden, not zero size', icon: 'eye' },
      { h: 'Enabled and attached', d: 'not disabled, still in the DOM', icon: 'check' },
      { h: 'Not covered', d: 'no overlay on top of it', icon: 'layers' },
      { h: 'Not animating', d: 'position has settled', icon: 'clock', kind: 'ok' },
    ],
    side: T.callout('warn', '{ force: true }', 'Skips every check.<br>The test may click what no user can.<br>Use it rarely, with a comment.'),
    sideW: 500,
    notes: { time: '1.5 min',
      say: 'Before every action, Cypress checks that a user could do it. If not yet, it keeps checking until defaultCommandTimeout, then fails with the reason.',
      explain: 'This is the same idea as Playwright’s actionability checks from module 1, implemented inside the page. A disabled Send money button while the payment is processing is a correct state: the test should wait for it, not force it.',
      misconception: '“force: true fixes flaky clicks.” It hides a real problem: an overlay or a disabled control a user would also hit.',
      next: 'Reading the reason when an action fails.' },
  }));

  Deck.slide(T.code({
    title: 'When an action cannot happen: read the reason',
    blocks: [
      { title: 'The button is still busy', lang: 'js', lines: [
        { t: '// during processing the button is disabled', cls: 'bad' },
        { t: "cy.get('[data-cy=send-button]').click();", cls: 'bad' },
        { t: '// CypressError: Timed out retrying after', cls: 'bad' },
        { t: '// 4000ms: cy.click() failed because this', cls: 'bad' },
        { t: '// element is disabled:', cls: 'bad' },
        { t: '// <button … data-cy="send-button">', cls: 'bad' },
        '',
        { t: '// wait for the state, then act', step: 1 },
        { t: "cy.get('[data-cy=send-button]')", cls: 'hl', step: 1 },
        { t: "  .should('be.enabled')", cls: 'hl', step: 1 },
        { t: '  .click();', cls: 'hl', step: 1 }] },
    ],
    side: cyWhy(['The message names the check that failed', 'It shows the element it found', 'Disabled while busy is correct', 'Assert the state you need, then act'], { from: 2, label: 'How to read it' }),
    sideW: 520,
    notes: { time: '1.5 min',
      say: 'An action that cannot happen does not fail at once: it retries for 4 seconds, then explains why. Read the reason before changing anything.',
      explain: 'Other reasons you will see: covered by another element (names the cover), not visible (hidden or zero size), detached from the DOM (re-rendered). Each points to a different fix. Clicking a disabled button would not submit anything for a real user either.',
      misconception: '“Add cy.wait(1000) before the click.” Assert the enabled state instead; it waits exactly as long as needed.',
      next: 'Assertions: proving what the user sees.' },
  }));

  /* ---------- Assertions ---------- */
  Deck.slide(cyCode({
    title: 'should: the assertions you will use most',
    blocks: [
      { title: 'Chainers on Wallet Lab', lang: 'js', lines: [
        "cy.get('[data-cy=welcome]')",
        H("  .should('have.text', 'Welcome back, Asha');"),
        "cy.get('[data-cy=payment-status]')",
        H("  .should('contain.text', 'sent');"),
        "cy.get('[data-cy=amount]').should('have.value', '');",
        "cy.contains('h2', 'Send money').should('be.visible');",
        "cy.get('[data-cy=send-button]').should('be.enabled');",
        "cy.get('[data-cy=balance]')",
        H("  .should('have.attr', 'data-amount', '25000');"),
        "cy.get('[data-cy=txn-row]').should('have.length', 3);"] },
    ],
    points: [
      'have.text: the exact text',
      'contain.text: part of the text',
      'have.value: what a field holds',
      'be.visible, be.enabled: state',
      'have.attr: a machine-readable value',
      'have.length: how many matched',
    ],
    notes: { time: '2 min',
      say: 'Six chainers cover most tests. Each one retries with the query before it.',
      explain: 'have.text must match the whole text; contain.text accepts a part. have.attr on data-amount compares a plain number, so formatting (₹25,000.00) does not matter. That is why the labs check the balance through data-amount after a payment. The full list is in the Chai and Chai-jQuery docs.',
      misconception: '“have.text ignores spaces.” It compares exactly; use contain.text or a regex for loose matches.',
      next: 'Several checks on one subject.' },
  }));

  Deck.slide(cyCode({
    title: 'Chain with .and; group checks in a callback',
    blocks: [
      { title: 'and, and a callback', lang: 'js', lines: [
        "cy.get('[data-cy=send-button]')",
        "  .should('be.disabled')",
        H("  .and('have.text', 'Processing…');"), '',
        "cy.get('[data-cy=txn-row]').should($rows => {",
        '  expect($rows).to.have.length(4);',
        H('  expect($rows.first())'),
        H("    .to.contain('To Ravi Kumar');"),
        '});'] },
    ],
    points: [
      'and is another name for should',
      'Both check the same subject',
      'A callback holds several expects',
      'The callback retries as a whole',
      'Keep it pure: no cy commands inside',
    ],
    notes: { time: '1.5 min',
      say: 'and reads well when one element must meet two conditions. A callback lets you write any check in plain JavaScript and still get retries.',
      explain: 'The callback receives the jQuery subject and is called again on every retry until no expect throws. Because it may run many times, it must not click, type or call cy commands. Use it when a chainer cannot express the rule, for example comparing two values on the page.',
      next: 'Negative assertions.' },
  }));

  Deck.slide(T.code({
    title: 'Negative assertions: not.exist vs not.be.visible',
    blocks: [
      { title: 'Choose the one the app really does', lang: 'js', lines: [
        '// in the DOM, with the hidden attribute',
        H("cy.get('[data-cy=txn-empty]')"),
        H("  .should('not.be.visible');"), '',
        '// not in the DOM at all?',
        { t: "cy.get('[data-cy=txn-empty]')", cls: 'bad' },
        { t: "  .should('not.exist'); // fails: it exists", cls: 'bad' }, '',
        '// no error before submit',
        "cy.get('[data-cy=amount-error]')",
        "  .should('be.empty');"] },
    ],
    side: cyWhy(['not.exist: removed from the DOM', 'not.be.visible: present but hidden', 'be.empty: present, no text', 'Pair a negative with a positive'], { label: 'Which one' }),
    sideW: 520,
    notes: { time: '1.5 min',
      say: 'Wallet Lab keeps the empty-state message in the page and hides it. So not.be.visible passes, and not.exist fails.',
      explain: 'A negative assertion can pass too early: before the list has loaded, the rows also “do not exist”. Pair it with a positive check first, for example have.length 3, so you know the page finished rendering before you check what is absent.',
      misconception: '“not.exist and not.be.visible mean the same.” One checks the DOM, the other what the user sees.',
      next: 'Lab 01: sign in.' },
  }));

  /* ---------- Labs 01, 03, 04, 05 ---------- */
  Deck.slide(cyCode({
    title: '01 · Sign in and check the landing page',
    subtitle: 'Demo · npm run cy:open · 01-login',
    blocks: [
      { title: 'cypress/e2e/01-login.cy.js', lang: 'js', lines: [
        "beforeEach(() => { cy.visit('/login'); });", '',
        "it('a valid sign-in lands on the dashboard', () => {",
        "  cy.get('[data-cy=login-email]')",
        "    .type('asha@walletlab.test');",
        "  cy.get('[data-cy=login-password]')",
        "    .type('Wallet@2026');",
        "  cy.contains('button', 'Sign in').click();",
        H("  cy.location('pathname').should('eq', '/');"),
        H("  cy.contains('h1', 'Welcome back, Asha')"),
        H("    .should('be.visible');"),
        H("  cy.get('[data-cy=balance]')"),
        H("    .should('have.text', '₹25,000.00');"),
        '});'] },
    ],
    points: [
      'Hook opens /login before each test',
      'Type email and password',
      'Click Sign in by type and text',
      'Prove the path is the dashboard',
      'Prove the welcome names Asha',
      'Prove the balance loaded',
    ],
    notes: { time: '5 min',
      say: 'Business question: can Asha sign in and see her account? Three assertions prove the landing page, not just the click.',
      explain: 'cy.location(\'pathname\') yields only the path, so the check does not depend on host or port. The balance shows “…” until GET /api/account answers, so the have.text check also proves the API call worked.',
      demo: 'Run 01-login. Hover each command in the log to see the DOM snapshot at that step; click cy.location to print the yielded value in the console.',
      misconception: '“The click passed, so sign-in works.” Only the assertions after it prove that.',
      next: 'The same file checks the form refuses bad input.' },
  }));

  Deck.slide(cyCode({
    title: '01 · Validation in the browser',
    subtitle: 'Same file: no request is sent',
    blocks: [
      { title: 'cypress/e2e/01-login.cy.js', lang: 'js', lines: [
        "it('empty fields show validation messages', () => {",
        "  cy.contains('button', 'Sign in').click();",
        H("  cy.get('[data-cy=email-error]')"),
        H("    .should('have.text', 'Enter your email.');"),
        "  cy.get('[data-cy=password-error]')",
        "    .should('have.text', 'Enter your password.');",
        H("  cy.location('pathname').should('eq', '/login');"),
        '});', '',
        "it('an invalid email is rejected', () => {",
        "  cy.get('[data-cy=login-email]').type('asha@walletlab');",
        "  cy.get('[data-cy=login-password]').type('Wallet@2026');",
        "  cy.contains('button', 'Sign in').click();",
        "  cy.get('[data-cy=email-error]')",
        "    .should('have.text', 'Enter a valid email address.');",
        '});'] },
    ],
    points: [
      'Submit with both fields empty',
      'Each field shows its own message',
      'The page stays on /login',
      'A malformed email is refused',
      'Messages checked word for word',
    ],
    notes: { time: '3 min',
      say: 'Two negative tests. The browser-side check stops the form before any request is sent.',
      explain: 'Checking the path stays /login proves nothing slipped through. Exact message text matters to users and to support teams, so have.text is right here. In module 3 we could prove no request was sent by intercepting /api/login and asserting it was never called.',
      demo: 'Run the file; show that the empty-fields test has no XHR entry in the Command Log.',
      next: 'The server’s answer to a wrong password.' },
  }));

  Deck.slide(cyCode({
    title: '01 · Validation by the server',
    subtitle: 'Same file: the request is sent and refused',
    blocks: [
      { title: 'cypress/e2e/01-login.cy.js', lang: 'js', lines: [
        "it('a wrong password shows the server error', () => {",
        "  cy.get('[data-cy=login-email]')",
        "    .type('asha@walletlab.test');",
        "  cy.get('[data-cy=login-password]').type('wrong');",
        "  cy.contains('button', 'Sign in').click();",
        H("  cy.get('[data-cy=login-error]')"),
        H("    .should('have.text',"),
        H("      'Email or password is incorrect.');"),
        "  cy.location('pathname').should('eq', '/login');",
        '});'] },
    ],
    points: [
      'A well-formed email, a wrong password',
      'The browser lets it through',
      'POST /api/login answers 401',
      'The page shows the server’s message',
      'The user stays on /login',
    ],
    notes: { time: '2 min',
      say: 'This one does reach the server. The browser checks pass, the server says 401, and the page shows its message.',
      explain: 'The message does not say which field was wrong, which is a security requirement worth testing. Lab 06 checks the same 401 directly at the API, without a page.',
      demo: 'In the Command Log, point at the (xhr) POST 401 /api/login entry.',
      next: 'Lab 03: send money.' },
  }));

  Deck.slide(cyDemo({
    name: 'Lab 01', sub: '01-login.cy.js',
    cmds: [
        '# terminal 1: the app (leave it running)',
        'cd ~/playwright-cypress-webinar/wallet-lab',
        'npm start',
        '',
        '# terminal 2: watch it in the runner',
        H('npm run cy:open'),
        '# E2E Testing → Electron → 01-login.cy.js',
        '',
        '# or headless, this spec only',
        H('npx cypress run --spec cypress/e2e/01-login.cy.js')],
    expect: ['4 tests pass', 'Green in the runner', 'Exit code 0 headless'],
    watch: ['(xhr) POST 401 in the wrong-password test', 'No request in the empty-fields test'],
    notes: { time: '1 min',
      say: 'Checkpoint: everyone runs lab 01 now. Terminal 1 keeps Wallet Lab running; terminal 2 runs Cypress.',
      explain: 'If npm start says the port is busy, the app is already running in another terminal: reuse it. If cy:open shows no specs, check you are in the wallet-lab folder. cypress run without --browser uses Electron, the same as npm run test:cy.',
      next: 'Lab 03: send money.' },
  }));

  Deck.slide(cyCode({
    title: '03 · Send money: the actions',
    subtitle: 'Demo · npm run cy:open · 03-send-money',
    blocks: [
      { title: 'cypress/e2e/03-send-money.cy.js', lang: 'js', lines: [
        'beforeEach(() => {',
        "  cy.visit('/login');",
        '  // type email and password, click Sign in',
        H("  cy.get('[data-cy=welcome]')"),
        H("    .should('have.text', 'Welcome back, Asha');"),
        '});', '',
        "it('a payment succeeds …', () => {",
        "  cy.get('[data-cy=payee]').select('ravi');",
        "  cy.get('[data-cy=amount]').type('1500');",
        "  cy.get('[data-cy=note]').type('Rent share');",
        H("  cy.contains('button', 'Send money').click();")] },
    ],
    points: [
      'Sign in before every test',
      'Wait for the welcome before acting',
      'Choose Ravi Kumar',
      'Enter ₹1,500 and a note',
      'Send the payment',
    ],
    notes: { time: '3 min',
      say: 'Business question: does a payment move the money? First the actions, then on the next slide the proof.',
      explain: 'The beforeEach ends with an assertion on the welcome heading. Without it, the first test command could run while the dashboard is still loading payees. Ending setup with an assertion is a good habit in every hook.',
      demo: 'Run 03-send-money and pause on the click step in the log.',
      next: 'Proving the outcome.' },
  }));

  Deck.slide(cyCode({
    title: '03 · Send money: prove the outcome',
    blocks: [
      { title: 'cypress/e2e/03-send-money.cy.js', lang: 'js', lines: [
        "cy.get('[data-cy=payment-status]')",
        H("  .invoke('text')"),
        H("  .should('match',"),
        H("  /^₹1,500.00 sent to Ravi Kumar\\. Reference PAY-\\d{4}\\.$/);"), '',
        "cy.get('[data-cy=balance]')",
        H("  .should('have.attr', 'data-amount', '23500');"), '',
        "cy.get('[data-cy=txn-row]').should('have.length', 4)",
        '  .first()',
        "  .should('contain.text', 'To Ravi Kumar')",
        "  .and('contain.text', '−₹1,500.00');"] },
    ],
    points: [
      'invoke reads the status text',
      'Regex: exact message, any reference',
      'Balance falls 25,000 → 23,500',
      'A fourth row appears',
      'Newest first: to Ravi, minus ₹1,500',
    ],
    notes: { time: '4 min',
      say: 'Three proofs: the message, the balance and the history. Together they say the payment happened, once, to the right person.',
      explain: 'The reference is random (PAY-4821), so a regex matches its shape. invoke(\'text\') is a query, so with should it retries for the 2 s the server takes. 23500 is written as a fixed expected value, not computed from the page, so a wrong deduction cannot hide.',
      demo: 'Watch the should entry spin for about 2 seconds, then turn green.',
      misconception: '“Compute the expected balance from the page.” If the app is wrong, the test copies its mistake.',
      next: 'Lab 04: validation rules.' },
  }));

  Deck.slide(cyDemo({
    name: 'Lab 03', sub: '03-send-money.cy.js',
    cmds: [
        '# terminal 1: the app (leave it running)',
        'cd ~/playwright-cypress-webinar/wallet-lab',
        'npm start',
        '',
        '# terminal 2: watch it in the runner',
        H('npm run cy:open'),
        '# E2E Testing → Electron → 03-send-money.cy.js',
        '',
        '# or headless, this spec only',
        H('npx cypress run --spec cypress/e2e/03-send-money.cy.js')],
    expect: ['1 test passes, about 3 s', 'Green in the runner', 'Exit code 0 headless'],
    watch: ['should spins for about 2 s', 'Balance 23,500, four rows'],
    notes: { time: '1 min',
      say: 'Checkpoint: everyone runs lab 03 now. Terminal 1 keeps Wallet Lab running; terminal 2 runs Cypress.',
      explain: 'If npm start says the port is busy, the app is already running in another terminal: reuse it. If cy:open shows no specs, check you are in the wallet-lab folder. cypress run without --browser uses Electron, the same as npm run test:cy.',
      next: 'Lab 04: validation rules.' },
  }));

  Deck.slide(cyCode({
    title: '04 · The rules as a table of cases',
    subtitle: 'Demo · npm run cy:open · 04-validation',
    blocks: [
      { title: 'cypress/e2e/04-validation.cy.js', lang: 'js', lines: [
        'const cases = [',
        "  { amount: '',",
        "    message: 'Enter an amount.' },",
        "  { amount: '0',",
        "    message: 'Enter an amount greater than zero.' },",
        "  { amount: '12.345',",
        "    message: 'Use at most two decimal places.' },",
        H("  { amount: '10000.01',"),
        H("    message: 'The limit per payment is ₹10,000.' },"),
        '];'] },
    ],
    points: [
      'One object per business rule',
      'Input and expected message together',
      'Empty, zero, decimals, over the limit',
      'Adding a rule = adding a line',
      'Reviewers read rules, not code',
    ],
    notes: { time: '2 min',
      say: 'The four amount rules from the README become data. A product owner can read this array and say whether it is complete.',
      explain: 'This is data-driven testing with plain JavaScript; no plugin is needed. 10000.01 sits just above the limit; the boundary itself is tested separately.',
      next: 'One named test per case.' },
  }));

  Deck.slide(cyCode({
    title: '04 · One named test per case',
    blocks: [
      { title: 'cypress/e2e/04-validation.cy.js', lang: 'js', lines: [
        'cases.forEach(c => {',
        H('  it(`amount "${c.amount}" is rejected`, () => {'),
        "    cy.get('[data-cy=payee]').select('meera');",
        H("    if (c.amount) cy.get('[data-cy=amount]')"),
        H('      .type(c.amount);'),
        "    cy.contains('button', 'Send money').click();",
        "    cy.get('[data-cy=amount-error]')",
        "      .should('have.text', c.message);",
        "    cy.get('[data-cy=balance]')",
        "      .should('have.attr', 'data-amount', '25000');",
        '  });',
        '});'] },
    ],
    points: [
      'forEach writes one it per case',
      'The name carries the input',
      'type(\'\') is an error: skip it if empty',
      'The message must match exactly',
      'The balance must not change',
    ],
    notes: { time: '3 min',
      say: 'Four tests from one loop, each with its own name in the report. A failure says exactly which amount broke.',
      explain: 'Cypress refuses to type an empty string, hence the if. The forEach runs while Mocha collects tests, which is fine because the cases array is plain data. The balance check proves a refused payment charges nothing.',
      demo: 'Show four separately named tests in the runner, each green.',
      next: 'The other side of the limit.' },
  }));

  Deck.slide(cyCode({
    title: '04 · Payee required, and the boundary',
    blocks: [
      { title: 'cypress/e2e/04-validation.cy.js', lang: 'js', lines: [
        "it('a payee is required', () => {",
        "  cy.get('[data-cy=amount]').type('100');",
        "  cy.contains('button', 'Send money').click();",
        H("  cy.get('[data-cy=payee-error]')"),
        H("    .should('have.text', 'Choose a payee.');"),
        '});', '',
        "it('exactly ₹10,000 is accepted', () => {",
        "  cy.get('[data-cy=payee]').select('meera');",
        H("  cy.get('[data-cy=amount]').type('10000');"),
        "  cy.contains('button', 'Send money').click();",
        "  cy.get('[data-cy=balance]')",
        H("    .should('have.attr', 'data-amount', '15000');"),
        '});'] },
    ],
    points: [
      'No payee: its own message',
      'The limit itself must pass',
      '₹10,000 is accepted, not refused',
      'Balance falls to 15,000',
      'Both sides of the limit are covered',
    ],
    notes: { time: '2 min',
      say: 'Boundary testing: 10,000.01 is refused, 10,000 exactly is accepted. Off-by-one bugs live right at the line.',
      explain: 'The rule says “at most ₹10,000”, so a developer writing < instead of <= would refuse the boundary. Only a test at exactly 10,000 catches it. The full test also checks the success message.',
      ask: 'Which other boundary is worth a test?', expect: '0.01, the smallest valid amount, and 2 decimals versus 3.',
      next: 'Lab 05: waiting for the outcome.' },
  }));

  Deck.slide(cyDemo({
    name: 'Lab 04', sub: '04-validation.cy.js',
    cmds: [
        '# terminal 1: the app (leave it running)',
        'cd ~/playwright-cypress-webinar/wallet-lab',
        'npm start',
        '',
        '# terminal 2: watch it in the runner',
        H('npm run cy:open'),
        '# E2E Testing → Electron → 04-validation.cy.js',
        '',
        '# or headless, this spec only',
        H('npx cypress run --spec cypress/e2e/04-validation.cy.js')],
    expect: ['6 tests pass', 'Green in the runner', 'Exit code 0 headless'],
    watch: ['Four named amount tests', 'Payee required, ₹10,000 accepted'],
    notes: { time: '1 min',
      say: 'Checkpoint: everyone runs lab 04 now. Terminal 1 keeps Wallet Lab running; terminal 2 runs Cypress.',
      explain: 'If npm start says the port is busy, the app is already running in another terminal: reuse it. If cy:open shows no specs, check you are in the wallet-lab folder. cypress run without --browser uses Electron, the same as npm run test:cy.',
      next: 'Lab 05: waiting.' },
  }));

  Deck.slide(cyCode({
    title: '05 · Wait for the outcome, not the time',
    subtitle: 'Demo · npm run cy:open · 05-waiting',
    blocks: [
      { title: 'cypress/e2e/05-waiting.cy.js', lang: 'js', lines: [
        "cy.get('[data-cy=payee]').select('power');",
        "cy.get('[data-cy=amount]').type('1850');",
        "cy.contains('button', 'Send money').click();", '',
        '// while the server works (about 2 s)',
        "cy.get('[data-cy=send-button]')",
        "  .should('be.disabled').and('have.text', 'Processing…');",
        "cy.get('[data-cy=payment-status]')",
        "  .should('have.text', 'Processing payment…');", '',
        '// no cy.wait(2000)',
        H("cy.get('[data-cy=payment-status]')"),
        H("  .should('contain.text', 'sent to City Power Ltd');"),
        "cy.get('[data-cy=send-button]').should('be.enabled');"] },
    ],
    points: [
      'Pay City Power ₹1,850',
      'The button shows it is busy',
      'The status says Processing',
      'Retry until the result arrives',
      'The button is ready again',
    ],
    notes: { time: '4 min',
      say: 'Two seconds of server time. We check the busy state, then let the query retry until the outcome appears. No fixed sleep.',
      explain: 'cy.wait(2000) would always cost 2 s, and still fail on a day the server takes 3. The retrying query costs exactly as long as the server needs, up to the timeout. Checking the busy state also proves a user cannot pay twice by clicking again.',
      ask: 'What if the payment took 6 seconds?', expect: 'The status check fails after 4 s unless that query gets { timeout: 10000 }.',
      misconception: '“cy.wait(2000) is fine for a 2-second server.” It is slower and breaks when the server slows down.',
      next: 'Timeouts: where each one applies.' },
  }));

  Deck.slide(cyDemo({
    name: 'Lab 05', sub: '05-waiting.cy.js',
    cmds: [
        '# terminal 1: the app (leave it running)',
        'cd ~/playwright-cypress-webinar/wallet-lab',
        'npm start',
        '',
        '# terminal 2: watch it in the runner',
        H('npm run cy:open'),
        '# E2E Testing → Electron → 05-waiting.cy.js',
        '',
        '# or headless, this spec only',
        H('npx cypress run --spec cypress/e2e/05-waiting.cy.js')],
    expect: ['1 test passes, about 3 s', 'Green in the runner', 'Exit code 0 headless'],
    watch: ['Processing… then enabled again', 'No cy.wait(2000) anywhere'],
    notes: { time: '1 min',
      say: 'Checkpoint: everyone runs lab 05 now. Terminal 1 keeps Wallet Lab running; terminal 2 runs Cypress.',
      explain: 'If npm start says the port is busy, the app is already running in another terminal: reuse it. If cy:open shows no specs, check you are in the wallet-lab folder. cypress run without --browser uses Electron, the same as npm run test:cy.',
      next: 'Timeouts.' },
  }));

  Deck.slide(cyCode({
    title: 'Timeouts: one budget per check',
    blocks: [
      { title: 'Config and per-command', lang: 'js', lines: [
        '// config: every query and assertion',
        'defaultCommandTimeout: 4000,', '',
        '// only this slow check gets longer',
        H("cy.get('[data-cy=payment-status]',"),
        H('  { timeout: 10000 })'),
        "  .should('contain.text', 'sent');", '',
        '// try it with a slow server:',
        '// PAYMENT_DELAY_MS=6000 npm start'] },
    ],
    points: [
      'A default for the whole suite',
      'A longer budget for one query',
      'Its assertion shares that budget',
      'Leave the rest of the suite fast',
      'Wallet Lab can simulate a slow server',
    ],
    notes: { time: '1.5 min',
      say: 'Raise the timeout only where the app is known to be slow, not for the whole suite. A suite-wide 30 s timeout makes every real failure take 30 s to report.',
      explain: 'The timeout option goes on the query; the should after it inherits it. cy.visit has pageLoadTimeout, cy.request has responseTimeout, cy.wait(\'@alias\') has requestTimeout and responseTimeout. Restart Wallet Lab with PAYMENT_DELAY_MS=6000 to watch lab 05 fail, then pass with the longer timeout.',
      demo: 'Optional: restart the server with a 6 s delay; run 05 and show the timeout message.',
      next: 'Isolation: what Cypress clears between tests.' },
  }));

  /* ---------- Isolation, sessions, commands ---------- */
  Deck.slide(cyDemo({
    name: 'A slow server', sub: 'Optional · watch lab 05 time out',
    cmds: [
        '# terminal 1: stop the app (Ctrl+C), restart slow',
        H('PAYMENT_DELAY_MS=6000 npm start'),
        '',
        '# terminal 2',
        H('npx cypress run --spec cypress/e2e/05-waiting.cy.js'),
        '',
        '# afterwards: restart at normal speed',
        'npm start'],
    expect: ['Lab 05 fails after 4 s', '“Timed out retrying after 4000ms”', 'Passes again at normal speed'],
    watch: ['Add { timeout: 10000 } to see it pass'],
    notes: { time: '1 min',
      say: 'Optional: make the server slower than the timeout and watch lab 05 fail, then put the speed back.',
      explain: 'This shows the difference between a test bug and a slow environment: the test is correct, the budget is too small for this server. Restart with plain npm start before moving on, or later labs slow down too.',
      next: 'Isolation: what Cypress clears between tests.' },
  }));

  Deck.slide(T.diagram({
    title: 'Test isolation: every test starts on a blank page',
    svg: Dg.svg(1400, 420,
      TX(0, 28, 'Before each test', { size: 26, weight: 700, step: 1 }) +
      chain([
        { label: 'about:blank', sub: 'page cleared', icon: 'layout', kind: 'data' },
        { label: 'Cookies cleared', sub: 'all domains', icon: 'lock', kind: 'data' },
        { label: 'Storage cleared', sub: 'local + session', icon: 'db', kind: 'data' },
        { label: 'Intercepts reset', sub: 'aliases, stubs too', icon: 'gear', kind: 'data' },
      ], { w: 290, gap: 80, y: 45, h: 120, from: 1 }) +
      TX(0, 240, 'Then your test', { size: 26, weight: 700, step: 5 }) +
      chain([{ label: 'cy.visit', icon: 'globe' }, { label: 'Sign in again' }, { label: 'Pay, assert' }, { label: 'Independent', kind: 'ok', icon: 'check' }],
        { w: 290, gap: 80, y: 257, h: 100, from: 5, reveal: false }) +
      TX(1400, 405, 'Wallet Lab keeps the user in sessionStorage, so every test signs in.', { anchor: 'end', size: 22, step: 6 }),
      { title: 'Before each test Cypress clears the page, cookies, storage and intercepts; each test then visits and signs in again' }),
    notes: { time: '2 min',
      say: 'With testIsolation true, Cypress wipes the browser state before each test. Wallet Lab keeps the signed-in user in sessionStorage, so it is gone, and every test signs in again in its beforeEach.',
      explain: 'IndexedDB is not cleared. The server side is your job: Wallet Lab’s server is stateless, so test A’s payment never affects test B. With testIsolation false, tests share the page and depend on order, which Cypress discourages.',
      misconception: '“Sign in once in before() and reuse it.” Isolation wipes it before the second test.',
      next: 'Signing in faster.' },
  }));

  Deck.slide(cyCode({
    title: 'Skip the form: set the signed-in state',
    subtitle: 'Pattern · not in the Wallet Lab specs',
    blocks: [
      { title: 'Sign in through storage', lang: 'js', lines: [
        'beforeEach(() => {',
        "  cy.visit('/', {",
        '    onBeforeLoad(win) {',
        H("      win.sessionStorage.setItem('walletUser',"),
        H('        JSON.stringify({ name: \'Asha\','),
        H("          email: 'asha@walletlab.test' }));"),
        '    },',
        '  });',
        "  cy.contains('h1', 'Welcome back, Asha');",
        '});'] },
    ],
    points: [
      'Wallet Lab keeps the user in sessionStorage',
      'onBeforeLoad runs before page scripts',
      'The page sees a signed-in user',
      'Seconds saved in every test',
      'Lab 01 still tests the real form',
    ],
    notes: { time: '1.5 min',
      say: 'Only lab 01 is about the sign-in form. Other tests just need to be signed in, so they can set the same state the app sets after a successful sign-in.',
      explain: 'This works because Wallet Lab trusts sessionStorage, a training shortcut. A real app keeps a session cookie or token from the server, so you would call the login API with cy.request (module 3) and keep the cookie. Either way, one test still covers the real form.',
      misconception: '“Shortcuts make the test less real.” They make other tests faster; the form keeps its own test.',
      next: 'cy.session: sign in once, restore after.' },
  }));

  Deck.slide(cyCode({
    title: 'cy.session: sign in once, restore after',
    subtitle: 'Pattern · not in the Wallet Lab specs',
    blocks: [
      { title: 'Cache the signed-in state', lang: 'js', lines: [
        H("const signIn = () => cy.session('asha', () => {"),
        "  cy.visit('/login');",
        "  cy.get('[data-cy=login-email]')",
        "    .type('asha@walletlab.test');",
        "  cy.get('[data-cy=login-password]')",
        "    .type('Wallet@2026');",
        "  cy.contains('button', 'Sign in').click();",
        "  cy.location('pathname').should('eq', '/');",
        '});', '',
        H("beforeEach(() => { signIn(); cy.visit('/'); });")] },
    ],
    points: [
      'First call runs the steps, saves state',
      'Later calls restore it instantly',
      'Saves cookies, local and session storage',
      'Page is blank afterwards: visit again',
      'Add validate() to re-check the session',
    ],
    notes: { time: '2 min',
      say: 'cy.session runs the sign-in once, saves the browser state under an id, and restores it in every later test. The real form is used, but only once per spec run.',
      explain: 'The id (asha) keys the cache; use different ids for different users. cacheAcrossSpecs: true shares it between spec files. A validate callback, for example a request that must return 200, makes Cypress redo the sign-in when the saved session no longer works.',
      misconception: '“cy.session turns off isolation.” Each test still starts clean; only the saved state is put back.',
      next: 'Naming a repeated flow: custom commands.' },
  }));

  Deck.slide(cyCode({
    title: 'Custom commands: name a repeated flow',
    subtitle: 'Pattern · Wallet Lab keeps every step in the spec',
    blocks: [
      { title: 'cypress/support/commands.js', lang: 'js', lines: [
        H("Cypress.Commands.add('signIn', (email, password) => {"),
        "  cy.visit('/login');",
        "  cy.get('[data-cy=login-email]').type(email);",
        "  cy.get('[data-cy=login-password]').type(password);",
        "  cy.contains('button', 'Sign in').click();",
        "  cy.get('[data-cy=welcome]').should('be.visible');",
        '});', '',
        '// in a spec',
        'beforeEach(() => {',
        H("  cy.signIn('asha@walletlab.test', 'Wallet@2026');"),
        '});'] },
    ],
    points: [
      'Commands.add names a reusable flow',
      'It lives in the support folder',
      'Every spec can call cy.signIn',
      'Ends with an assertion, like a hook',
      'Too many hide what a test does',
    ],
    notes: { time: '1.5 min',
      say: 'Wallet Lab repeats the sign-in in each beforeEach on purpose, so you see every step. In a real suite you would name it once.',
      explain: 'Custom commands need supportFile, which Wallet Lab turns off; set supportFile: \'cypress/support/e2e.js\' and import commands.js from it. Keep commands for flows, not for single lines. Playwright’s equivalent is a custom fixture or a helper function.',
      misconception: '“Wrap every action in a custom command.” Readers then have to open another file to understand a test.',
      next: 'Running from the command line.' },
  }));

  /* ---------- Run and create ---------- */
  Deck.slide(cyCode({
    title: 'Run from the command line',
    blocks: [
      { title: 'Terminal', lang: 'text', lines: [
        '# every spec, headless Electron',
        'npm run test:cy', '',
        '# one spec',
        H('npx cypress run --spec cypress/e2e/03-send-money.cy.js'), '',
        '# another browser, with a window',
        'npx cypress run --browser chrome --headed', '',
        '# override a setting for this run',
        'npx cypress run --config defaultCommandTimeout=8000'] },
    ],
    points: [
      'test:cy runs the whole suite',
      '--spec picks a file or a glob',
      '--browser picks the engine',
      '--headed shows the window',
      '--config changes one setting',
    ],
    notes: { time: '1.5 min',
      say: 'These four flags cover daily use. --spec is the one you will use most while fixing a test.',
      explain: '--spec accepts globs, such as \'cypress/e2e/0[1-3]*.cy.js\'. --config is how CI points the same suite at another baseUrl. Exit code 0 means every test passed; anything else is the count of failures.',
      demo: 'npx cypress run --spec cypress/e2e/03-send-money.cy.js; point at the summary table.',
      next: 'Create: recording a first draft with Studio.' },
  }));

  Deck.slide(cyDemo({
    name: 'All labs, headless', sub: 'The whole suite, as CI runs it',
    cmds: [
        '# terminal 1: the app (leave it running)',
        'cd ~/playwright-cypress-webinar/wallet-lab',
        'npm start',
        '',
        '# terminal 2: every spec in cypress/e2e',
        H('npm run test:cy'),
        '',
        '# same thing, spelled out',
        'npx cypress run --e2e --browser electron'],
    expect: ['7 specs, 20 tests, all passing', 'A summary table at the end', 'Exit code 0'],
    watch: ['The red demo is not included'],
    notes: { time: '1 min',
      say: 'The whole suite in one command, headless, as a CI job would run it.',
      explain: 'Counts: 01 has 4 tests, 02 has 1, 03 has 1, 04 has 6, 05 has 1, 06 has 4, 07 has 3: 20 in all. The deliberate failure lives in cypress/defects, which this config does not include.',
      next: 'Create: Cypress Studio.' },
  }));

  Deck.slide(T.bulletsSlide({
    title: 'Cypress Studio: record a first draft',
    items: [
      { t: 'Built into the App', sub: 'on by default since Cypress 15.4', em: 'app' },
      { t: 'Click and type in the app', sub: 'Studio writes cy commands as you go', em: 'tap' },
      { t: 'Add assertions by right-click', sub: 'pick have.text, be.visible…', em: 'check' },
      { t: 'Saved into the spec file', sub: 'plain code you can edit', em: 'file' },
      { t: 'Review before you commit', sub: 'selectors, outcomes, names', em: 'search' },
    ],
    notes: { time: '1.5 min',
      say: 'Studio is Cypress’s recorder, the cousin of Playwright’s codegen. It records what you do in the runner and writes the commands into your spec.',
      explain: 'Start it from a test in the runner (edit in Studio) or create a new test with it. It prefers data-cy selectors when they exist, which Wallet Lab has. Recorded steps prove actions, not outcomes: add the business assertions yourself.',
      demo: 'Optional: open 02-locators, start Studio on the test, click the amount field and type 50; show the generated lines.',
      misconception: '“Recorded tests are finished tests.” They need assertions on what the user should see.',
      next: 'Plain-language steps with cy.prompt.' },
  }));

  Deck.slide(T.bulletsSlide({
    title: 'cy.prompt: plain-language steps (beta)',
    items: [
      { t: 'Write steps in English', sub: "cy.prompt(['sign in as asha', 'send ₹1,500 to Ravi'])", em: 'chat' },
      { t: 'AI turns them into commands', sub: 'the Command Log shows each one', em: 'spark' },
      { t: 'Shows the code it generated', sub: 'copy it into the spec to keep it', em: 'code' },
      { t: 'Self-heals small UI changes', sub: 'healed steps are marked in the log', em: 'flow' },
      { t: 'Beta: check requirements first', sub: 'docs.cypress.io/api/commands/prompt', em: 'alert' },
    ],
    notes: { time: '1.5 min',
      say: 'cy.prompt is the newest way to create tests: you describe steps in plain language and Cypress works out the commands.',
      explain: 'It was released as experimental, reached beta in Cypress 15.13, and needs an AI service behind it, so check the current requirements and data policy before using it at work. Treat it like Studio: a fast first draft that a person reviews, with outcome assertions written deliberately.',
      misconception: '“AI-written steps need no review.” The assertions still decide what the test proves.',
      next: 'Module 3: API, network control and debugging.' },
  }));

  /* ============================================================ 3 · CYPRESS API, NETWORK, DEBUGGING */
  Deck.chapter({ title: 'Cypress: API, network control, debugging', num: 3 });

  Deck.slide(T.opener({ question: 'Two ways to work with HTTP: send it yourself, or catch what the page sends.',
    notes: { time: '30 s', say: 'cy.request sends HTTP from Node, with no page. cy.intercept catches the requests the page sends, to watch, wait for or replace them. Then we debug a failing payment; Playwright debugs the same one after the break.', next: 'Where each tool sits.' } }));

  Deck.slide(T.diagram({
    title: 'Two network tools, two places',
    svg: Dg.svg(1400, 470,
      Dg.boundary(0, 10, 640, 440, { label: 'cy.request: your spec calls the API', step: 1 }) +
      N({ x: 30, y: 70, w: 260, h: 110, label: 'Your spec', sub: 'cy.request(…)', icon: 'code', kind: 'data', step: 1 }) +
      N({ x: 350, y: 70, w: 260, h: 110, label: 'Cypress Node', sub: 'sends the HTTP', icon: 'server', step: 1 }) +
      N({ x: 190, y: 290, w: 260, h: 110, label: 'Wallet Lab API', sub: '/api/…', icon: 'db', step: 2 }) +
      A(290, 125, 350, 125, { step: 1 }) +
      A(480, 180, 400, 290, { label: 'request', ldx: 62, ldy: 0, step: 2 }) +
      A(240, 290, 160, 180, { kind: 'res', label: 'response', ldx: -70, ldy: 0, step: 2 }) +
      TX(30, 435, 'No page, no browser rules.', { size: 22, weight: 600, step: 3 }) +
      Dg.boundary(720, 10, 680, 440, { label: 'cy.intercept: the page calls the API', step: 4 }) +
      N({ x: 750, y: 70, w: 260, h: 110, label: 'Wallet Lab page', sub: 'fetch(…)', icon: 'layout', step: 4 }) +
      N({ x: 1100, y: 70, w: 270, h: 110, label: 'Cypress proxy', sub: 'your intercept rules', icon: 'shield', kind: 'ctl', step: 5 }) +
      N({ x: 1100, y: 290, w: 270, h: 110, label: 'Wallet Lab API', sub: 'or your stub', icon: 'db', step: 6 }) +
      A(1010, 125, 1100, 125, { label: 'request', step: 5 }) +
      A(1235, 180, 1235, 290, { label: 'pass on', ldx: 60, ldy: 6, step: 6 }) +
      TX(750, 435, 'Watch it, wait for it, or replace it.', { size: 22, weight: 600, step: 7 }),
      { title: 'Left: cy.request sends HTTP from Cypress Node to the API. Right: the page sends requests through the Cypress proxy, where intercept rules apply' }),
    notes: { time: '2 min',
      say: 'Left: cy.request. Your spec asks Cypress’s Node process to send HTTP, and the response comes back to the spec. No page is involved. Right: cy.intercept. The page sends its own requests, and they pass through the Cypress proxy, where your rules can watch or answer them.',
      explain: 'This is why cy.request never appears in cy.intercept: it does not go through the page. Because cy.request runs in Node, CORS does not apply, and cookies are shared with the browser so a session created by cy.request is seen by the page.',
      misconception: '“Stub cy.request with cy.intercept.” Intercept only sees the page’s traffic.',
      next: 'cy.request first.' },
  }));

  /* ---------- API testing with cy.request ---------- */
  Deck.slide(cyCode({
    title: 'cy.request: three ways to call it',
    blocks: [
      { title: 'Forms', lang: 'js', lines: [
        '// 1. URL only: a GET',
        "cy.request('/api/payees');", '',
        '// 2. method, URL, body',
        "cy.request('POST', '/api/payments',",
        "  { payeeId: 'ravi', amount: 1500 });", '',
        '// 3. an options object',
        H('cy.request({'),
        H("  method: 'POST', url: '/api/login',"),
        "  body: { email: 'asha@walletlab.test',",
        "          password: 'wrong' },",
        H('  failOnStatusCode: false,'),
        '});'] },
    ],
    points: [
      'Relative URLs use baseUrl',
      'An object body is sent as JSON',
      'Options object for full control',
      'Yields one response object',
      'Runs once: it does not retry',
    ],
    notes: { time: '1.5 min',
      say: 'Three forms, from shortest to most flexible. The options object is the one for negative tests, because it can turn off failOnStatusCode.',
      explain: 'Other useful options: headers, qs for query strings, auth, form: true for form-encoded bodies, and timeout. cy.request waits for the response up to responseTimeout (30 s), which covers Wallet Lab’s 2-second payment.',
      next: 'What the response holds.' },
  }));

  Deck.slide(cyCode({
    title: 'What the response holds',
    blocks: [
      { title: 'One response object', lang: 'js', lines: [
        "cy.request('/api/payees').then(response => {",
        H('  response.status     // 200'),
        H('  response.body       // [{ id, name, account } ×3]'),
        "  response.headers    // { 'content-type': … }",
        '  response.duration   // milliseconds',
        '});', '',
        '// one field, with retries on the check',
        H("cy.request('/api/payees').its('body')"),
        "  .should('have.length', 3);"] },
    ],
    points: [
      'status: the HTTP status code',
      'body: parsed JSON',
      'headers: response headers',
      'duration: how long it took',
      'its() picks one field to assert',
    ],
    notes: { time: '1.5 min',
      say: 'The response has four fields you will use. body is already parsed JSON, so you check fields directly.',
      explain: 'its(\'body\') is a query, so the should after it retries, but only re-reads the same response: the request itself is not sent again. Use .then() when you want several expects on one response, as lab 06 does.',
      misconception: '“its() re-sends the request until it passes.” It re-reads the yielded value only.',
      next: 'Lab 06: read the payees.' },
  }));

  Deck.slide(cyCode({
    title: '06 · The payees API returns three payees',
    subtitle: 'Demo · npm run cy:open · 06-api',
    blocks: [
      { title: 'cypress/e2e/06-api.cy.js', lang: 'js', lines: [
        '// no page, no UI',
        "it('the payees API returns three payees', () => {",
        H("  cy.request('/api/payees').then(response => {"),
        H('    expect(response.status).to.eq(200);'),
        '    expect(response.body).to.have.length(3);',
        '    expect(response.body[0])',
        "      .to.include({ id: 'ravi', name: 'Ravi Kumar' });",
        '  });',
        '});'] },
    ],
    points: [
      'A GET with no page open',
      'Status must be 200',
      'Exactly three payees',
      'The first is Ravi Kumar',
      'include ignores extra fields',
    ],
    notes: { time: '2 min',
      say: 'An API test in Cypress: no cy.visit, no clicks. The runner’s app panel stays blank.',
      explain: 'to.include checks only the named fields, so adding a new field to the API does not break the test. expect inside .then() is right here: the response is final, so there is nothing to wait for.',
      demo: 'Run 06-api. Click the cy.request entry in the log and show request and response in the DevTools console.',
      next: 'Creating a payment through the API.' },
  }));

  Deck.slide(cyCode({
    title: '06 · A valid payment returns 201',
    blocks: [
      { title: 'cypress/e2e/06-api.cy.js', lang: 'js', lines: [
        H("cy.request('POST', '/api/payments',"),
        H("  { payeeId: 'ravi', amount: 1500 })"),
        '  .then(response => {',
        H('    expect(response.status).to.eq(201);'),
        '    expect(response.body).to.include({',
        "      payee: 'Ravi Kumar',",
        '      amount: 1500,',
        "      status: 'SUCCESS',",
        '    });',
        '    expect(response.body.reference)',
        H('      .to.match(/^PAY-\\d{4}$/);'),
        '  });'] },
    ],
    points: [
      'POST the same body the page sends',
      '201 Created, after about 2 s',
      'Payee name resolved from the id',
      'Amount and status echoed back',
      'Reference has the PAY-#### shape',
    ],
    notes: { time: '2 min',
      say: 'The same payment as lab 03, but straight to the API. It checks the contract the page relies on.',
      explain: 'API tests are fast and precise: when lab 03 fails and lab 06 passes, the problem is in the page, not the server. The reference is random, so a regex checks its shape.',
      next: 'Negative API tests.' },
  }));

  Deck.slide(cyCode({
    title: '06 · Over the limit: expect a 400',
    blocks: [
      { title: 'cypress/e2e/06-api.cy.js', lang: 'js', lines: [
        'cy.request({',
        "  method: 'POST', url: '/api/payments',",
        H('  failOnStatusCode: false,'),
        "  body: { payeeId: 'ravi', amount: 10000.01 },",
        '}).then(response => {',
        H('  expect(response.status).to.eq(400);'),
        '  expect(response.body).to.deep.eq({',
        "    error: 'Amount must be between ₹0.01 and ₹10,000.',",
        '  });',
        '});'] },
    ],
    points: [
      'By default a 4xx or 5xx fails the test',
      'failOnStatusCode: false lets it through',
      'Then assert the status yourself',
      'deep.eq: the whole error body',
      'The server enforces the rule too',
    ],
    notes: { time: '2 min',
      say: 'cy.request treats any error status as a failure, which is right for setup calls. For a negative test, turn that off and check the 400 yourself.',
      explain: 'This proves the limit is enforced on the server, not only in the browser. Someone calling the API directly cannot pay ₹10,000.01. deep.eq compares the whole body, so an extra or changed field would be noticed.',
      misconception: '“Browser validation is enough.” Anyone can call the API without the page.',
      next: 'A short form for a status check.' },
  }));

  Deck.slide(cyCode({
    title: '06 · Wrong password: expect a 401',
    blocks: [
      { title: 'cypress/e2e/06-api.cy.js', lang: 'js', lines: [
        "it('the login API rejects a wrong password', () => {",
        '  cy.request({',
        "    method: 'POST', url: '/api/login',",
        '    failOnStatusCode: false,',
        "    body: { email: 'asha@walletlab.test',",
        "            password: 'wrong' },",
        H("  }).its('status').should('eq', 401);"),
        '});'] },
    ],
    points: [
      'Same request the sign-in form sends',
      'failOnStatusCode: false for a 401',
      'its picks the status',
      'should compares it',
      'One line when one field matters',
    ],
    notes: { time: '1 min',
      say: 'When only the status matters, its plus should is shorter than a .then() block.',
      explain: 'Lab 01 showed the page’s side of this 401: the “Email or password is incorrect.” message. Together they cover both halves: the server refuses, and the page explains.',
      next: 'Using the API to set up a UI test.' },
  }));

  Deck.slide(cyDemo({
    name: 'Lab 06', sub: '06-api.cy.js',
    cmds: [
        '# terminal 1: the app (leave it running)',
        'cd ~/playwright-cypress-webinar/wallet-lab',
        'npm start',
        '',
        '# terminal 2: watch it in the runner',
        H('npm run cy:open'),
        '# E2E Testing → Electron → 06-api.cy.js',
        '',
        '# or headless, this spec only',
        H('npx cypress run --spec cypress/e2e/06-api.cy.js')],
    expect: ['4 tests pass', 'Green in the runner', 'Exit code 0 headless'],
    watch: ['App panel stays blank: no page', 'Click cy.request to see the response'],
    notes: { time: '1 min',
      say: 'Checkpoint: everyone runs lab 06 now. No page is opened. Terminal 1 keeps Wallet Lab running; terminal 2 runs Cypress.',
      explain: 'If npm start says the port is busy, the app is already running in another terminal: reuse it. If cy:open shows no specs, check you are in the wallet-lab folder. cypress run without --browser uses Electron, the same as npm run test:cy.',
      next: 'Using the API for setup.' },
  }));

  Deck.slide(cyCode({
    title: 'API for setup, UI for the check',
    subtitle: 'Pattern · not in the Wallet Lab specs',
    blocks: [
      { title: 'Sign in through the API', lang: 'js', lines: [
        "cy.request('POST', '/api/login', {",
        "  email: 'asha@walletlab.test',",
        "  password: 'Wallet@2026',",
        H("}).its('body.user').then(user => {"),
        "  cy.visit('/', {",
        '    onBeforeLoad(win) {',
        H("      win.sessionStorage.setItem('walletUser',"),
        H('        JSON.stringify(user));'),
        '    },',
        '  });',
        '});',
        "cy.contains('h1', 'Welcome back, Asha');"] },
    ],
    points: [
      'Real sign-in call, no form',
      'its takes the user from the body',
      'Store it where the app keeps it',
      'Open the dashboard signed in',
      'Fast setup, real UI check',
    ],
    notes: { time: '1.5 min',
      say: 'Use the API for steps that are not what the test is about, and the UI for what it is about. Here the API signs Asha in, and the test then checks the dashboard.',
      explain: 'In apps with a session cookie it is even simpler: cy.request stores the cookie in the browser, so cy.visit is already signed in. Combine this with cy.session to do it once per spec. In real apps the same pattern creates test data, such as a payee, before the UI test runs.',
      next: 'Network control with cy.intercept.' },
  }));

  /* ---------- Network control with cy.intercept ---------- */
  Deck.slide(T.diagram({
    title: 'cy.intercept: a rule in the proxy',
    svg: Dg.svg(1400, 500,
      SEQ([
        { label: 'Your spec', sub: 'spec iframe', kind: 'data' },
        { label: 'Wallet Lab page', sub: 'app iframe' },
        { label: 'Cypress proxy', sub: 'Node process', kind: 'ctl' },
        { label: 'Server', sub: 'server.js', kind: 'ok' },
      ], [
        { from: 0, to: 2, text: "intercept POST /api/payments as @pay" },
        { from: 1, to: 2, text: 'POST /api/payments' },
        { from: 2, to: 2, text: 'rule matches: record @pay' },
        { from: 2, to: 3, text: 'pass on (spy only)' },
        { from: 3, to: 2, text: '201 after 2 s', kind: 'res' },
        { from: 2, to: 1, text: 'response, real or stubbed', kind: 'res' },
        { from: 0, to: 2, text: "cy.wait('@pay') yields it" },
      ], { h: 500, y0: 140, dy: 50 }),
      { title: 'Sequence: the spec registers a rule, the page sends a request, the proxy records it, passes it on or stubs it, and cy.wait yields the interception' }),
    notes: { time: '2 min',
      say: 'Your spec registers a rule with the proxy. When the page sends a matching request, the proxy records it under the alias. If the rule has no response, it passes the request to the server: that is a spy. If the rule has a response, the server is never called: that is a stub. cy.wait then yields what was recorded.',
      explain: 'The proxy sees fetch and XHR, and also images, scripts and documents. Rules reset before every test with testIsolation. In Cypress 16, Chrome-family browsers use HTTP/2 by default; intercept works the same.',
      next: 'Which requests a rule matches.' },
  }));

  Deck.slide(cyCode({
    title: 'Matching: which requests a rule catches',
    blocks: [
      { title: 'Route matchers', lang: 'js', lines: [
        '// method + URL: the usual form',
        H("cy.intercept('GET', '/api/transactions');"), '',
        '// URL only: any method',
        "cy.intercept('/api/payees');", '',
        '// a glob for a family of URLs',
        "cy.intercept('GET', '/api/*');", '',
        '// an object for more fields',
        'cy.intercept({',
        "  method: 'POST', pathname: '/api/payments',",
        "}).as('pay');"] },
    ],
    points: [
      'Method and URL: the common case',
      'No method: matches every method',
      'Globs match many URLs',
      'An object matches path, query, headers',
      'Newest rule is checked first',
    ],
    notes: { time: '1.5 min',
      say: 'Most rules are method plus URL. Be specific: a loose rule can catch requests you did not mean to touch.',
      explain: 'A string URL matches as a substring or glob against the full URL; pathname matches the path exactly. If two rules match, the one defined last runs first, which lets a test override a default stub from a beforeEach.',
      misconception: '“The first rule I wrote wins.” The most recently defined matching rule handles the request first.',
      next: 'Spy: watch a real request.' },
  }));

  Deck.slide(cyCode({
    title: 'Spy: watch the real request, then wait for it',
    subtitle: 'Pattern · uses the real server',
    blocks: [
      { title: 'No stub: the server answers', lang: 'js', lines: [
        H("cy.intercept('POST', '/api/payments').as('pay');"), '',
        "cy.get('[data-cy=payee]').select('ravi');",
        "cy.get('[data-cy=amount]').type('1500');",
        "cy.contains('button', 'Send money').click();", '',
        H("cy.wait('@pay').its('response.statusCode')"),
        H("  .should('eq', 201);"),
        "cy.get('[data-cy=payment-status]')",
        "  .should('contain.text', 'sent to Ravi Kumar');"] },
    ],
    points: [
      'No response given: pass through',
      'The real server answers after 2 s',
      'cy.wait(@pay) waits for that response',
      'Check the status the page received',
      'Then check what the user sees',
    ],
    notes: { time: '1.5 min',
      say: 'An intercept without a response is a spy. The real request goes to the server, and cy.wait(\'@pay\') waits exactly until its response arrives.',
      explain: 'This is the right replacement for cy.wait(2000) when you need the network call to finish: it waits for the event, not for a guess. The UI assertion stays, because the user cares about the message, not the status code.',
      misconception: '“cy.wait(\'@pay\') and cy.wait(2000) are the same command.” One waits for an event, the other for time.',
      next: 'What cy.wait yields.' },
  }));

  Deck.slide(cyCode({
    title: 'What cy.wait(\'@alias\') yields: the interception',
    blocks: [
      { title: 'request and response', lang: 'js', lines: [
        "cy.wait('@pay').then(interception => {",
        "  interception.request.method   // 'POST'",
        H('  interception.request.body     // { payeeId, … }'),
        '  interception.response.statusCode  // 201',
        H('  interception.response.body    // { reference, … }'),
        '});', '',
        '// shorter, with a retrying check:',
        H("cy.wait('@pay').its('request.body')"),
        "  .should('deep.include',",
        "    { payeeId: 'ravi', amount: 1500 });"] },
    ],
    points: [
      'One object per matched request',
      'request: what the page sent',
      'response: what came back',
      'its() reaches one field',
      'Each cy.wait takes the next match',
    ],
    notes: { time: '1.5 min',
      say: 'cy.wait yields the interception: the request the page sent and the response it got. Checking request.body proves the page sent the right payee and amount.',
      explain: 'This catches bugs the UI hides, for example a page that shows ₹1,500 but sends 15000 paise. If the page sends the request twice, the second cy.wait(\'@pay\') yields the second one. cy.get(\'@pay.all\') yields every match.',
      next: 'Lab 07: stub a success.' },
  }));

  Deck.slide(cyCode({
    title: '07 · A stubbed success is fast and predictable',
    subtitle: 'Demo · npm run cy:open · 07-intercept',
    blocks: [
      { title: 'cypress/e2e/07-intercept.cy.js', lang: 'js', lines: [
        H("cy.intercept('POST', '/api/payments', {"),
        H('  statusCode: 201,'),
        H("  fixture: 'payment-success.json',"),
        H("}).as('pay');"), '',
        "cy.get('[data-cy=payee]').select('ravi');",
        "cy.get('[data-cy=amount]').type('1500');",
        "cy.contains('button', 'Send money').click();", '',
        "cy.wait('@pay').its('request.body')",
        "  .should('deep.include', { payeeId: 'ravi', amount: 1500 });",
        "cy.get('[data-cy=payment-status]').should('have.text',",
        "  '₹1,500.00 sent to Ravi Kumar. Reference PAY-0001.');"] },
    ],
    points: [
      'Stub: the server is never called',
      'Body comes from a fixture file',
      'No 2 s wait: instant answer',
      'Prove what the page sent',
      'Fixed reference: exact text check',
    ],
    notes: { time: '4 min',
      say: 'Now the rule has a response, so the server never sees the payment. The page gets a 201 with the fixture body immediately.',
      explain: 'Because the reference is fixed at PAY-0001, the test can check the whole message with have.text instead of a regex. The stub makes the test independent of the server’s speed and of random references. The real server is still covered by labs 03 and 06.',
      demo: 'Run 07-intercept. Open the Routes panel at the top of the Command Log: the rule, its alias and a count of 1. The XHR entry is marked as stubbed.',
      misconception: '“Stubbed tests prove the server works.” They prove the page handles that answer; keep real-server tests too.',
      next: 'Fixtures: stub data in files.' },
  }));

  Deck.slide(cyCode({
    title: 'Fixtures: stub data in files',
    blocks: [
      { title: 'The file, then two ways to use it', lang: 'js', lines: [
        '// cypress/fixtures/payment-success.json',
        '{ "reference": "PAY-0001", "payee": "Ravi Kumar",',
        '  "amount": 1500, "status": "SUCCESS" }', '',
        '// as a stub body',
        H("cy.intercept('POST', '/api/payments',"),
        H("  { fixture: 'payment-success.json' });"), '',
        '// as data in the test',
        H("cy.fixture('payment-success').then(p => {"),
        "  cy.contains(p.reference);",
        '});'] },
    ],
    points: [
      'JSON in cypress/fixtures/',
      'Shaped like the real API response',
      'fixture: in intercept sends it',
      'cy.fixture() reads it as data',
      'One place to update when APIs change',
    ],
    notes: { time: '1.5 min',
      say: 'A fixture is a file of test data. Keeping stub bodies in files makes tests shorter and keeps the data reviewable.',
      explain: 'The .json extension can be left out in cy.fixture. Fixtures can also be images or text files. Keep them in the same shape as the real API: if the API adds a required field, update the fixture, or the stub hides a real break.',
      misconception: '“Fixtures are a database seed.” They are files the test reads; nothing is written to the server.',
      next: 'Stub a failure.' },
  }));

  Deck.slide(cyCode({
    title: '07 · A failing payment service charges nothing',
    blocks: [
      { title: 'cypress/e2e/07-intercept.cy.js', lang: 'js', lines: [
        H("cy.intercept('POST', '/api/payments',"),
        H("  { statusCode: 503, body: '' }).as('pay');"), '',
        '// pay ₹1,500 to Ravi Kumar',
        "cy.wait('@pay');", '',
        "cy.get('[data-cy=payment-status]').should('have.text',",
        H("  'Payment service is unavailable. Nothing was charged.');"),
        "cy.get('[data-cy=balance]')",
        H("  .should('have.attr', 'data-amount', '25000');"),
        "cy.get('[data-cy=txn-row]').should('have.length', 3);"] },
    ],
    points: [
      'Stub a 503 with an empty body',
      'Wait until the page got it',
      'The user sees a clear message',
      'Balance unchanged: 25,000',
      'No new transaction row',
    ],
    notes: { time: '3 min',
      say: 'Failures are hard to create on a real server. A stub makes the payment service fail on demand, so we can check the page handles it safely.',
      explain: 'Three proofs: the message, the unchanged balance and the unchanged history. The empty body also tests that the page survives a response that is not JSON. This is the scenario a payments business cares most about: never show money as gone when it was not sent.',
      misconception: '“Error paths are rare, skip them.” They are where users lose trust and money.',
      next: 'Stub an empty list.' },
  }));

  Deck.slide(cyCode({
    title: '07 · An empty history shows the empty state',
    blocks: [
      { title: 'cypress/e2e/07-intercept.cy.js', lang: 'js', lines: [
        "it('an empty history shows the empty state', () => {",
        H("  cy.intercept('GET', '/api/transactions', [])"),
        "    .as('txns');",
        H('  cy.reload();'),
        "  cy.wait('@txns');",
        "  cy.get('[data-cy=txn-empty]')",
        "    .should('have.text', 'No transactions yet.');",
        '});'] },
    ],
    points: [
      'An array is a short stub body',
      'Reload: the page asks again',
      'Wait for the stubbed answer',
      'The empty state is shown',
      'No need to empty a real account',
    ],
    notes: { time: '2 min',
      say: 'Passing an array as the third argument is the shortest stub: a 200 with that JSON. The page already loaded in beforeEach, so we reload to make it ask again.',
      explain: 'The intercept must exist before the request happens, which is why it comes before cy.reload. Empty states, long lists and odd data are easy to create with stubs and hard to create in a shared test environment.',
      next: 'Changing a real response.' },
  }));

  Deck.slide(cyDemo({
    name: 'Lab 07', sub: '07-intercept.cy.js',
    cmds: [
        '# terminal 1: the app (leave it running)',
        'cd ~/playwright-cypress-webinar/wallet-lab',
        'npm start',
        '',
        '# terminal 2: watch it in the runner',
        H('npm run cy:open'),
        '# E2E Testing → Electron → 07-intercept.cy.js',
        '',
        '# or headless, this spec only',
        H('npx cypress run --spec cypress/e2e/07-intercept.cy.js')],
    expect: ['3 tests pass, fast', 'Green in the runner', 'Exit code 0 headless'],
    watch: ['Routes panel: rule, alias, count', 'Stubbed POST marked in the log'],
    notes: { time: '1 min',
      say: 'Checkpoint: everyone runs lab 07 now. Terminal 1 keeps Wallet Lab running; terminal 2 runs Cypress.',
      explain: 'If npm start says the port is busy, the app is already running in another terminal: reuse it. If cy:open shows no specs, check you are in the wallet-lab folder. cypress run without --browser uses Electron, the same as npm run test:cy.',
      next: 'Changing a real response.' },
  }));

  Deck.slide(cyCode({
    title: 'Change the real response: req.continue',
    subtitle: 'Pattern · not in the Wallet Lab specs',
    blocks: [
      { title: 'A low balance from the real server', lang: 'js', lines: [
        "cy.intercept('GET', '/api/account', req => {",
        '  req.continue(res => {',
        H('    res.body.balance = 500;'),
        '  });',
        "}).as('account');",
        "cy.reload(); cy.wait('@account');", '',
        "cy.get('[data-cy=payee]').select('ravi');",
        "cy.get('[data-cy=amount]').type('1500');",
        "cy.contains('button', 'Send money').click();",
        "cy.get('[data-cy=amount-error]')",
        H("  .should('have.text', 'Insufficient balance.');")] },
    ],
    points: [
      'A function handles the request',
      'continue sends it to the server',
      'Then edits the real response',
      'Balance becomes ₹500',
      'Proves the insufficient-balance rule',
    ],
    notes: { time: '2 min',
      say: 'A route handler can let the request reach the real server and then change one field of the answer. Here the account has only ₹500, so the page must refuse a ₹1,500 payment.',
      explain: 'Wallet Lab checks the balance in the browser, so no payment request is sent. Other handler tools: req.reply() answers without the server, req.headers can be changed before sending, and req.alias names a request dynamically.',
      misconception: '“To test a low balance, find an account with ₹500.” Edit the response instead.',
      next: 'Slow and failing networks.' },
  }));

  Deck.slide(cyCode({
    title: 'Slow it down: test the loading state',
    subtitle: 'Pattern · not in the Wallet Lab specs',
    blocks: [
      { title: 'A delayed stub', lang: 'js', lines: [
        "cy.intercept('GET', '/api/account', {",
        "  body: { name: 'Asha', balance: 25000 },",
        H('  delay: 3000,'),
        "}).as('account');",
        'cy.reload();', '',
        H("cy.get('[data-cy=balance]').should('have.text', '…');"),
        "cy.wait('@account');",
        "cy.get('[data-cy=balance]')",
        "  .should('have.text', '₹25,000.00');"] },
    ],
    points: [
      'delay holds the answer for 3 s',
      'The page shows its placeholder',
      'Prove the loading state exists',
      'Wait for the answer',
      'Then the real value appears',
    ],
    notes: { time: '1.5 min',
      say: 'Loading states flash by too fast to test on a fast server. A delay makes them stay long enough to check.',
      explain: 'Wallet Lab shows an ellipsis in the balance until GET /api/account answers. A test that checks it protects users on slow mobile networks from a blank or misleading screen. Keep delays short: they add directly to run time.',
      next: 'A network that fails completely.' },
  }));

  Deck.slide(cyCode({
    title: 'Simulate a network failure',
    subtitle: 'Pattern · not in the Wallet Lab specs',
    blocks: [
      { title: 'No response at all', lang: 'js', lines: [
        "cy.intercept('GET', '/api/account',",
        H('  { forceNetworkError: true }).as(\'account\');'),
        'cy.reload();',
        "cy.wait('@account');", '',
        "cy.get('[data-cy=balance]')",
        H("  .should('have.text', 'Balance unavailable');")] },
    ],
    points: [
      'forceNetworkError drops the connection',
      'fetch rejects in the page',
      'Like Wi-Fi failing mid-request',
      'The page shows a clear fallback',
      'Different from a 503 status',
    ],
    notes: { time: '1 min',
      say: 'A 503 is the server saying no. A network error is no answer at all. Pages often handle the two differently, so test both.',
      explain: 'In Wallet Lab, fetch throws, the catch block runs and the balance shows “Balance unavailable”. The 503 stub in lab 07 tests the other path.',
      next: 'Order matters: define rules first.' },
  }));

  Deck.slide(T.code({
    title: 'Define the intercept before the action',
    blocks: [
      { title: 'Too late', lang: 'js', lines: [
        { t: "cy.contains('button', 'Send money').click();", cls: 'bad' },
        { t: "cy.intercept('POST', '/api/payments',", cls: 'bad' },
        { t: "  { fixture: 'payment-success.json' })", cls: 'bad' },
        { t: "  .as('pay');", cls: 'bad' },
        { t: "cy.wait('@pay');", cls: 'bad' },
        { t: '// Timed out retrying after 5000ms:', cls: 'bad' },
        { t: '// No request ever occurred.', cls: 'bad' }] },
      { title: 'Rule first, then the action', lang: 'js', step: 1, lines: [
        H("cy.intercept('POST', '/api/payments',"),
        H("  { fixture: 'payment-success.json' })"),
        H("  .as('pay');"),
        "cy.contains('button', 'Send money').click();",
        "cy.wait('@pay');"] },
    ],
    notes: { time: '1.5 min',
      say: 'Left: the click sends the request before the rule exists, so the real server answers and cy.wait has nothing to wait for. Right, after the click: rule first.',
      explain: 'For requests the page sends on load, such as GET /api/transactions, define the rule before cy.visit or cy.reload. requestTimeout (5 s) is how long cy.wait waits for the request to be sent; responseTimeout (30 s) is for its answer.',
      misconception: '“Intercepts catch requests from earlier.” They only see requests sent after they are defined.',
      next: 'Debugging: the Command Log.' },
  }));

  /* ---------- Debugging ---------- */
  Deck.slide(T.bulletsSlide({
    title: 'The Command Log: read the run',
    items: [
      { t: 'One numbered row per command', sub: 'name, selector, and what it found', em: 'log' },
      { t: 'Assertions in green or red', sub: 'expected and actual, in words', em: 'check' },
      { t: 'Requests appear as (xhr) or (fetch)', sub: 'method, status, URL, stubbed or not', em: 'server' },
      { t: 'Routes panel at the top', sub: 'each intercept, alias, match count', em: 'shield' },
      { t: 'Spinner on a retrying command', sub: 'shows Cypress is still checking', em: 'clock' },
    ],
    notes: { time: '1.5 min',
      say: 'The Command Log is the left half of the runner. It is the test, as it actually ran, with every request the page made in between.',
      explain: 'Reading it top to bottom usually answers “where did it go wrong?” before you open any other tool. A command that spins until timeout tells you which query or assertion never became true.',
      demo: 'Run 07-intercept and walk down the log: visit, get, type, click, the stubbed POST, wait, should.',
      next: 'Time travel with snapshots.' },
  }));

  Deck.slide(T.bulletsSlide({
    title: 'Time travel: hover for a snapshot',
    items: [
      { t: 'Hover a command', sub: 'the app panel shows the DOM at that moment', em: 'eye' },
      { t: 'Click to pin it', sub: 'inspect it with DevTools while pinned', em: 'frame' },
      { t: 'Before and after for actions', sub: 'see the page just before the click', em: 'layers' },
      { t: 'Element highlighted', sub: 'shows what the command acted on', em: 'target' },
      { t: 'Open mode only', sub: 'run mode saves screenshots instead', em: 'alert' },
    ],
    notes: { time: '1.5 min',
      say: 'Every command stores a snapshot of the page. Hovering travels back in time to that moment, so you can see what Cypress saw.',
      explain: 'Snapshots are copies of the DOM, not videos: scripts do not run in them. numTestsKeptInMemory controls how many tests keep snapshots in open mode. Test Replay in Cypress Cloud brings a similar replay to CI runs, as a paid feature.',
      demo: 'Hover the click on Send money: the before snapshot shows ₹1,500 typed; the after shows Processing.',
      next: 'The console, for values.' },
  }));

  Deck.slide(T.bulletsSlide({
    title: 'Click a command: details in the console',
    items: [
      { t: 'Open DevTools in the runner', sub: 'it is a real browser', em: 'tool' },
      { t: 'Click a command in the log', sub: 'details print to the console', em: 'tap' },
      { t: 'Yielded: the subject it handed on', sub: 'element, text or value', em: 'code' },
      { t: 'Requests: full request and response', sub: 'headers, body, status', em: 'server' },
      { t: 'Elements: right-click, reveal', sub: 'jump to it in the Elements panel', em: 'search' },
    ],
    notes: { time: '1.5 min',
      say: 'The log shows a summary. Clicking a command prints its details in the DevTools console: what it yielded, and for requests, the whole exchange.',
      explain: 'Because the spec and the app share the browser, DevTools sees both: the Network tab shows the app’s requests, the Console shows your logs and the app’s errors. No remote debugging setup is needed.',
      demo: 'Click cy.wait(\'@pay\') and expand the request body in the console.',
      next: 'Stopping the run where you need it.' },
  }));

  Deck.slide(cyCode({
    title: '.pause() and .debug(): stop where you look',
    blocks: [
      { title: 'Pause the queue', lang: 'js', lines: [
        "cy.get('[data-cy=payee]').select('ravi');",
        "cy.get('[data-cy=amount]').type('1500');",
        H('cy.pause();   // runner stops here'),
        "cy.contains('button', 'Send money').click();", '',
        "cy.get('[data-cy=payment-status]')",
        H('  .debug()    // logs the subject'),
        "  .should('contain.text', 'sent');"] },
    ],
    points: [
      'pause stops the command queue',
      'Resume, or step one command at a time',
      'Inspect the live app while paused',
      'debug logs the subject it receives',
      'Remove both before committing',
    ],
    notes: { time: '1.5 min',
      say: 'cy.pause() stops the queue at that point. The runner shows Resume and Next buttons, so you can step through commands one by one while the app is live.',
      explain: 'Unlike snapshots, the paused app is real: you can click around and see what a user would. .debug() logs its subject and triggers a debugger breakpoint when DevTools is open. cypress run ignores cy.pause(), but remove both before committing so the spec stays clean.',
      misconception: '“Put debugger; directly in the test body.” It stops while the queue is built, before any command ran.',
      next: 'A breakpoint at the right moment.' },
  }));

  Deck.slide(cyCode({
    title: 'debugger: inside .then(), not in the body',
    blocks: [
      { title: 'Break when the value is there', lang: 'js', lines: [
        "cy.get('[data-cy=balance]').then($b => {",
        H('  debugger;           // DevTools must be open'),
        "  const amount = $b.attr('data-amount');",
        "  cy.log(`balance is ${amount}`);",
        '});', '',
        '// cy.log writes to the Command Log',
        "cy.log('about to pay ₹1,500');"] },
    ],
    points: [
      '.then() runs in queue order',
      'debugger stops with the element ready',
      'Inspect $b in the console',
      'cy.log adds your own lines to the log',
      'Logs show up in screenshots too',
    ],
    notes: { time: '1 min',
      say: 'A debugger statement only helps when the value exists. Inside .then(), the balance element has been found, so the breakpoint stops at the useful moment.',
      explain: 'This follows from the queue: the test body runs first, commands later. cy.log is a command too, so its text appears in the Command Log in order, which makes long tests easier to follow in screenshots.',
      next: 'Reading a failure message.' },
  }));

  Deck.slide(T.code({
    title: 'Read the failure message (shape)',
    blocks: [
      { title: 'Terminal: npm run cy:defect', lang: 'text', lines: [
        '1) DELIBERATE RED: a payment must be deducted once',
        H('   AssertionError: Timed out retrying after 4000ms:'),
        "   expected <div#balance> to have attribute",
        H("   data-amount with the value '23500',"),
        H("   but the value was '22000'"),
        '     at Context.eval (…/balance-defect.cy.js:18)'] },
    ],
    side: cyWhy(['Which test failed', 'How long Cypress kept checking', 'What was expected', 'What was found', 'Where in the spec'], { label: 'How to read it' }),
    sideW: 520,
    notes: { time: '1.5 min',
      say: 'Read a Cypress failure top to bottom: the test name, how long it retried, expected, actual, and the line in the spec. Most of the time the answer is in these five lines.',
      explain: 'Timed out retrying after 4000ms means the assertion was checked for the full timeout and never passed, so it is not a timing glitch. The runner shows the same message with a code frame pointing at the line. Exact wording varies by version; the parts do not.',
      ask: 'Expected 23500, got 22000. What is the difference?', expect: '1,500: the payment was deducted twice.',
      next: 'The defect demo.' },
  }));

  Deck.slide(T.code({
    title: 'Investigate the same defect',
    subtitle: 'Demo · npm run cy:defect · red on purpose',
    blocks: [
      { title: 'cypress/defects/balance-defect.cy.js (core lines)', lang: 'js', lines: [
        "cy.visit('/?trainer=balance-bug');   // deducts twice",
        "// pay ₹1,500 to Ravi Kumar",
        "cy.get('[data-cy=payment-status]')",
        "  .should('contain.text', 'sent to Ravi Kumar');",
        '// correct business expectation: 25,000 − 1,500',
        H("cy.get('[data-cy=balance]')"),
        H("  .should('have.attr', 'data-amount', '23500');")] },
    ],
    side: T.callout('fail', 'Failure', 'expected data-amount 23500<br>but it was 22000', 1) + T.callout('rule', 'Evidence', 'Command log<br>DOM snapshot<br>Screenshot', 2),
    sideW: 420,
    notes: { time: '4 min',
      say: 'Same switch, same payment, same correct expectation. It must fail.',
      explain: 'Cypress retries the should() for 4 s, then fails with expected versus actual. Run mode saves a screenshot under cypress/screenshots. In the runner, click the failing command to see the DOM at that moment: the balance shows ₹22,000.00. Playwright will classify it the same way later: product defect; the test stays.',
      demo: 'npm run cy:defect. Expected: one failing test and a screenshot. Optionally open the spec with cy:open --config-file cypress.defect.config.js to show the snapshot.',
      misconception: '“Retry it and see.” A deterministic defect fails every time.',
      next: 'From red to a decision.' },
  }));

  Deck.slide(cyDemo({
    name: 'The red demo', sub: 'cypress/defects/balance-defect.cy.js',
    cmds: [
        '# terminal 1: the app (leave it running)',
        'cd ~/playwright-cypress-webinar/wallet-lab',
        'npm start',
        '',
        '# terminal 2: headless, saves a screenshot',
        H('npm run cy:defect'),
        '',
        '# or open it in the runner',
        'npx cypress open --e2e',
        '  --config-file cypress.defect.config.js'],
    expect: ['1 test fails, on purpose', 'expected 23500, was 22000', 'A PNG in cypress/screenshots/'],
    watch: ['Snapshot shows ₹22,000.00', 'Trainer banner on the dashboard'],
    notes: { time: '1 min',
      say: 'Checkpoint: run the deliberate failure and open the evidence.',
      explain: 'Exit code 1 is expected here: one failed test. Open the screenshot from cypress/screenshots/balance-defect.cy.js/. In the runner version, click the red assertion to pin the snapshot.',
      next: 'From red to a decision.' },
  }));

  Deck.slide(T.process({
    title: 'From red to a decision',
    steps: [
      { h: 'Read the message', d: 'expected, actual, line', icon: 'log' },
      { h: 'Look at the snapshot', d: 'what did the page show?', icon: 'eye' },
      { h: 'Check the network', d: 'request sent? status? body?', icon: 'server', kind: 'data' },
      { h: 'Reproduce by hand', d: 'same steps, same data', icon: 'user' },
      { h: 'Classify', d: 'defect · test bug · environment · flake', icon: 'decision', kind: 'ok' },
    ],
    side: T.callout('rule', 'Balance demo', 'Message: 22000, not 23500<br>Snapshot: ₹22,000.00<br>Network: one 201<br>By hand: also 22,000<br>→ product defect'),
    sideW: 480,
    notes: { time: '2 min',
      say: 'A red test is a question, not an answer. Five steps take you from the message to a decision, and every step uses a tool we just saw.',
      explain: 'In the balance demo, the network shows one successful payment while the balance dropped twice, so the bug is in the page’s arithmetic, not the server. A test bug would show a wrong expectation; an environment problem would show a failed request or a missing server; a flake passes on rerun with no code change.',
      next: 'Evidence from run mode.' },
  }));

  Deck.slide(cyCode({
    title: 'Run mode evidence: screenshots and video',
    blocks: [
      { title: 'Config and output', lang: 'js', lines: [
        H('screenshotOnRunFailure: true,   // Wallet Lab'),
        'video: false,                   // Wallet Lab', '',
        '// turn video on when CI needs it',
        '// video: true,', '',
        '// a screenshot on purpose',
        "cy.screenshot('after-payment');", '',
        '// cypress/screenshots/',
        '//   balance-defect.cy.js/',
        H('//     DELIBERATE RED … (failed).png')] },
    ],
    points: [
      'A failure saves a full-runner PNG',
      'Named after the test that failed',
      'Video is off: turn it on if needed',
      'cy.screenshot saves one on purpose',
      'CI keeps them as build artifacts',
    ],
    notes: { time: '1.5 min',
      say: 'In run mode nobody is watching, so Cypress saves evidence. On every failure it takes a screenshot of the runner, including the Command Log and the app.',
      explain: 'Screenshots go to cypress/screenshots/<spec>/<test> (failed).png. Video, when on, goes to cypress/videos and is compressed after the run. Upload both folders as CI artifacts so whoever investigates can see them.',
      demo: 'After npm run cy:defect, open the screenshot: the red assertion on the left, ₹22,000.00 on the right.',
      next: 'Retries: finding flaky tests.' },
  }));

  Deck.slide(cyCode({
    title: 'Retries: find flaky tests, do not hide them',
    blocks: [
      { title: 'Config or per test', lang: 'js', lines: [
        '// cypress.config.js',
        H('retries: { runMode: 2, openMode: 0 },'), '',
        '// or for one test',
        H("it('a payment succeeds', { retries: 2 }, () => {"),
        '  // …',
        '});'] },
    ],
    points: [
      'runMode: retries in cypress run',
      'openMode: retries in cypress open',
      'A retry re-runs the whole test',
      'Pass on retry = flaky: fix it',
      'A real defect fails every attempt',
    ],
    notes: { time: '1.5 min',
      say: 'Retries re-run a failed test. They are useful in CI to keep one flaky test from blocking a release, but a test that passes on retry is a bug to fix, not a success.',
      explain: 'Cypress reports how many attempts each test needed, and a screenshot is taken for each failed attempt. Wallet Lab keeps retries at 0 so nothing is hidden; the balance defect would fail all three attempts anyway. Cypress Cloud flags flaky tests over time, a paid feature.',
      misconception: '“Retries fix flakiness.” They hide it; the cause is usually a missing wait for state or shared data.',
      next: 'What Cypress Cloud adds.' },
  }));

  Deck.slide(T.bulletsSlide({
    title: 'Cypress Cloud: paid extras for teams',
    items: [
      { t: 'Recorded runs', sub: 'every CI run, its results and evidence', em: 'cloud' },
      { t: 'Test Replay', sub: 'step through a CI failure like time travel', em: 'play' },
      { t: 'Parallel runs and failed-first', sub: 'balances specs across machines', em: 'flow' },
      { t: 'Flake detection', sub: 'tests that pass only on retry, over time', em: 'alert' },
      { t: 'UI Coverage and accessibility', sub: 'what was tested, what fails checks', em: 'eye' },
    ],
    notes: { time: '1 min',
      say: 'Everything we used today is free. Cloud is Cypress’s paid service for teams running many tests in CI.',
      explain: 'Runs are sent to Cloud with cypress run --record and a project key. Test Replay is the CI counterpart of the open-mode snapshots. Playwright covers some of the same ground for free with traces and sharding, which is part of module 6’s comparison.',
      next: 'Break.' },
  }));

  Deck.slide(T.section({ icon: 'clock', title: 'Break · 10 minutes', sub: 'Next: the same labs in Playwright.',
    notes: { time: '10 min', say: 'Ten minutes. Keep npm start running in Terminal A.', action: 'During the break: close the Cypress runner, run npx playwright install chromium to confirm the browser is ready, and open npm run pw:ui once so the first launch is not live.' } }));

  /* ============================================================ 4 · PLAYWRIGHT CORE */
  Deck.chapter({ title: 'Playwright: core concepts and UI demo', num: 4 });

  /* Module 2 helpers. m2Why: a side callout in the DOES style, one numbered point per click, with its own label.
     m2Code: a code slide whose side panel explains the code (DOES). */
  const m2Why = (items, o = {}) => `<div class="callout rule"><div class="label">${o.label || 'What the code does'}</div>` +
    items.map((t, i) => `<p data-step="${(o.from || 1) + i}" style="font-size:22px;line-height:1.4;margin:0 0 12px"><b>${i + 1}.</b> ${t}</p>`).join('') + `</div>`;
  const m2Code = (o) => T.code(Object.assign({ sideW: 520, side: DOES(o.points, o.from || 1) }, o));
  /* Demo checkpoint: the exact commands, one per line, and what the audience should see. */
  const m2Demo = (o) => T.code({ title: 'Demo checkpoint · ' + o.title, subtitle: o.sub,
    blocks: [{ title: o.where || 'Terminal · in wallet-lab/', lang: 'text', lines: o.cmds }], sideW: 560,
    side: `<div class="callout ok"><div class="label">What you should see</div>` +
      o.see.map((t, i) => `<p data-step="${i + 1}" style="font-size:22px;line-height:1.4;margin:0 0 12px"><b>${i + 1}.</b> ${t}</p>`).join('') + `</div>`,
    notes: o.notes });

  Deck.slide(T.opener({ question: 'How does a Node.js script prove what a user sees in the browser?',
    notes: { time: '30 s', say: 'We just ran the labs in Cypress, inside the browser. Playwright drives real browsers from Node.js instead, and leaves evidence when something fails. In this module we build up the core ideas one at a time, then use them in five labs: sign in, locators, send money, validation, waiting.', next: 'What Playwright is.' } }));

  Deck.slide(T.bulletsSlide({
    title: 'What Playwright is',
    items: [
      { t: 'A browser automation library', sub: 'controls Chromium, Firefox and WebKit', em: 'globe' },
      { t: 'A test runner: @playwright/test', sub: 'test, expect, fixtures, reports', em: 'play' },
      { t: 'Written for Node.js', sub: 'JavaScript or TypeScript; also Python, Java, .NET', em: 'code' },
      { t: 'Free and open source', sub: 'Apache 2.0, maintained by Microsoft', em: 'check' },
      { t: 'Same API for every browser', sub: 'one test, three engines', em: 'layers' },
    ],
    notes: { time: '1.5 min',
      say: 'Two things share one name. The library controls browsers. The test runner, @playwright/test, adds test, expect, fixtures, parallel workers and reports. Today we use the runner, because that is what testers use.',
      explain: 'The library alone is used for scraping or scripting a browser. With the runner you get isolation per test, retrying assertions, traces and the HTML report for free. Python, Java and .NET bindings exist; the concepts are the same, the runner features differ.',
      misconception: '“Playwright is only for Chrome.” It runs Chromium, Firefox and WebKit (the engine behind Safari).',
      next: 'The four stages of work.' },
  }));

  Deck.slide(T.groups({
    title: 'The Playwright workflow: create, run, debug, improve',
    groups: [
      { h: 'Create', icon: 'code', items: ['Write specs in your editor', 'codegen: record clicks into code', 'Test Agents: AI drafts (optional)'] },
      { h: 'Run', icon: 'play', items: ['UI mode while writing', 'Headless from the CLI', 'CI: parallel workers, shards'] },
      { h: 'Debug', icon: 'search', items: ['Trace Viewer', 'HTML report', '--debug Inspector'] },
      { h: 'Improve', icon: 'flow', items: ['Flaky tests in the report', 'Add browsers as projects', 'Review and refactor specs'] },
    ],
    caption: 'All free and open source.<br>Today we write tests by hand, so you can read what any tool generates.',
    notes: { time: '1.5 min',
      say: 'The same four stages Cypress uses on its own site, applied to Playwright. One column per click. This module covers create and run; debug is module 5; improve comes back in module 6.',
      explain: 'Test Agents (planner, generator, healer) use an AI assistant to plan, draft and repair tests; check playwright.dev/docs/test-agents before relying on them. Nothing today needs them.',
      misconception: '“Recorded tests are finished tests.” They need real assertions on outcomes, as in every lab.',
      next: 'Create: a new project.' },
  }));

  /* ---------- Create: project and setup ---------- */
  Deck.slide(m2Code({
    title: 'Create a new project',
    blocks: [
      { title: 'Terminal', lang: 'text', lines: [
        H('npm init playwright@latest'), '',
        '? TypeScript or JavaScript?   JavaScript',
        '? Where to put your tests?    tests',
        '? Add a GitHub Actions file?  false',
        '? Install browsers?           true', '',
        'playwright.config.js',
        'tests/example.spec.js',
        'package.json  (@playwright/test)'] },
    ],
    points: [
      'One command scaffolds a project',
      'Answers choose language and folders',
      'Writes a ready playwright.config.js',
      'Adds an example test to run at once',
      'Optional CI workflow for GitHub',
    ],
    notes: { time: '2 min',
      say: 'For a brand-new project this is the starting point. It asks four questions and writes everything you need to run a first test.',
      explain: 'It installs @playwright/test as a dev dependency, creates the config and an example spec, and can download browsers. Wallet Lab is already prepared, so we will not run this today; it is what you do on Monday at work.',
      misconception: '“npm install playwright” is the same thing. That is the library without the test runner.',
      next: 'Browsers are a separate download.' },
  }));

  Deck.slide(m2Code({
    title: 'Install the browsers',
    blocks: [
      { title: 'Terminal', lang: 'text', lines: [
        'npm install',
        H('npx playwright install chromium'), '',
        '# all three engines',
        'npx playwright install', '',
        '# on a fresh Linux CI machine',
        'npx playwright install --with-deps chromium'] },
    ],
    points: [
      'npm install fetches the code only',
      'Browsers are a separate download',
      'Each Playwright version pins its browsers',
      '--with-deps adds Linux system libraries',
      'Missing browser = environment, not app',
    ],
    notes: { time: '1.5 min',
      say: 'Playwright tests against browser builds it has tested itself, so each version of Playwright downloads matching browsers into a cache.',
      explain: 'After upgrading @playwright/test, run the install again. Wallet Lab also uses channel “chrome” in some setups, which drives the Google Chrome already on the machine instead of the downloaded Chromium.',
      misconception: '“Executable doesn’t exist” is a failing test. It is a setup step that was skipped: run npx playwright install chromium.',
      next: 'The Wallet Lab project.' },
  }));

  Deck.slide(m2Code({
    title: 'Wallet Lab project structure',
    blocks: [
      { title: 'wallet-lab/', lang: 'text', lines: [
        'app/                 login.html · index.html',
        'server.js            app + JSON API',
        H('playwright.config.js'),
        H('playwright/tests/     01–07 *.spec.js'),
        'playwright/defects/   balance-defect.spec.js',
        'cypress.config.js',
        'cypress/e2e/          01–07 *.cy.js',
        'package.json'] },
    ],
    points: [
      'One repository, both tools side by side',
      'app/ and server.js: the system under test',
      'Playwright specs end in .spec.js',
      'Lab numbers match in both tools',
      'defects/: the failure demo, kept apart',
    ],
    notes: { time: '1.5 min',
      say: 'Everything for today lives in one folder. The app, its tiny server, and two test projects that test the same scenarios with the same numbers.',
      explain: 'The defect specs are kept out of the normal test folder so the main run stays green; they have their own config and run with npm run pw:defect in module 5.',
      demo: 'Show the folder in the editor.',
      next: 'The scripts we run.' },
  }));

  Deck.slide(m2Code({
    title: 'npm scripts: the commands we use',
    blocks: [
      { title: 'package.json (scripts)', lang: 'js', lines: [
        '"start":     "node server.js",',
        H('"test:pw":   "playwright test",'),
        H('"pw:ui":     "playwright test --ui",'),
        '"pw:report": "playwright show-report",',
        '"pw:defect": "playwright test --config',
        '              playwright.defect.config.js"'] },
    ],
    points: [
      'start runs Wallet Lab on port 3000',
      'test:pw runs every test headless',
      'pw:ui opens UI mode for writing',
      'pw:report opens the last HTML report',
      'pw:defect runs the failure demo',
    ],
    notes: { time: '1 min',
      say: 'Scripts give short names to long commands, so everyone on the team runs tests the same way. Today we mostly use pw:ui.',
      explain: 'npm run test:pw is what CI runs. Extra flags pass through after a double dash, for example npm run test:pw -- 03-send-money.',
      next: 'The configuration file.' },
  }));

  /* ---------- Configuration ---------- */
  Deck.slide(m2Code({
    title: 'Config 1 · Where tests live and how long they get',
    blocks: [
      { title: 'playwright.config.js', lang: 'js', lines: [
        "const { defineConfig, devices } = require('@playwright/test');", '',
        'module.exports = defineConfig({',
        H("  testDir: './playwright/tests',"),
        '  workers: 1,',
        H('  retries: 0,'),
        '  timeout: 30000,',
        H('  expect: { timeout: 5000 },'),
        "  reporter: [['list'], ['html', { open: 'never' }]],",
        '  …'] },
    ],
    points: [
      'testDir: folder searched for specs',
      'workers: 1 keeps the demo readable',
      'retries: 0 keeps failures visible',
      'timeout: 30 s budget per test',
      'expect.timeout: 5 s per assertion',
      'reporter: list in terminal, HTML file',
    ],
    notes: { time: '2 min',
      say: 'The config is plain JavaScript. These top-level settings decide which files are tests, how many run at once, and how long each may take.',
      explain: 'workers defaults to half the CPU cores; we force 1 so the demo runs in order on screen. expect.timeout is the retry budget for each web-first assertion. A test that exceeds 30 s fails with a timeout error and a trace.',
      misconception: '“Raise the timeout until it passes.” Find what the test is waiting for first.',
      next: 'Settings for every page.' },
  }));

  Deck.slide(m2Code({
    title: 'Config 2 · use: settings for every page',
    blocks: [
      { title: 'playwright.config.js', lang: 'js', lines: [
        '  use: {',
        H("    baseURL: 'http://127.0.0.1:3000',"),
        H("    trace: 'retain-on-failure',"),
        "    screenshot: 'only-on-failure'",
        '  },', '',
        '// in a test',
        H("await page.goto('/login');"),
        '// → http://127.0.0.1:3000/login'] },
    ],
    points: [
      'use: options applied to every test',
      'baseURL: tests use short paths',
      'Change one line to test another server',
      'trace: full recording when a test fails',
      'screenshot: picture of the failure',
    ],
    notes: { time: '2 min',
      say: 'Anything under use is passed to every browser context Playwright creates. The two that matter most today: baseURL and trace.',
      explain: 'baseURL lets the same specs run against local, staging or a preview build by changing one value, often from an environment variable. retain-on-failure keeps the trace only for failing tests, so passing runs stay fast and small. Module 5 opens one of these traces.',
      next: 'Which browsers run the tests.' },
  }));

  Deck.slide(m2Code({
    title: 'Config 3 · projects: which browsers run',
    blocks: [
      { title: 'playwright.config.js', lang: 'js', lines: [
        'projects: [',
        '  // Wallet Lab today',
        H("  { name: 'chromium',"),
        H("    use: { ...devices['Desktop Chrome'] } },"),
        { t: '  // add more engines and a phone', step: 1 },
        { t: "  { name: 'firefox',", step: 1 },
        { t: "    use: { ...devices['Desktop Firefox'] } },", step: 1 },
        { t: "  { name: 'webkit',", step: 1 },
        { t: "    use: { ...devices['Desktop Safari'] } },", step: 1 },
        { t: "  { name: 'mobile',", step: 1 },
        { t: "    use: { ...devices['Pixel 7'] } },", step: 1 },
        ']'] },
    ],
    points: [
      'A project = the same tests, other settings',
      'devices: ready-made browser profiles',
      'Viewport, user agent, touch, scale',
      'Every project runs every spec',
      'Pick one with --project=firefox',
    ],
    from: 2,
    notes: { time: '2 min',
      say: 'Projects are how one test suite covers several browsers. Each project is the same tests with different use settings.',
      explain: 'devices[\'Pixel 7\'] sets a mobile viewport, user agent and touch, still in Chromium; it emulates the device, it does not run Android. Add projects when the app’s users need them; each one multiplies run time.',
      ask: 'Which browsers do your users actually use?',
      next: 'Starting the app automatically.' },
  }));

  Deck.slide(m2Code({
    title: 'Config 4 · webServer: start the app for the tests',
    blocks: [
      { title: 'playwright.config.js', lang: 'js', lines: [
        'webServer: {',
        H("  command: 'node server.js',"),
        H("  url: 'http://127.0.0.1:3000',"),
        '  reuseExistingServer: !process.env.CI,',
        '  timeout: 15000',
        '}'] },
    ],
    points: [
      'Playwright runs the command first',
      'Waits until the url answers',
      'Then starts the tests',
      'Locally: reuses an app already running',
      'In CI: always starts a fresh one',
      'Stops the app when tests finish',
    ],
    notes: { time: '1.5 min',
      say: 'webServer removes the “did you start the app?” problem. Playwright starts Wallet Lab, waits for it, runs the tests and shuts it down.',
      explain: 'If the URL does not answer within 15 s, the run fails before any test starts, with the server output. Locally we often keep npm start running in a terminal; reuseExistingServer uses it instead of starting a second copy.',
      misconception: '“Tests failed with connection refused, so the app is broken.” Often the server never started: read the webServer output first.',
      next: 'What a test file looks like.' },
  }));

  /* ---------- Test fundamentals ---------- */
  Deck.slide(m2Code({
    title: 'Anatomy of a test file',
    blocks: [
      { title: 'playwright/tests/01-login.spec.js (shape)', lang: 'js', lines: [
        H("const { test, expect } = require('@playwright/test');"), '',
        H("test('a valid sign-in lands on the dashboard',"),
        H('  async ({ page }) => {'),
        "    await page.goto('/login');",
        '    // actions …',
        "    await expect(page).toHaveURL('/');",
        '  });'] },
    ],
    points: [
      'require: test and expect from the runner',
      'test(name, fn): one scenario',
      'The name reads as the expected behaviour',
      '{ page }: a fixture handed to the test',
      'async: every step is awaited',
      'expect: the check that decides pass or fail',
    ],
    notes: { time: '2 min',
      say: 'Every spec has the same shape. Import test and expect. Each test has a name that states the behaviour and an async function that receives fixtures.',
      explain: 'The name appears in the report and in CI, so write it as a sentence a product owner understands. A test without an expect only proves that nothing crashed.',
      misconception: '“A test that clicks through without errors has passed.” It has only proven the clicks were possible.',
      next: 'Where page comes from.' },
  }));

  Deck.slide(T.bulletsSlide({
    title: 'Fixtures: what the runner hands each test',
    items: [
      { t: 'page', sub: 'a fresh tab: most tests need only this', em: 'layout' },
      { t: 'context', sub: 'the isolated browser profile that owns the page', em: 'lock' },
      { t: 'browser', sub: 'the shared browser process', em: 'globe' },
      { t: 'request', sub: 'an HTTP client for API calls (module 5)', em: 'server' },
      { t: 'Ask by name, get it ready-made', sub: 'async ({ page, request }) => { … }', em: 'check' },
    ],
    notes: { time: '1.5 min',
      say: 'A fixture is something the runner prepares before the test and cleans up after it. You ask for it by name in the function’s first argument.',
      explain: 'Only fixtures you name are created. Each test gets its own page and context; the browser is shared within a worker. Teams later write their own fixtures, for example a signed-in page, which is a follow-up topic.',
      misconception: '“I must launch the browser in my test.” The runner does it; launching manually loses isolation and traces.',
      next: 'Why every line starts with await.' },
  }));

  Deck.slide(T.code({
    title: 'async / await: every step is a promise',
    blocks: [
      { title: 'Missing await vs awaited', lang: 'js', lines: [
        { t: '// fragile: the test can end before these run', cls: 'bad' },
        { t: "page.getByLabel('Email').fill('asha@walletlab.test');", cls: 'bad' },
        { t: "page.getByRole('button', { name: 'Sign in' }).click();", cls: 'bad' },
        { t: "expect(page).toHaveURL('/');", cls: 'bad' },
        '',
        { t: '// reliable: each step waits for the one before', step: 1 },
        { t: "await page.getByLabel('Email').fill('asha@walletlab.test');", cls: 'hl', step: 1 },
        { t: "await page.getByRole('button', { name: 'Sign in' }).click();", cls: 'hl', step: 1 },
        { t: "await expect(page).toHaveURL('/');", cls: 'hl', step: 1 }] },
    ],
    side: m2Why(['Each call sends a message to the browser', 'It returns a promise', 'await waits for the reply', 'Without it, steps race each other'], { from: 2, label: 'Why' }),
    sideW: 520,
    notes: { time: '1.5 min',
      say: 'Playwright talks to the browser over a protocol, so every action and every web-first assertion is asynchronous. await makes the next line wait for the previous one to finish.',
      explain: 'A missing await can make a test pass for the wrong reason: the function returns before the assertion runs. Editors and the @typescript-eslint/no-floating-promises rule catch it. Locator creation itself (page.getByRole(...)) is not awaited; only actions and assertions are.',
      misconception: '“await page.getByRole(…)” is needed. Creating a locator does nothing yet, so there is nothing to wait for.',
      next: 'Sharing setup between tests.' },
  }));

  Deck.slide(m2Code({
    title: 'Hooks and groups: shared setup',
    blocks: [
      { title: 'playwright/tests/03-send-money.spec.js (setup)', lang: 'js', lines: [
        H('test.beforeEach(async ({ page }) => {'),
        "  await page.goto('/login');",
        "  await page.getByLabel('Email').fill('asha@walletlab.test');",
        "  await page.getByLabel('Password').fill('Wallet@2026');",
        "  await page.getByRole('button', { name: 'Sign in' }).click();",
        H("  await expect(page.getByTestId('welcome'))"),
        H("    .toHaveText('Welcome back, Asha');"),
        '});', '',
        "test.describe('send money', () => { /* tests */ });"] },
    ],
    points: [
      'beforeEach runs before every test in the file',
      'Each test still gets its own fresh page',
      'Setup ends with a check: signed in',
      'afterEach, beforeAll, afterAll also exist',
      'describe groups tests under one title',
    ],
    notes: { time: '2 min',
      say: 'Every dashboard test needs a signed-in page. beforeEach does that once in code, but it runs again for every test, so tests stay independent.',
      explain: 'The last line of the hook asserts the welcome heading. If sign-in breaks, the hook fails clearly, instead of every test failing later on a missing button. beforeAll runs once per worker and cannot use page, because pages are per test.',
      misconception: '“beforeAll is faster, so sign in there.” Then tests share a page and leak state into each other.',
      next: 'Finding elements: locators.' },
  }));

  /* ---------- Locators ---------- */
  Deck.slide(m2Code({
    title: 'A locator is a recipe, not an element',
    blocks: [
      { title: 'Create once, use many times', lang: 'js', lines: [
        H("const rows = page.getByTestId('txn-row');"),
        '// nothing searched yet', '',
        'await expect(rows).toHaveCount(3);',
        '// … send ₹1,500: the table is rebuilt …',
        H('await expect(rows).toHaveCount(4);'),
        "await expect(rows.first()).toContainText('To Ravi Kumar');"] },
    ],
    points: [
      'Describes how to find an element',
      'Searches only when an action or check runs',
      'Searches again every time it is used',
      'Survives re-renders of the page',
      'Wallet Lab rebuilds every row on payment',
    ],
    notes: { time: '2 min',
      say: 'A locator is like a search query you save. Writing it does nothing. Each time you click, fill or assert, Playwright runs the search again against the live DOM.',
      explain: 'Wallet Lab’s renderTransactions empties the table and creates new row elements after every payment. An element handle grabbed before the payment would point at a discarded row; the locator just finds the new rows. That is why Playwright recommends locators over element handles.',
      misconception: '“Store the element in a variable to save time.” You store a stale reference.',
      next: 'The first choice: role.' },
  }));

  Deck.slide(m2Code({
    title: 'getByRole: find what users perceive',
    blocks: [
      { title: 'Wallet Lab dashboard', lang: 'js', lines: [
        H("page.getByRole('heading', { name: 'Send money' })"),
        H("page.getByRole('button',  { name: 'Send money' })"),
        "page.getByRole('button',  { name: 'Sign out' })",
        "page.getByRole('row', { name: /Meera Shah/ })",
        "page.getByRole('alert')            // sign-in error"] },
    ],
    points: [
      'Role: what kind of thing it is',
      'name: its accessible name, usually its text',
      'Same view as a screen reader user',
      'Survives class and layout changes',
      'Fails if the element is not accessible',
    ],
    notes: { time: '2 min',
      say: 'getByRole asks the browser’s accessibility tree: is there a button called Send money? That is how a user, and a screen reader, finds things.',
      explain: 'Roles come from the HTML element (button, h2 is heading, tr is row) or an explicit role attribute (role="alert"). The name comes from text, a label or aria-label. Because the test uses the same information assistive technology uses, a missing label fails the test, which is a useful accessibility check.',
      misconception: '“Roles are only for accessibility testing.” They are the most stable everyday locator.',
      next: 'Form fields by label.' },
  }));

  Deck.slide(m2Code({
    title: 'getByLabel, getByText, getByPlaceholder',
    blocks: [
      { title: 'Wallet Lab', lang: 'js', lines: [
        '// form fields by their visible label',
        H("page.getByLabel('Email')"),
        H("page.getByLabel('Amount (₹)')"),
        "page.getByLabel('Note (optional)')", '',
        '// non-interactive text',
        "page.getByText('No transactions yet.')", '',
        '// inputs with a hint but no label',
        "page.getByPlaceholder('name@example.com')"] },
    ],
    points: [
      'getByLabel: the field’s visible label',
      'Works because label for="amount" is set',
      'getByText: messages and plain content',
      'getByPlaceholder: last resort for inputs',
      'All match text exactly or by part',
    ],
    notes: { time: '1.5 min',
      say: 'For form fields, the label is what the user reads, so it is the natural locator. For messages and static text, getByText.',
      explain: 'Text matching is case-insensitive and by substring by default; pass { exact: true } for an exact match, or a regular expression. Wallet Lab has no placeholders; the line is there so you recognise the method. A placeholder disappears when the user types, so it is a weaker contract than a label.',
      misconception: '“getByText for buttons.” Use getByRole(\'button\'), which also proves it is a button.',
      next: 'When text is not stable: test IDs.' },
  }));

  Deck.slide(m2Code({
    title: 'getByTestId: a stable contract',
    blocks: [
      { title: 'App (index.html) and test', lang: 'js', lines: [
        '// in the app',
        H('<div data-testid="balance"'),
        '     data-amount="25000">₹25,000.00</div>',
        H('<tr data-testid="txn-row"> … </tr>'),
        '',
        { t: '// in the test', step: 1 },
        { t: "page.getByTestId('balance')", cls: 'hl', step: 1 },
        { t: "page.getByTestId('txn-row')", step: 1 },
        { t: "page.getByTestId('payment-status')", step: 1 }] },
    ],
    points: [
      'An attribute added only for tests',
      'Not changed by copy or translation',
      'Good for numbers, rows, status areas',
      'Agree on it with developers',
      'Default attribute: data-testid',
    ],
    from: 2,
    notes: { time: '1.5 min',
      say: 'Some elements have no good role or text: a balance number, a status area, repeated rows. A test ID is a deliberate agreement between developers and testers.',
      explain: 'Use test IDs where text changes (translations, amounts) or repeats. Configure a different attribute with use: { testIdAttribute: \'data-qa\' }. Wallet Lab also copies every data-testid to data-cy, so the Cypress labs used the same contract.',
      misconception: '“Test IDs everywhere.” Then tests stop checking what users actually see; prefer role and label first.',
      next: 'Putting the choices in order.' },
  }));

  Deck.slide(T.process({
    title: 'Which locator to choose, in order',
    steps: [
      { h: 'getByRole', d: 'buttons, links, headings, rows', icon: 'user', kind: 'ok' },
      { h: 'getByLabel', d: 'form fields', icon: 'frame' },
      { h: 'getByText', d: 'messages and static text', icon: 'file' },
      { h: 'getByTestId', d: 'when text changes or repeats', icon: 'code', kind: 'data' },
      { h: 'CSS or XPath', d: 'last resort, fragile', icon: 'alert', kind: 'fail' },
    ],
    side: T.callout('rule', 'Rule of thumb', 'Choose what a user would use to find it.'),
    sideW: 520,
    notes: { time: '1.5 min',
      say: 'Start at the top and move down only when the one above does not fit. The higher the locator, the closer the test is to the user and the longer it survives redesigns.',
      explain: 'page.locator(\'css=…\') and XPath still work and are sometimes necessary, for example for third-party widgets. Keep them few and scoped. The UI mode locator picker suggests locators in this same order.',
      next: 'What happens when a locator matches two things.' },
  }));

  Deck.slide(T.code({
    title: 'Strict mode: one locator, one element',
    blocks: [
      { title: 'Two matches, then one', lang: 'js', lines: [
        { t: "await page.getByText('Send money').click();", cls: 'bad' },
        { t: '// Error: strict mode violation:', cls: 'bad' },
        { t: '// resolved to 2 elements:', cls: 'bad' },
        { t: '//   <h2>Send money</h2>', cls: 'bad' },
        { t: '//   <button>Send money</button>', cls: 'bad' },
        '',
        { t: '// be specific', step: 1 },
        { t: "await page.getByRole('button',", cls: 'hl', step: 1 },
        { t: "  { name: 'Send money' }).click();", cls: 'hl', step: 1 }] },
    ],
    side: m2Why(['Actions need exactly one match', 'Two matches stop the test', 'Better than clicking the wrong one', 'Fix: role, scope or filter'], { from: 2, label: 'Why it matters' }),
    sideW: 520,
    notes: { time: '1.5 min',
      say: 'Wallet Lab has a heading and a button both called Send money. A text locator matches both, and Playwright refuses to guess.',
      explain: 'Other tools quietly click the first match, which can be the wrong element after a layout change. Playwright fails loudly with the list of matches. first(), last() and nth() exist, but they reintroduce position; prefer a more specific locator. Assertions such as toHaveCount work on many elements, by design.',
      misconception: '“Add .first() to make the error go away.” That hides the ambiguity instead of resolving it.',
      next: 'Narrowing down with filter and chaining.' },
  }));

  Deck.slide(m2Code({
    title: 'Filter and chain: find inside a part of the page',
    blocks: [
      { title: 'One row, then look inside it', lang: 'js', lines: [
        H("const meera = page.getByRole('row')"),
        H("  .filter({ hasText: 'From Meera Shah' });"),
        "await expect(meera).toContainText('+₹2,500.00');", '',
        '// chain: search inside another locator',
        "const sendForm = page.locator('#send-form');",
        "await sendForm.getByRole('button').click();"] },
    ],
    points: [
      'filter keeps matches that contain text',
      'Here: the one row from Meera Shah',
      'Then check that row’s amount',
      'Chaining searches inside a locator',
      'Scope first, then be precise',
    ],
    notes: { time: '2 min',
      say: 'Real pages repeat structure: many rows, many cards. Find the container that is unique, then look inside it.',
      explain: 'filter also takes has: another locator, and hasNot / hasNotText. Chaining (locator.getByRole) limits the search to inside the first locator. This is how you test “the row for Meera shows +₹2,500.00” without depending on the row’s position.',
      ask: 'How would you find the amount cell in the newest row?', expect: 'page.getByTestId(\'txn-row\').first(), then check its text; first() is fine here because newest-first is the rule.',
      next: 'Lab 02 puts these together.' },
  }));

  Deck.slide(m2Code({
    title: 'Exact text or a pattern',
    blocks: [
      { title: 'Wallet Lab', lang: 'js', lines: [
        '// default: case-insensitive, part of the text',
        "page.getByText('available')        // Available balance",
        '',
        '// exact: whole text, same case',
        H("page.getByText('Available balance', { exact: true })"),
        H("page.getByRole('button', { name: 'Send money', exact: true })"),
        '',
        '// regular expression: a pattern',
        H("page.getByRole('row', { name: /Meera Shah/ })")] },
    ],
    points: [
      'By default text matches loosely',
      'Any case, any part of the text',
      'exact: true needs the whole text',
      'A regex matches a pattern',
      'Use regex for changing parts',
    ],
    notes: { time: '2 min',
      say: 'Text matching is forgiving by default, which is convenient but can match more than you meant. exact: true and regular expressions make the intent precise.',
      explain: '“Send money” without exact would also match a button called “Send money now”. A regex is the right tool when part of the text varies, such as a row whose name contains a date and an amount. All three lines here were run against Wallet Lab.',
      misconception: '“Loose matching is always safer.” It is safer against small wording changes, and riskier against duplicates.',
      next: 'When position really is the rule.' },
  }));

  Deck.slide(m2Code({
    title: 'first(), last(), nth(): when position is the rule',
    blocks: [
      { title: 'History is newest first', lang: 'js', lines: [
        "const rows = page.getByTestId('txn-row');", '',
        '// starter data: the newest row is the power bill',
        H("await expect(rows.first()).toContainText('City Power bill');"),
        "await expect(rows.last()).toContainText('Grocery Mart');",
        "await expect(rows.nth(1)).toContainText('From Meera Shah');", '',
        '// after a payment, the new row is first',
        H("await expect(rows.first()).toContainText('To Ravi Kumar');")] },
    ],
    points: [
      'first, last, nth pick by position',
      'nth counts from 0',
      'Fine when order is a requirement',
      'Here: newest transaction first',
      'Not as a fix for strict mode',
    ],
    notes: { time: '1.5 min',
      say: 'Position is fragile when it is an accident of layout. It is correct when the order itself is the rule, like “newest transaction first”.',
      explain: 'Wallet Lab’s history is sorted newest first, so rows.first() is the right way to check the payment we just made. If the requirement changed to oldest first, this test should fail, and that is what we want.',
      misconception: '“Never use first().” Use it when the order is what you are testing.',
      next: 'Filtering by what an element contains.' },
  }));

  Deck.slide(m2Code({
    title: 'has, and, or: combine locators',
    blocks: [
      { title: 'Wallet Lab', lang: 'js', lines: [
        '// rows that contain a credit amount cell',
        H("const credits = page.getByRole('row')"),
        H("  .filter({ has: page.locator('td.credit') });"),
        'await expect(credits).toHaveCount(1);   // Meera', '',
        '// both conditions on the same element',
        "page.getByRole('button').and(page.getByTestId('send-button'))", '',
        '// either one: the button changes its text',
        "page.getByRole('button', { name: 'Send money' })",
        "  .or(page.getByRole('button', { name: 'Processing…' }))"] },
    ],
    points: [
      'has: keep elements containing another',
      'Only one starter row is a credit',
      'and: one element, both conditions',
      'or: whichever of two appears',
      'Build precise locators from simple ones',
    ],
    notes: { time: '2 min',
      say: 'Simple locators combine. has keeps containers that hold a matching child. and means the same element meets both. or means either may match.',
      explain: 'has takes a locator relative to the container, so td.credit is searched inside each row. or is handy when the UI can be in one of two states; it still obeys strict mode if both appear. All three were run against Wallet Lab’s dashboard.',
      ask: 'How would you find rows with a debit?', expect: 'filter({ hasNot: page.locator(\'td.credit\') }) on the rows inside the table body.',
      next: 'Lab 02 puts the basics together.' },
  }));

  Deck.slide(m2Demo({
    title: 'get Wallet Lab running', sub: 'Once, before the first lab',
    cmds: [
        '# Terminal A: the app',
        'cd ~/playwright-cypress-webinar/wallet-lab',
        'npm install',
        'npx playwright install chromium',
        H('npm start'),
        '',
        '# check it in a browser',
        'open http://127.0.0.1:3000'],
    see: [
      '“Wallet Lab ready: http://127.0.0.1:3000”',
      'The sign-in page opens',
      'Sign in: asha@walletlab.test',
      'Password: Wallet@2026',
      'Dashboard shows ₹25,000.00'],
    notes: { time: '2 min', say: 'Start the app once and leave Terminal A running for the whole session. Every lab runs in a second terminal.', explain: 'npm install and the browser download are already done on the trainer machine; the lines are here for attendees. If port 3000 is busy, stop the other server first. The webServer setting would start the app too, but a visible terminal makes the demo easier to follow.', misconception: '“Executable doesn’t exist” means a test bug.' + ' It means the browser was not installed.' } }));

  Deck.slide(m2Demo({
    title: 'lab 02 · locators', sub: 'Terminal B, Terminal A keeps the app running',
    cmds: [
        '# UI mode: pick the file in the list, press ▶',
        H('npm run pw:ui'),
        '',
        '# or headless, just this file',
        H('npx playwright test 02-locators'),
        '',
        '# and watch the browser',
        'npx playwright test 02-locators --headed'],
    see: [
      '1 test: find elements the way users do',
      'Green',
      'Locator picker: hover the Send money button',
      'Suggested: getByRole(\'button\', …)',
      'getByText(\'Send money\'): 2 matches'],
    notes: { time: '1 min', say: 'Lab 02 is one test with one locator style per line. Use the locator picker in UI mode while it is open.', explain: 'Expected: 1 test green. In UI mode, click each step in the timeline to show the DOM snapshot. If a test is red, read the error before changing anything.' } }));

  Deck.slide(m2Code({
    title: '02 · Locators lab',
    subtitle: 'Demo · npm run pw:ui · 02-locators',
    blocks: [
      { title: 'playwright/tests/02-locators.spec.js', lang: 'js', lines: [
        "await expect(page.getByRole('heading',",
        "  { name: 'Send money' })).toBeVisible();",
        "await expect(page.getByRole('button',",
        "  { name: 'Send money' })).toBeEnabled();",
        "await expect(page.getByLabel('Amount (₹)')).toBeEmpty();",
        H("await expect(page.getByTestId('txn-row')).toHaveCount(3);"),
        "const meera = page.getByRole('row')",
        "  .filter({ hasText: 'From Meera Shah' });",
        H("await expect(meera).toContainText('+₹2,500.00');")] },
    ],
    points: [
      'Heading found by role and name',
      'Button found by role and name',
      'Amount field found by its label',
      'Three history rows by test ID',
      'Meera’s row scoped, then checked',
    ],
    notes: { time: '5 min',
      say: 'One test, one locator style per line, all on the signed-in dashboard.',
      explain: 'Each locator is paired with an assertion that makes sense for it: visible for a heading, enabled for a button, empty for a field, a count for rows, text for one row.',
      demo: 'In UI mode, use the locator picker on the Send money heading and button; show the suggested locators. Then type getByText(\'Send money\') in the picker to show two matches. Expected: green.',
      misconception: '“page.locator(\'button\').nth(2) is fine.” Position is not a contract; it breaks when layout changes.',
      next: 'Acting on elements.' },
  }));

  /* ---------- Actions ---------- */
  Deck.slide(m2Code({
    title: 'Actions: what a user does',
    blocks: [
      { title: 'Wallet Lab send-money form', lang: 'js', lines: [
        H("await page.getByLabel('Payee').selectOption('ravi');"),
        H("await page.getByLabel('Amount (₹)').fill('1500');"),
        "await page.getByLabel('Note (optional)').fill('Rent share');",
        H("await page.getByRole('button', { name: 'Send money' }).click();"), '',
        '// others you will meet',
        "await locator.check();          // checkbox",
        "await locator.press('Enter');   // keyboard",
        "await locator.hover();"] },
    ],
    points: [
      'selectOption: pick by value or label',
      'fill: clear the field, then type',
      'click: real mouse input in the browser',
      'check, press, hover for other controls',
      'Each one waits until it can act',
    ],
    notes: { time: '1.5 min',
      say: 'Actions are the verbs: choose, fill, click. They are called on a locator and awaited.',
      explain: 'selectOption(\'ravi\') uses the option’s value; selectOption({ label: \'Ravi Kumar · ••4821\' }) uses its text. fill replaces the whole value in one go; pressSequentially types key by key when the app reacts to each key. Playwright actions are trusted input events, as if from a real device.',
      next: 'Keyboard input.' },
  }));

  Deck.slide(m2Code({
    title: 'Keyboard: fill, type, press',
    blocks: [
      { title: 'Sign in with the Enter key', lang: 'js', lines: [
        "await page.goto('/login');",
        H("await page.getByLabel('Email')"),
        H("  .pressSequentially('asha@walletlab.test');"),
        "await page.getByLabel('Password').fill('Wallet@2026');",
        H("await page.getByLabel('Password').press('Enter');"),
        "await expect(page).toHaveURL('/');"] },
    ],
    points: [
      'fill sets the whole value at once',
      'pressSequentially types key by key',
      'Use it when the app reacts to each key',
      'press sends one key, such as Enter',
      'Enter submits the form, like a user',
    ],
    notes: { time: '2 min',
      say: 'Many users never click Sign in; they press Enter. This test proves the form submits from the keyboard.',
      explain: 'fill is fast and is the default. pressSequentially fires a key event per character, for search-as-you-type boxes or input masks. press accepts names like Enter, Tab, Escape, ArrowDown and combinations such as Control+A. Run against Wallet Lab: green.',
      ask: 'What other keyboard behaviour would you test?', expect: 'Tab order through the form, Escape closing a dialog, focus moving to the first error.',
      next: 'What “waits until it can act” means.' },
  }));

  Deck.slide(m2Code({
    title: 'When an action cannot happen: read the reason',
    blocks: [
      { title: 'Failure log (shortened)', lang: 'text', lines: [
        "locator.click: Test timeout of 30000ms exceeded.",
        "Call log:",
        "  - waiting for getByRole('button',",
        "      { name: 'Send money' })",
        "  - locator resolved to",
        "      <button disabled …>Processing…</button>",
        "  - attempting click action",
        H("  - element is not enabled"),
        "  - retrying click action …"] },
    ],
    points: [
      'Every action re-runs its checks',
      'The call log lists each attempt',
      'It shows the element it found',
      'The last line names the failed check',
      'force: true skips checks: avoid it',
    ],
    notes: { time: '2 min',
      say: 'Chapter 1 listed the actionability checks. In Playwright, when one never passes, the error tells you exactly which one and what element it was looking at.',
      explain: 'Here the button stayed disabled with the text Processing…, so the real question is why the payment never finished, not why the click failed. trial: true runs the checks without acting, which is handy while debugging. force: true skips the checks, so the test can click something a user could not.',
      misconception: '“force: true fixes flaky clicks.” It hides the reason the user could not click either.',
      next: 'Checking results: assertions.' },
  }));

  /* ---------- Assertions ---------- */
  Deck.slide(T.code({
    title: 'expect(locator) retries, expect(value) does not',
    blocks: [
      { title: 'Locator vs value', lang: 'js', lines: [
        '// retries: expect on a locator',
        H("await expect(page.getByTestId('payment-status'))"),
        H("  .toContainText('sent to Ravi Kumar');"),
        '// re-checks until true, up to 5 s',
        '',
        { t: '// checks once: expect on a value', step: 1 },
        { t: 'const text = await page', cls: 'bad', step: 1 },
        { t: "  .getByTestId('payment-status').textContent();", cls: 'bad', step: 1 },
        { t: "expect(text).toContain('sent to Ravi Kumar');", cls: 'bad', step: 1 },
        { t: '// reads too early: “Processing payment…”', cls: 'bad', step: 1 }] },
    ],
    side: m2Why(['Pass a locator to expect', 'It re-reads the page until it matches', 'Pass a value and it checks once', 'The page may not be ready yet'], { from: 2, label: 'The difference' }),
    sideW: 500,
    notes: { time: '2 min',
      say: 'Chapter 1 showed retrying assertions. In Playwright code the difference is one small choice: give expect the locator, not the text you already read. Then the assertion keeps looking until the page catches up.',
      explain: 'Web-first assertions are awaited and retry up to expect.timeout. Generic assertions such as expect(value).toBe(…) are synchronous and check once. Reading textContent right after the click gets “Processing payment…”, because the result arrives two seconds later.',
      misconception: '“Auto-waiting means I never get timing failures.” Only web-first assertions retry; values read too early do not.',
      next: 'The assertions you will use most.' },
  }));

  Deck.slide(m2Code({
    title: 'Assertions you will use most',
    blocks: [
      { title: 'Wallet Lab examples', lang: 'js', lines: [
        "await expect(page).toHaveURL('/');",
        "await expect(heading).toBeVisible();",
        "await expect(sendButton).toBeDisabled();",
        H("await expect(balance).toHaveText('₹25,000.00');"),
        "await expect(status).toContainText('sent to');",
        H("await expect(balance).toHaveAttribute('data-amount', '23500');"),
        "await expect(rows).toHaveCount(4);",
        "await expect(amount).toBeEmpty();"] },
    ],
    points: [
      'Page: toHaveURL, toHaveTitle',
      'State: visible, hidden, enabled, disabled',
      'Text: exact, part, or a regular expression',
      'Attribute: a plain value beside the text',
      'Count: how many rows matched',
      'Add .not to assert the opposite',
    ],
    notes: { time: '2 min',
      say: 'A small set of assertions covers most UI tests. Each one retries.',
      explain: 'toHaveText matches the whole text, toContainText a part; both take a regular expression. toHaveAttribute lets us check the balance as a plain number. expect(locator).not.toBeVisible() also retries, until the element disappears.',
      next: 'Form state: values and invalid fields.' },
  }));

  Deck.slide(m2Code({
    title: 'Form state: values and invalid fields',
    blocks: [
      { title: 'Wallet Lab send-money form', lang: 'js', lines: [
        '// submit with no payee',
        "await page.getByRole('button', { name: 'Send money' }).click();",
        H("await expect(page.getByLabel('Payee'))"),
        H("  .toHaveAttribute('aria-invalid', 'true');"), '',
        '// after a successful payment the form is cleared',
        H("await expect(page.getByLabel('Amount (₹)')).toHaveValue('');"),
        "await expect(page.getByLabel('Payee')).toHaveValue('');",
        "await expect(page.getByLabel('Payee'))",
        "  .toHaveAttribute('aria-invalid', 'false');"] },
    ],
    points: [
      'aria-invalid marks a field as wrong',
      'Screen readers announce it',
      'toHaveValue reads what is in a field',
      'After success the form resets',
      'So the next payment starts clean',
    ],
    notes: { time: '2 min',
      say: 'A form has state beyond its messages: which fields are marked invalid, and what values they hold. Both are requirements users notice.',
      explain: 'Wallet Lab sets aria-invalid="true" on a field with an error, which also draws the red border. After a payment it calls form.reset(), so a second click cannot resend the same amount by accident. toHaveValue is the field value, not its visible text. Run against Wallet Lab: green.',
      misconception: '“Check the red border colour.” Check aria-invalid: it is the meaning; the colour is style.',
      next: 'Asserting that something is not there.' },
  }));

  Deck.slide(m2Code({
    title: 'Asserting absence: hidden and .not',
    blocks: [
      { title: 'Wallet Lab', lang: 'js', lines: [
        '// the trainer banner is hidden in normal mode',
        H("await expect(page.getByTestId('trainer-banner')).toBeHidden();"), '',
        '// no error after a valid amount',
        H("await expect(page.getByTestId('amount-error')).toBeEmpty();"), '',
        '// the opposite of any assertion, still retrying',
        "await expect(page.getByTestId('send-button'))",
        "  .not.toBeDisabled();"] },
    ],
    points: [
      'toBeHidden: not visible or not there',
      'toBeEmpty: no text in the element',
      '.not flips any assertion',
      'It also retries until true',
      'Pair it with a positive check first',
    ],
    notes: { time: '1.5 min',
      say: 'Some requirements are about absence: no banner, no error, the button no longer disabled. Web-first assertions handle these and keep retrying.',
      explain: 'An absence check passes immediately if the page has not loaded yet, so first assert something that proves the page is ready, such as the welcome heading, then assert absence. Wallet Lab’s trainer banner shows only with /?trainer=balance-bug.',
      misconception: '“expect(await locator.isVisible()).toBe(false)” is the same. It checks once and does not retry.',
      next: 'When one failure should not stop the test.' },
  }));

  Deck.slide(m2Code({
    title: 'Soft assertions and custom messages',
    blocks: [
      { title: 'Check several things, report all failures', lang: 'js', lines: [
        H("await expect.soft(page.getByTestId('user-name'))"),
        "  .toHaveText('Hi, Asha');",
        H("await expect.soft(page.getByTestId('balance'))"),
        "  .toHaveText('₹25,000.00');", '',
        '// a message shown when it fails',
        "await expect(page.getByTestId('txn-row'),",
        H("  'history should show 3 starter rows').toHaveCount(3);")] },
    ],
    points: [
      'expect.soft records a failure, keeps going',
      'The test is still marked failed at the end',
      'Good for checking many labels on one page',
      'A message explains the intent in the report',
    ],
    notes: { time: '1.5 min',
      say: 'Normally the first failed assertion stops the test. Soft assertions collect failures so you see all wrong values from one run.',
      explain: 'Use soft assertions for independent checks on a page that is already loaded. Do not use them before an action that depends on the result, or the next steps fail with confusing errors. The custom message is the first line a reader sees in the report.',
      next: 'Retrying checks on values that are not on the page.' },
  }));

  Deck.slide(m2Code({
    title: 'expect.poll and toPass: retry any check',
    blocks: [
      { title: 'Values that are not in the DOM', lang: 'js', lines: [
        '// retry a function until its value matches',
        H('await expect.poll(() => page.evaluate(() =>'),
        "  JSON.parse(sessionStorage.getItem('walletUser')).name",
        H(")).toBe('Asha');"), '',
        '// retry a whole block until it passes',
        H('await expect(async () => {'),
        "  const r = await page.request.get('/api/account');",
        '  expect(r.status()).toBe(200);',
        H('}).toPass({ timeout: 5000 });')] },
    ],
    points: [
      'Web-first assertions need a locator',
      'expect.poll retries a function',
      'Here: the signed-in user in storage',
      'toPass retries a block of checks',
      'Here: the API answers 200',
    ],
    notes: { time: '2 min',
      say: 'Not every value lives in the DOM. When you need to wait on storage, an API or a computed value, wrap it so Playwright can retry it.',
      explain: 'expect.poll calls the function again until the matcher passes or the timeout ends. toPass reruns the whole block until no assertion inside throws. Both are tools for rare cases; most UI checks are plain web-first assertions. Both examples ran against Wallet Lab: green.',
      misconception: '“Use toPass everywhere to be safe.” It hides slow or flaky behaviour; use it only where nothing else fits.',
      next: 'Checking how something looks.' },
  }));

  Deck.slide(m2Code({
    title: 'Visual check: toHaveScreenshot',
    blocks: [
      { title: 'Compare pixels with a saved picture', lang: 'js', lines: [
        "await expect(page.getByTestId('balance'))",
        "  .toHaveText('₹25,000.00');",
        H("await expect(page.getByTestId('balance'))"),
        H("  .toHaveScreenshot('balance.png');"), '',
        '// first run: saves the baseline picture',
        '// later runs: fail if pixels differ',
        '// update on purpose: --update-snapshots'] },
    ],
    points: [
      'Chapter 1: style that is only looks',
      'Functional checks miss it',
      'A screenshot compares the pixels',
      'First run saves the baseline',
      'Pictures differ per browser and OS',
    ],
    notes: { time: '2 min',
      say: 'This is the tool for “style that is only looks” from chapter 1: fonts, spacing, colours. Playwright saves a picture once, then compares every later run with it.',
      explain: 'Take the screenshot of an element, not the whole page, and only after a text check proves it has settled. Baselines are per browser and operating system, so teams generate them in the same CI image. Random values, such as a payment reference, must be masked with { mask: [locator] }. Run against Wallet Lab: green.',
      misconception: '“Screenshot every page and you are covered.” Every small redesign then fails dozens of tests; keep visual checks few and focused.',
      next: 'Now the labs: sign in.' },
  }));

  /* ---------- Labs 01 and 03–05 ---------- */
  Deck.slide(m2Demo({
    title: 'lab 01 · sign in and validation', sub: 'Terminal B, Terminal A keeps the app running',
    cmds: [
        '# UI mode: pick the file in the list, press ▶',
        H('npm run pw:ui'),
        '',
        '# or headless, just this file',
        H('npx playwright test 01-login'),
        '',
        '# and watch the browser',
        'npx playwright test 01-login --headed'],
    see: [
      '4 tests in the list',
      'All 4 green',
      'Timeline: fill, fill, click, checks',
      'Snapshot: the dashboard after sign-in'],
    notes: { time: '1 min', say: 'Lab 01 runs four tests: the valid sign-in and three refusals.', explain: 'Expected: 4 tests green. In UI mode, click each step in the timeline to show the DOM snapshot. If a test is red, read the error before changing anything.' } }));

  Deck.slide(m2Code({
    title: '01 · Sign in and check the landing page',
    subtitle: 'Demo · npm run pw:ui · 01-login',
    blocks: [
      { title: 'playwright/tests/01-login.spec.js', lang: 'js', lines: [
        'test.beforeEach(async ({ page }) => {',
        "  await page.goto('/login');", '});', '',
        "test('a valid sign-in lands on the dashboard',",
        '  async ({ page }) => {',
        "  await page.getByLabel('Email').fill('asha@walletlab.test');",
        "  await page.getByLabel('Password').fill('Wallet@2026');",
        "  await page.getByRole('button', { name: 'Sign in' }).click();",
        H("  await expect(page).toHaveURL('/');"),
        H("  await expect(page.getByRole('heading',"),
        H("    { name: 'Welcome back, Asha' })).toBeVisible();"),
        H("  await expect(page.getByTestId('balance'))"),
        H("    .toHaveText('₹25,000.00');"),
        '});'] },
    ],
    points: [
      'Hook opens /login before each test',
      'Fill email and password by label',
      'Click Sign in by role',
      'Prove the URL is the dashboard',
      'Prove the welcome heading names Asha',
      'Prove the balance loaded from the API',
    ],
    notes: { time: '6 min',
      say: 'Business question: can Asha sign in and see her account? Three assertions prove the landing page, not just the click: the URL, the welcome heading and the balance.',
      explain: 'The balance check also proves GET /api/account worked, because the page shows “…” until the JSON arrives. toHaveURL and toHaveText retry until true or 5 s.',
      demo: 'Run 01-login in UI mode; click through the timeline and show the DOM snapshot per step. Expected: green.',
      misconception: 'Forgetting await: the test can finish before the check runs, and pass for the wrong reason.',
      next: 'The same file checks the form refuses bad input.' },
  }));

  Deck.slide(m2Code({
    title: '01 · Validation in the browser',
    subtitle: 'Same file: no request is sent',
    blocks: [
      { title: 'playwright/tests/01-login.spec.js', lang: 'js', lines: [
        '// empty fields',
        "await page.getByRole('button', { name: 'Sign in' }).click();",
        H("await expect(page.getByTestId('email-error'))"),
        H("  .toHaveText('Enter your email.');"),
        "await expect(page.getByTestId('password-error'))",
        "  .toHaveText('Enter your password.');",
        "await expect(page).toHaveURL('/login');",
        '',
        { t: '// badly formed email', step: 1 },
        { t: "await page.getByLabel('Email').fill('asha@walletlab');", step: 1 },
        { t: '// … password, click Sign in', step: 1 },
        { t: "await expect(page.getByTestId('email-error'))", cls: 'hl', step: 1 },
        { t: "  .toHaveText('Enter a valid email address.');", cls: 'hl', step: 1 }] },
    ],
    points: [
      'Click Sign in with nothing filled',
      'Each field shows its own message',
      'We stay on /login',
      'A malformed email gets its own message',
    ],
    from: 2,
    notes: { time: '3 min',
      say: 'Negative tests prove the app refuses what it should. These two are checked by the page’s JavaScript before any request is made.',
      explain: 'The page checks the email shape with a regular expression and shows field messages under each input. The URL check proves the form did not submit. Messages are exact strings from the requirements, so a wording change is a conscious decision.',
      ask: 'What else would you test on a sign-in form?', expect: 'Locked account, password masking, Enter key submits, focus on the first error.',
      next: 'A refusal from the server.' },
  }));

  Deck.slide(m2Code({
    title: '01 · Validation by the server',
    subtitle: 'Same file: the request is sent and refused',
    blocks: [
      { title: 'Wrong password', lang: 'js', lines: [
        "await page.getByLabel('Email').fill('asha@walletlab.test');",
        "await page.getByLabel('Password').fill('wrong');",
        "await page.getByRole('button', { name: 'Sign in' }).click();",
        H("await expect(page.getByRole('alert'))"),
        H("  .toHaveText('Email or password is incorrect.');"),
        "await expect(page).toHaveURL('/login');"] },
    ],
    points: [
      'The form is valid, so it is sent',
      'POST /api/login answers 401',
      'The page shows the server’s message',
      'Found by role alert, as screen readers do',
      'Still on /login: no sign-in happened',
    ],
    notes: { time: '2 min',
      say: 'This time the browser is happy and sends the request. The server refuses it, and the page shows the server’s message.',
      explain: 'getByRole(\'alert\') works because the message element has role="alert", which screen readers announce. The test does not look at the 401 itself; module 5 checks the API directly.',
      misconception: '“One negative test is enough for sign-in.” Browser checks and server checks fail in different places and need separate tests.',
      next: 'Lab 03: send money.' },
  }));

  Deck.slide(m2Demo({
    title: 'lab 03 · send money', sub: 'Terminal B, Terminal A keeps the app running',
    cmds: [
        '# UI mode: pick the file in the list, press ▶',
        H('npm run pw:ui'),
        '',
        '# or headless, just this file',
        H('npx playwright test 03-send-money'),
        '',
        '# and watch the browser',
        'npx playwright test 03-send-money --headed'],
    see: [
      '1 test, green in about 2.5 s',
      'Timeline: a 2-second gap after the click',
      'Status: “₹1,500.00 sent to Ravi Kumar…”',
      'Balance ₹23,500.00, 4 history rows'],
    notes: { time: '1 min', say: 'Lab 03 sends ₹1,500 to Ravi and proves three outcomes.', explain: 'Expected: 1 test green. In UI mode, click each step in the timeline to show the DOM snapshot. If a test is red, read the error before changing anything.' } }));

  Deck.slide(m2Code({
    title: '03 · Send money: the actions',
    subtitle: 'Demo · npm run pw:ui · 03-send-money',
    blocks: [
      { title: 'playwright/tests/03-send-money.spec.js (after sign-in in beforeEach)', lang: 'js', lines: [
        H("await page.getByLabel('Payee').selectOption('ravi');"),
        H("await page.getByLabel('Amount (₹)').fill('1500');"),
        "await page.getByLabel('Note (optional)').fill('Rent share');",
        H("await page.getByRole('button', { name: 'Send money' }).click();")] },
    ],
    points: [
      'Choose Ravi Kumar from the list',
      'Enter ₹1,500',
      'Add a note, as a user might',
      'Click Send money',
      'The click only starts the payment',
    ],
    notes: { time: '2 min',
      say: 'Business question: does a payment change what Asha sees, correctly? First the arrange-and-act half: four actions, each found by label or role.',
      explain: 'After the click, the button shows Processing…, the page posts to /api/payments and the server takes about two seconds. Nothing on this slide proves the payment worked yet.',
      misconception: '“The click worked, so the payment worked.” The click only starts it.',
      next: 'Proving the outcome.' },
  }));

  Deck.slide(m2Code({
    title: '03 · Send money: prove the outcome',
    blocks: [
      { title: 'playwright/tests/03-send-money.spec.js (assertions)', lang: 'js', lines: [
        'const message =',
        "  /^₹1,500.00 sent to Ravi Kumar\\. Reference PAY-\\d{4}\\.$/;",
        H("await expect(page.getByTestId('payment-status'))"),
        H('  .toHaveText(message);'),
        H("await expect(page.getByTestId('balance'))"),
        H("  .toHaveAttribute('data-amount', '23500');"),
        "const rows = page.getByTestId('txn-row');",
        "await expect(rows).toHaveCount(4);",
        "await expect(rows.first()).toContainText('To Ravi Kumar');",
        "await expect(rows.first()).toContainText('−₹1,500.00');"] },
    ],
    points: [
      'Message: a regex for the random reference',
      'Balance: 23,500 worked out by hand',
      'History: 3 rows become 4',
      'Newest row first: To Ravi Kumar',
      'Its amount: −₹1,500.00',
    ],
    sideW: 480,
    notes: { time: '5 min',
      say: 'Three outcomes, each a different kind of evidence: the message, the new balance and the new history row.',
      explain: 'The reference is random, so a regular expression checks its shape. The balance carries data-amount as a plain number, so we never parse “₹23,500.00”. 23,500 is written by hand from the rule, not computed by the test. The rows locator finds the rebuilt table.',
      demo: 'Run 03-send-money; in the timeline, show the 2-second gap after the click. Expected: green.',
      misconception: '“Compute the expected balance from the page.” Then a maths bug in the app is copied into the test.',
      next: 'Lab 04: the rules for the amount.' },
  }));

  Deck.slide(m2Demo({
    title: 'lab 04 · validation rules', sub: 'Terminal B, Terminal A keeps the app running',
    cmds: [
        '# UI mode: pick the file in the list, press ▶',
        H('npm run pw:ui'),
        '',
        '# or headless, just this file',
        H('npx playwright test 04-validation'),
        '',
        '# and watch the browser',
        'npx playwright test 04-validation --headed'],
    see: [
      '6 tests, each named after its case',
      'amount "" · "0" · "12.345" · "10000.01"',
      'a payee is required',
      'exactly ₹10,000 is accepted',
      'All green'],
    notes: { time: '1 min', say: 'Lab 04 turns the amount rules into one test per case, plus two more.', explain: 'Expected: 6 tests green. In UI mode, click each step in the timeline to show the DOM snapshot. If a test is red, read the error before changing anything.' } }));

  Deck.slide(m2Code({
    title: '04 · The rules as a table of cases',
    subtitle: 'Demo · npm run pw:ui · 04-validation',
    blocks: [
      { title: 'playwright/tests/04-validation.spec.js', lang: 'js', lines: [
        'const cases = [',
        "  { amount: '',",
        "    message: 'Enter an amount.' },",
        "  { amount: '0',",
        "    message: 'Enter an amount greater than zero.' },",
        "  { amount: '12.345',",
        "    message: 'Use at most two decimal places.' },",
        H("  { amount: '10000.01',"),
        H("    message: 'The limit per payment is ₹10,000.' },"),
        '];'] },
    ],
    points: [
      'One row per business rule',
      'Each row: a bad input',
      'And the exact message it must show',
      'Empty, zero, decimals, over the limit',
      'A new rule is one new row',
    ],
    notes: { time: '2 min',
      say: 'Data-driven testing starts with data. Each row is one rule from the requirements: the input that breaks it and the message the user must see.',
      explain: 'The messages are copied from the requirements, not from the app, so a wording change in the app is caught. The table reads like the acceptance criteria, which makes review with a product owner easy.',
      ask: 'Which rule is missing from this table?', expect: '“Insufficient balance.” when the amount is above the balance but under the limit; and the payee rule, which has its own test.',
      next: 'Turning the table into tests.' },
  }));

  Deck.slide(m2Code({
    title: '04 · One named test per case',
    blocks: [
      { title: 'playwright/tests/04-validation.spec.js', lang: 'js', lines: [
        'for (const c of cases) {',
        H('  test(`amount "${c.amount}" is rejected`,'),
        '    async ({ page }) => {',
        "    await page.getByLabel('Payee').selectOption('meera');",
        "    await page.getByLabel('Amount (₹)').fill(c.amount);",
        "    await page.getByRole('button',",
        "      { name: 'Send money' }).click();",
        H("    await expect(page.getByTestId('amount-error'))"),
        H('      .toHaveText(c.message);'),
        "    await expect(page.getByTestId('balance'))",
        "      .toHaveAttribute('data-amount', '25000');",
        '  });', '}'] },
    ],
    points: [
      'The loop creates one test per row',
      'The input is in the test’s name',
      'Fill the bad amount and send',
      'Check the exact error message',
      'Check the balance did not change',
    ],
    notes: { time: '4 min',
      say: 'One loop, four named tests. The report lists each case separately, so a failure says exactly which rule broke.',
      explain: 'Each case also proves no money moved. Two more tests in the file: no payee gives “Choose a payee.”, and exactly ₹10,000 is accepted and leaves ₹15,000.',
      demo: 'Run 04-validation; show six tests in the list, each named after its case. Expected: green.',
      misconception: '“One test with a loop of fills inside.” Then the first failure hides the rest; one test per case reports each.',
      next: 'Why the limit gets two tests.' },
  }));

  Deck.slide(T.bulletsSlide({
    title: 'Boundaries: test both sides of a limit',
    items: [
      { t: '₹10,000.00 is accepted', sub: 'balance becomes ₹15,000', em: 'check', kind: 'ok' },
      { t: '₹10,000.01 is rejected', sub: '“The limit per payment is ₹10,000.”', em: 'cross', kind: 'fail' },
      { t: '0 is rejected, 0.01 would be accepted', sub: 'the lower edge', em: 'flow' },
      { t: '12.34 accepted, 12.345 rejected', sub: 'the decimals rule', em: 'flow' },
      { t: 'Bugs live at the edges', sub: '> instead of >= passes every middle value', em: 'search', kind: 'ctl' },
    ],
    notes: { time: '1.5 min',
      say: 'A rule like “at most ₹10,000” has an edge. Test the last valid value and the first invalid one.',
      explain: 'A developer who writes amount >= LIMIT instead of amount > LIMIT breaks only the exact value 10,000. Every middle value still behaves. Lab 04 has both sides of the upper limit; 0.01 and 12.34 are good additions as an exercise.',
      ask: 'What are the boundaries of “Note: at most 40 characters”?', expect: '40 characters accepted, 41 not possible (maxlength), empty allowed.',
      next: 'Lab 05: the two-second wait.' },
  }));

  Deck.slide(m2Demo({
    title: 'lab 05 · waiting', sub: 'Terminal B, Terminal A keeps the app running',
    cmds: [
        '# UI mode: pick the file in the list, press ▶',
        H('npm run pw:ui'),
        '',
        '# or headless, just this file',
        H('npx playwright test 05-waiting'),
        '',
        '# and watch the browser',
        'npx playwright test 05-waiting --headed'],
    see: [
      '1 test, green in about 2.5 s',
      'Button: disabled, “Processing…”',
      'Status: “Processing payment…”',
      'Then: “sent to City Power Ltd”',
      'Button enabled again'],
    notes: { time: '1 min', say: 'Lab 05 checks the in-between state and the final result, with no sleep.', explain: 'Expected: 1 test green. In UI mode, click each step in the timeline to show the DOM snapshot. If a test is red, read the error before changing anything.' } }));

  Deck.slide(m2Code({
    title: '05 · Wait for the outcome, not the time',
    subtitle: 'Demo · npm run pw:ui · 05-waiting',
    blocks: [
      { title: 'playwright/tests/05-waiting.spec.js', lang: 'js', lines: [
        "await page.getByRole('button', { name: 'Send money' }).click();",
        "const button = page.getByTestId('send-button');", '',
        '// while the server works (about 2 s)',
        "await expect(button).toBeDisabled();",
        "await expect(button).toHaveText('Processing…');", '',
        '// no sleep: this retries until the result arrives',
        H("await expect(page.getByTestId('payment-status'))"),
        H("  .toContainText('sent to City Power Ltd');"),
        "await expect(button).toBeEnabled();"] },
    ],
    points: [
      'Click: the request starts',
      'Button disabled while processing',
      'Its text says Processing…',
      'Status retries until the result arrives',
      'Button enabled again afterwards',
    ],
    notes: { time: '5 min',
      say: 'Separate “the action happened” from “the business result arrived”. The click is instant; the result comes two seconds later.',
      explain: 'The test checks the in-between state too: a disabled button stops double payments, which is a real requirement. Web-first assertions re-check until they pass, so the test continues the moment the result appears. Never use page.waitForTimeout(2000).',
      demo: 'Run 05-waiting and watch the timeline gap.',
      misconception: '“Auto-waiting waits for everything.” It waits for the condition you assert, up to the timeout you set.',
      next: 'What if the server is slower than 5 s?' },
  }));

  Deck.slide(m2Code({
    title: 'Timeouts: three budgets',
    blocks: [
      { title: 'When the server needs 6 s', lang: 'js', lines: [
        '// terminal: PAYMENT_DELAY_MS=6000 npm start',
        '',
        { t: '// raise the budget for this assertion only', step: 1 },
        { t: "await expect(page.getByTestId('payment-status'))", step: 1 },
        { t: "  .toContainText('sent to City Power Ltd',", cls: 'hl', step: 1 },
        { t: '    { timeout: 10000 });', cls: 'hl', step: 1 }] },
    ],
    points: [
      'Test: 30 s for the whole test',
      'Assertion: 5 s per expect',
      'Action: no own limit, uses the test’s',
      'A slow step gets its own timeout',
      'Never raise every timeout to hide one',
    ],
    from: 2,
    notes: { time: '3 min',
      say: 'Playwright has separate time budgets. When one known step is slow, raise the budget for that step only.',
      explain: 'With a 6 s payment, the status assertion fails at 5 s with “Timed out 5000ms waiting for expect(locator).toContainText”. Giving that one assertion 10 s fixes it and keeps every other check strict. test.setTimeout raises the whole test’s limit when a test is long by nature.',
      demo: 'Optional: restart the app with PAYMENT_DELAY_MS=6000, show the failure, add { timeout: 10000 }, run again. Restart normally afterwards.',
      misconception: '“Set expect.timeout to 60 s globally.” Then a real failure takes a minute to report on every check.',
      next: 'Navigation: a protected page.' },
  }));

  Deck.slide(m2Demo({
    title: 'a slow server', sub: 'Optional · shows a timeout failure, then the fix',
    cmds: [
        '# Terminal A: stop the app (Ctrl+C), then',
        H('PAYMENT_DELAY_MS=6000 npm start'),
        '',
        '# Terminal B',
        'npx playwright test 05-waiting',
        '# red after 5 s: add { timeout: 10000 }',
        'npx playwright test 05-waiting',
        '',
        '# Terminal A: Ctrl+C, then back to normal',
        H('npm start')],
    see: [
      'First run: red at 5 s',
      '“Timed out 5000ms waiting for expect…”',
      'Add { timeout: 10000 } to that assertion',
      'Second run: green after about 6 s',
      'Restart the app normally afterwards'],
    notes: { time: '3 min', say: 'A deliberate timeout: the server now takes 6 s, longer than the 5 s assertion budget.', explain: 'Undo the code change after the demo so the lab file stays as it was. Forgetting to restart the app without the delay makes every later payment test slow.' } }));

  /* ---------- Navigation and session ---------- */
  Deck.slide(m2Code({
    title: 'A protected page sends you to sign in',
    blocks: [
      { title: 'New context: no one is signed in', lang: 'js', lines: [
        "test('the dashboard needs a sign-in', async ({ page }) => {",
        H("  await page.goto('/');"),
        H("  await expect(page).toHaveURL('/login');"),
        "  await expect(page.getByRole('heading',",
        "    { name: 'Sign in' })).toBeVisible();",
        '});'] },
    ],
    points: [
      'A fresh context has no session',
      'Open the dashboard directly',
      'The app redirects to /login',
      'The sign-in heading proves it',
      'A security rule, tested in the UI',
    ],
    notes: { time: '1.5 min',
      say: 'Because each test starts in a fresh context, testing “signed-out users cannot see the dashboard” takes three lines.',
      explain: 'Wallet Lab reads the user from sessionStorage and calls location.replace(\'/login\') when it is missing. toHaveURL waits for the redirect. In a real app the server must also refuse the API calls; module 5 tests that side. Run against Wallet Lab: green.',
      misconception: '“Hiding the page is enough security.” The UI redirect is convenience; the API must refuse too.',
      next: 'Signing out.' },
  }));

  Deck.slide(m2Code({
    title: 'Sign out ends the session',
    blocks: [
      { title: 'After sign-in in beforeEach', lang: 'js', lines: [
        H("await page.getByRole('button', { name: 'Sign out' }).click();"),
        "await expect(page).toHaveURL('/login');", '',
        '// the session is really gone',
        H("await page.goto('/');"),
        H("await expect(page).toHaveURL('/login');")] },
    ],
    points: [
      'Click Sign out by role',
      'We land on /login',
      'Then try the dashboard again',
      'Still sent back to /login',
      'Proves the session was cleared',
    ],
    notes: { time: '1.5 min',
      say: 'Landing on the sign-in page is not enough: a buggy sign-out could redirect and keep the session. The second visit proves the session is gone.',
      explain: 'Wallet Lab removes walletUser from sessionStorage and goes to /login. The follow-up goto is the real check. Run against Wallet Lab: green.',
      ask: 'What else should sign-out guarantee?', expect: 'The browser Back button does not show the account; the server session ends.',
      next: 'Running tests: the command line.' },
  }));

  /* ---------- Run ---------- */
  Deck.slide(m2Code({
    title: 'Run from the command line',
    blocks: [
      { title: 'Terminal', lang: 'text', lines: [
        H('npx playwright test'),
        'npx playwright test 03-send-money',
        'npx playwright test -g "boundary"',
        'npx playwright test --project=chromium',
        H('npx playwright test --headed'),
        'npx playwright show-report'] },
    ],
    points: [
      'All tests, headless: as CI runs them',
      'One file by part of its name',
      '-g: tests whose title matches',
      '--project: one browser only',
      '--headed: watch the browser',
      'show-report: open the HTML report',
    ],
    notes: { time: '1.5 min',
      say: 'Headless runs are what CI does and what you run before pushing. Filters let you run just the test you are working on.',
      explain: 'Headless means the browser has no window; it is the same engine and gives the same results. test.only in a file also narrows a run, but forbidOnly in CI configs stops it from being committed by accident.',
      next: 'The mode we use while writing tests.' },
  }));

  Deck.slide(m2Demo({
    title: 'run the whole suite', sub: 'Terminal B',
    cmds: [
        H('npm run test:pw'),
        '',
        '# open the report of that run',
        H('npm run pw:report'),
        '# stop the report server: Ctrl+C',
        '',
        '# one browser, one tag',
        'npx playwright test --project=chromium',
        'npx playwright test --grep @smoke'],
    see: [
      '20 tests across 7 files',
      'All green in the list reporter',
      'The HTML report opens in a browser',
      'Click a test to see its steps',
      'Ctrl+C stops the report server'],
    notes: { time: '2 min', say: 'This is what CI runs: every test, headless, then a report.', explain: '20 tests: lab 01 has 4, lab 04 has 6, lab 06 has 4, lab 07 has 3, the rest 1 each. The defect test is not included; it has its own config. The @smoke line selects nothing in the lab files unless you tagged a test.' } }));

  Deck.slide(T.bulletsSlide({
    title: 'UI mode: write and watch',
    items: [
      { t: 'Test list: run one test or a file', em: 'play' },
      { t: 'Timeline of every action', em: 'clock' },
      { t: 'DOM snapshot before and after each step', em: 'layers' },
      { t: 'Locator picker suggests locators', em: 'search' },
      { t: 'Watch mode reruns on save', em: 'flow' },
    ],
    side: T.callout('rule', 'Start it', 'npm run pw:ui') + T.callout('tip', 'Use it for', 'Writing and fixing tests.', 1),
    sideW: 520,
    notes: { time: '2 min',
      say: 'UI mode is the workbench for writing tests. You see the test list, run one test, then scrub through a timeline with a snapshot of the page at every step.',
      explain: 'The snapshots are real DOM, so you can inspect elements in them. The locator picker hovers an element and proposes a locator in the recommended order. Watch mode reruns a test whenever you save the file.',
      demo: 'Already open from the labs: show the timeline, a snapshot, the picker and the watch icon.',
      next: 'Recording a first draft: codegen.' },
  }));

  Deck.slide(m2Code({
    title: 'codegen: record a first draft',
    blocks: [
      { title: 'Terminal, then the code it writes', lang: 'js', lines: [
        H('// npx playwright codegen http://127.0.0.1:3000/login'),
        '',
        { t: "await page.getByLabel('Email').fill('asha@walletlab.test');", step: 1 },
        { t: "await page.getByLabel('Password').fill('Wallet@2026');", step: 1 },
        { t: "await page.getByRole('button', { name: 'Sign in' }).click();", step: 1 },
        { t: '// no assertions: you add the outcome checks', cls: 'bad', step: 1 }] },
    ],
    points: [
      'Opens a browser and a code window',
      'Each click becomes a line of code',
      'Picks role and label locators',
      'Can add simple visibility checks',
      'You still decide what proves success',
    ],
    from: 2,
    notes: { time: '2 min',
      say: 'codegen watches what you do and writes the matching code. It is the fastest way to get the locators for a long form.',
      explain: 'The toolbar can insert assertions for visibility, text and values, but it cannot know the business rule: that the balance should be 23,500. Treat the output as a draft; rename the test, add hooks and real assertions.',
      demo: 'Optional: run codegen, sign in, show the generated lines.',
      misconception: '“Recorded tests are finished tests.” They record actions, not intent.',
      next: 'Organising a growing suite: tags.' },
  }));

  Deck.slide(m2Demo({
    title: 'record with codegen', sub: 'Optional · Terminal B',
    cmds: [
        H('npx playwright codegen http://127.0.0.1:3000/login'),
        '',
        '# in the browser that opens:',
        '#   type the email and password',
        '#   click Sign in',
        '#   copy the code from the Inspector window',
        '# close both windows to stop'],
    see: [
      'A browser and an Inspector window',
      'Each click appears as a line of code',
      'Locators by label and role',
      'No outcome assertions yet'],
    notes: { time: '2 min', say: 'Record the sign-in once and compare the generated code with lab 01.', explain: 'Point out what codegen cannot know: that the balance must be ₹25,000.00 and the heading must name Asha. Those assertions are the tester’s job.' } }));

  /* ---------- Organise and reuse ---------- */
  Deck.slide(m2Code({
    title: 'Tags: run a slice of the suite',
    blocks: [
      { title: 'Tag a test', lang: 'js', lines: [
        "test('a valid sign-in lands on the dashboard',",
        H("  { tag: '@smoke' },"),
        '  async ({ page }) => { /* … */ });', '',
        "test.describe('validation', { tag: '@rules' }, () => {",
        '  // every test inside gets @rules',
        '});', '',
        '// terminal',
        H('npx playwright test --grep @smoke'),
        'npx playwright test --grep-invert @slow'] },
    ],
    points: [
      'A tag labels a test or a group',
      '--grep runs only matching tests',
      '--grep-invert leaves them out',
      'Smoke: a few fast, vital checks',
      'Tags show in the HTML report',
    ],
    notes: { time: '2 min',
      say: 'As a suite grows, you want to run part of it: a quick smoke set on every commit, the full set nightly. Tags make that a command-line choice.',
      explain: 'The tag option was added in Playwright 1.42; older projects put @smoke in the title, which --grep also matches. A tagged describe passes the tag to every test inside. Verified: --grep @smoke ran exactly the tagged test against Wallet Lab.',
      next: 'Skipping and focusing tests.' },
  }));

  Deck.slide(m2Code({
    title: 'skip, fixme, only',
    blocks: [
      { title: 'Change which tests run', lang: 'js', lines: [
        "test.skip('insufficient balance', async ({ page }) => {",
        '  // not reachable with today’s data', '});', '',
        H("test.fixme('note is shown in history', async () => {"),
        '  // known bug: tracked, not hidden', '});', '',
        { t: "test.only('debug just this one', …);", cls: 'bad' },
        { t: '// forbidOnly: !!process.env.CI', cls: 'bad' }] },
    ],
    points: [
      'skip: do not run, report as skipped',
      'fixme: skip because it is known broken',
      'Both stay visible in the report',
      'only: run just this test while debugging',
      'forbidOnly fails CI if one is left in',
    ],
    notes: { time: '1.5 min',
      say: 'Three ways to change what runs. skip and fixme are honest: the report counts them. only is a local debugging tool that must never reach CI.',
      explain: 'Wallet Lab’s “Insufficient balance” rule cannot be reached with the starter data, because the balance (₹25,000) is above the payment limit (₹10,000); that is a real reason to skip, with a comment. skip can also take a condition, such as test.skip(browserName === \'webkit\', \'reason\').',
      misconception: '“Delete the failing test until it is fixed.” Then nobody remembers it; fixme keeps it in the report.',
      next: 'Running tests at the same time.' },
  }));

  Deck.slide(m2Code({
    title: 'Parallel workers',
    blocks: [
      { title: 'playwright.config.js', lang: 'js', lines: [
        H('workers: 1,              // Wallet Lab demo: one at a time'),
        "workers: process.env.CI ? 2 : undefined,", '',
        H('fullyParallel: true,     // tests in one file in parallel too'), '',
        '// a file whose tests must run in order',
        "test.describe.configure({ mode: 'serial' });"] },
    ],
    points: [
      'A worker is a separate process',
      'Each has its own browser',
      'By default files run in parallel',
      'fullyParallel splits tests within a file',
      'Only isolated tests can run in parallel',
    ],
    notes: { time: '2 min',
      say: 'Workers are how Playwright makes a big suite fast: several processes, each with its own browser, run tests at the same time.',
      explain: 'The default is half the CPU cores. We use 1 today so the demo is readable; Wallet Lab’s tests are isolated and its server is stateless, so they also pass with more workers (checked with 2). serial mode exists for the rare file that cannot be split: if one test fails, the rest of the group is skipped.',
      misconception: '“Parallel runs cause flaky tests.” They reveal tests that were sharing state all along.',
      next: 'Reusing steps: page objects.' },
  }));

  Deck.slide(m2Code({
    title: 'Page object: one class per page',
    blocks: [
      { title: 'pages/login-page.js', lang: 'js', lines: [
        'class LoginPage {',
        '  constructor(page) {',
        '    this.page = page;',
        H("    this.email = page.getByLabel('Email');"),
        H("    this.password = page.getByLabel('Password');"),
        "    this.submit = page.getByRole('button',",
        "      { name: 'Sign in' });",
        '  }',
        "  async goto() { await this.page.goto('/login'); }",
        H('  async signIn(email, password) {'),
        '    await this.email.fill(email);',
        '    await this.password.fill(password);',
        '    await this.submit.click();',
        '  }', '}'] },
    ],
    points: [
      'Locators for one page in one place',
      'Methods for what a user does there',
      'A label changes: fix one line',
      'Tests read as user steps',
      'Keep assertions in the tests',
    ],
    notes: { time: '2 min',
      say: 'The sign-in steps appear in four of our files. A page object puts the locators and steps for one page in one class, so a UI change is fixed once.',
      explain: 'It is plain JavaScript, not a Playwright feature. Keep it thin: locators and actions. Leave assertions in the test, so each test still shows what it proves. This class was run against Wallet Lab.',
      misconception: '“Page objects must model every element.” Add what tests use; nothing more.',
      next: 'Using it in a test.' },
  }));

  Deck.slide(m2Code({
    title: 'The test with a page object',
    blocks: [
      { title: 'playwright/tests/01-login.spec.js (rewritten)', lang: 'js', lines: [
        "const { LoginPage } = require('../pages/login-page');", '',
        "test('a valid sign-in lands on the dashboard',",
        '  async ({ page }) => {',
        H('  const login = new LoginPage(page);'),
        H('  await login.goto();'),
        H("  await login.signIn('asha@walletlab.test', 'Wallet@2026');"),
        "  await expect(page).toHaveURL('/');",
        "  await expect(page.getByTestId('welcome'))",
        "    .toHaveText('Welcome back, Asha');",
        '});'] },
    ],
    points: [
      'Create the page object with page',
      'goto and signIn read like the story',
      'Same test, fewer details',
      'Assertions stay visible here',
      'The labs keep the long form for teaching',
    ],
    notes: { time: '1.5 min',
      say: 'The test now reads as the user story: go to sign-in, sign in, land on the dashboard.',
      explain: 'We kept the labs in the long form on purpose, so every locator is visible while learning. In a real suite, page objects or fixtures remove the repetition.',
      next: 'Going one step further: a fixture.' },
  }));

  Deck.slide(m2Code({
    title: 'A custom fixture: a signed-in page',
    blocks: [
      { title: 'fixtures.js', lang: 'js', lines: [
        "const base = require('@playwright/test');", '',
        H('const test = base.test.extend({'),
        H('  signedInPage: async ({ page }, use) => {'),
        '    const login = new LoginPage(page);',
        '    await login.goto();',
        "    await login.signIn('asha@walletlab.test', 'Wallet@2026');",
        "    await base.expect(page.getByTestId('welcome'))",
        "      .toHaveText('Welcome back, Asha');",
        H('    await use(page);'),
        '  },', '});', '',
        "test('…', async ({ signedInPage }) => { … });"] },
    ],
    points: [
      'extend adds your own fixture',
      'Setup runs before use(page)',
      'The test receives a signed-in page',
      'Code after use() is the clean-up',
      'Replaces beforeEach in every file',
    ],
    notes: { time: '2 min',
      say: 'Fixtures are Playwright’s way of sharing setup. Ask for signedInPage, and the test starts on Asha’s dashboard.',
      explain: 'Everything before use runs as setup, the test runs at use, and anything after it runs as teardown, even if the test failed. Only tests that ask for signedInPage pay for the sign-in. Verified: tests using this fixture passed against Wallet Lab. Storing the signed-in state and reusing it across tests is the next step, in an authentication follow-up session.',
      misconception: '“Fixtures are advanced; beforeEach is simpler.” For setup used across many files, a fixture is simpler to maintain.',
      next: 'Your turn: two more tests.' },
  }));

  Deck.slide(m2Code({
    title: 'Your turn: two tests to write',
    blocks: [
      { title: 'Exercise · add to 04-validation.spec.js', lang: 'js', lines: [
        '// 1. lower boundary: ₹0.01 is accepted',
        "//    pay Meera ₹0.01",
        "//    expect '₹0.01 sent to Meera Shah'",
        H("//    expect data-amount '24999.99'"), '',
        '// 2. note limit: at most 40 characters',
        "//    fill the note with 45 characters",
        H('//    expect the field to hold only 40')] },
    ],
    points: [
      'Use the locators from the labs',
      'Pick a role or label first',
      'Assert the outcome, not the click',
      'Work out expected values by hand',
      'Both pass on Wallet Lab today',
    ],
    notes: { time: '1 min to set, 10 min to solve',
      say: 'Two small tests that use everything from this module. Solve them after the session.',
      explain: 'Answer 1: selectOption(\'meera\'), fill(\'0.01\'), click Send money, toContainText(\'₹0.01 sent to Meera Shah\'), toHaveAttribute(\'data-amount\', \'24999.99\'). Answer 2: fill(\'x\'.repeat(45)), then toHaveValue(\'x\'.repeat(40)), because maxlength="40" stops the extra characters. Both were run against Wallet Lab: green.',
      ask: 'Why 24999.99 and not 24,999.99?', expect: 'data-amount holds the plain number; the formatted text has the comma and the ₹ sign.',
      next: 'Why tests never leak into each other.' },
  }));

  Deck.slide(T.diagram({
    title: 'Test isolation: every test starts fresh',
    svg: Dg.svg(1400, 400,
      TX(0, 28, 'Test A', { size: 26, weight: 700, step: 1 }) +
      chain([{ label: 'New context', icon: 'lock', kind: 'data' }, { label: 'Sign in' }, { label: 'Pay ₹1,500' }, { label: 'Balance 23,500', kind: 'ok' }],
        { w: 290, gap: 80, y: 45, h: 100, from: 1, reveal: false }) +
      TX(0, 228, 'Test B', { size: 26, weight: 700, step: 2 }) +
      chain([{ label: 'New context', icon: 'lock', kind: 'data' }, { label: 'Sign in' }, { label: 'Balance 25,000', kind: 'ok' }],
        { w: 290, gap: 80, y: 245, h: 100, from: 2, reveal: false }) +
      TX(1400, 362, 'Order does not matter.', { anchor: 'end', size: 24, weight: 600, step: 3 }) +
      TX(1400, 395, 'Any test can run alone.', { anchor: 'end', size: 24, weight: 600, step: 3 }),
      { title: 'Two tests, each with a new context and its own sign-in; test B never sees test A’s payment' }),
    notes: { time: '2 min',
      say: 'Test A pays ₹1,500. Test B still sees ₹25,000, because it has its own context and the server keeps no state.',
      explain: 'Isolation has two halves: the browser side (fresh context, done by Playwright) and the data side (the server or test data). Wallet Lab’s server is stateless; in a real app each test creates or resets its own data, often through an API.',
      misconception: '“Run the tests in order and reuse the payment.” Then test B fails whenever it runs alone or in parallel.',
      next: 'Module 5: API, network, debugging.' },
  }));

  /* ============================================================ 5 · PLAYWRIGHT API, NETWORK, DEBUGGING */
  Deck.chapter({ title: 'Playwright: API, network control, debugging', num: 5 });

  /* Module 3 helper: a code slide whose side panel explains the code (DOES). */
  const m3Code = (o) => T.code(Object.assign({ sideW: 520, side: DOES(o.points, o.from || 1) }, o));
  /* Demo checkpoint: the exact commands, one per line, and what the audience should see. */
  const m3Demo = (o) => T.code({ title: 'Demo checkpoint · ' + o.title, subtitle: o.sub,
    blocks: [{ title: o.where || 'Terminal · in wallet-lab/', lang: 'text', lines: o.cmds }], sideW: 560,
    side: `<div class="callout ok"><div class="label">What you should see</div>` +
      o.see.map((t, i) => `<p data-step="${i + 1}" style="font-size:22px;line-height:1.4;margin:0 0 12px"><b>${i + 1}.</b> ${t}</p>`).join('') + `</div>`,
    notes: o.notes });

  Deck.slide(T.opener({ question: 'What is happening between the page and the server, and how do we see it when a test fails?',
    notes: { time: '30 s', say: 'Three parts in this module. First, test the API directly. Then, watch and control the network the page uses. Last, investigate a real failure with Playwright’s evidence.', next: 'Why test the API at all.' } }));

  /* ---------- Part 1 · API testing ---------- */
  Deck.slide(T.bulletsSlide({
    title: 'Why test the API directly',
    items: [
      { t: 'Fast', sub: 'milliseconds: no browser, no rendering', em: 'clock' },
      { t: 'Precise', sub: 'status codes and exact JSON, not just what is shown', em: 'search' },
      { t: 'Reaches what the UI hides', sub: 'the server must refuse bad input too', em: 'shield' },
      { t: 'Prepares data for UI tests', sub: 'create what a test needs in one call', em: 'db' },
      { t: 'Same runner, same report', sub: 'API and UI tests side by side', em: 'check' },
    ],
    notes: { time: '1.5 min',
      say: 'The UI is a client of the API. Testing the API directly is faster and checks rules that the UI never lets you reach.',
      explain: 'The browser stops an amount of ₹10,000.01 before it is sent, but anyone can call the API with curl. The server must refuse it as well, and only an API test proves that. API calls are also the fastest way to set up data for UI tests in a real system.',
      misconception: '“The UI validates it, so the server does not need to.” The UI is optional for an attacker or a buggy client.',
      next: 'The Wallet Lab API.' },
  }));

  Deck.slide(T.bulletsSlide({
    title: 'The Wallet Lab API',
    items: [
      { t: 'POST /api/login', sub: '200 with the user · 400 missing fields · 401 wrong password', em: 'lock' },
      { t: 'GET /api/account', sub: '{ name: "Asha", balance: 25000 }', em: 'bank' },
      { t: 'GET /api/payees', sub: 'Ravi Kumar, Meera Shah, City Power Ltd', em: 'users' },
      { t: 'GET /api/transactions', sub: 'three starter rows, newest first', em: 'log' },
      { t: 'POST /api/payments', sub: '201 with a reference · 400 bad payee or amount · 405 wrong method', em: 'send' },
    ],
    notes: { time: '1.5 min',
      say: 'Five endpoints, all JSON. The page calls every one of them; today our tests call them too.',
      explain: 'The server keeps no state: a payment returns 201 and a reference, but the account balance from GET /api/account stays 25,000. That is why every test starts from the same data. The payment endpoint waits about 2 s on purpose.',
      demo: 'Optional: open http://127.0.0.1:3000/api/payees in the browser to show raw JSON.',
      next: 'Calling it from a test.' },
  }));

  Deck.slide(m3Code({
    title: 'The request fixture: HTTP without a page',
    blocks: [
      { title: 'playwright/tests/06-api.spec.js', lang: 'js', lines: [
        H("test('the payees API returns three payees',"),
        H('  async ({ request }) => {'),
        H("  const response = await request.get('/api/payees');"),
        '  expect(response.status()).toBe(200);',
        '  const payees = await response.json();',
        '  expect(payees).toHaveLength(3);',
        '  expect(payees[0])',
        "    .toMatchObject({ id: 'ravi', name: 'Ravi Kumar' });",
        '});'] },
    ],
    points: [
      'Ask for request instead of page',
      'No browser is opened',
      'Same baseURL as the UI tests',
      'get, post, put, delete, patch',
      'Each call returns a response',
    ],
    notes: { time: '2 min',
      say: 'request is a fixture, just like page. It sends HTTP calls from Node.js, using the baseURL from the config, so paths stay short.',
      explain: 'The request fixture is isolated per test, like a context: it has its own cookies. page.request also exists; it shares cookies with the page, which is handy when the API needs the page’s session.',
      misconception: '“API tests in Playwright start a browser.” Tests that only use request never launch one.',
      next: 'What a response gives you.' },
  }));

  Deck.slide(m3Code({
    title: 'Reading a response',
    blocks: [
      { title: 'GET /api/account', lang: 'js', lines: [
        "const response = await request.get('/api/account');", '',
        H('expect(response.ok()).toBeTruthy();         // 200–299'),
        H('expect(response.status()).toBe(200);'),
        "expect(response.headers()['content-type'])",
        "  .toContain('application/json');",
        H('expect(await response.json())'),
        "  .toEqual({ name: 'Asha', balance: 25000 });"] },
    ],
    points: [
      'ok(): any 2xx status',
      'status(): the exact code',
      'headers(): content type and more',
      'json(): the parsed body',
      'text() for non-JSON bodies',
    ],
    notes: { time: '1.5 min',
      say: 'A response has three parts worth checking: the status, the headers and the body.',
      explain: 'Check the exact status when it carries meaning, such as 201 for created. json() is awaited because the body is read from the network. Every line on this slide was run against Wallet Lab.',
      misconception: '“ok() is enough.” 200 and 201 mean different things; check the exact code when the contract says so.',
      next: 'Lab 06: a payment through the API.' },
  }));

  Deck.slide(m3Demo({
    title: 'lab 06 · API tests', sub: 'Terminal B, Terminal A keeps the app running',
    cmds: [
        '# UI mode: pick the file in the list, press ▶',
        H('npm run pw:ui'),
        '',
        '# or headless, just this file',
        H('npx playwright test 06-api')],
    see: [
      '4 tests, no browser window',
      'Payees, payment, limit, wrong password',
      '3 finish in milliseconds',
      'The payment takes about 2 s'],
    notes: { time: '1 min', say: 'Lab 06 tests the API with the request fixture only.', explain: 'Expected: 4 tests green. Point at the durations: only the payment waits, because the server delays it on purpose.' } }));

  Deck.slide(m3Code({
    title: '06 · A valid payment returns 201',
    subtitle: 'Demo · npm run pw:ui · 06-api',
    blocks: [
      { title: 'playwright/tests/06-api.spec.js', lang: 'js', lines: [
        "const response = await request.post('/api/payments',",
        H("  { data: { payeeId: 'ravi', amount: 1500 } });"),
        H('expect(response.status()).toBe(201);'),
        'const body = await response.json();',
        'expect(body).toMatchObject({',
        "  payee: 'Ravi Kumar', amount: 1500, status: 'SUCCESS' });",
        H('expect(body.reference).toMatch(/^PAY-\\d{4}$/);')] },
    ],
    points: [
      'data: sent as a JSON body',
      '201: the payment was created',
      'Payee name comes back resolved',
      'Status SUCCESS in the body',
      'Reference checked by its shape',
    ],
    notes: { time: '3 min',
      say: 'The same payment the UI makes, without the UI. We send the payee id and amount, and check the server’s answer.',
      explain: 'data: { … } is serialised as JSON with the right content type. The payee comes back as a name, which proves the server looked it up. The reference is random, so a regex checks its shape. This test takes about 2 s because of the server’s deliberate delay; the others in the file take milliseconds.',
      demo: 'Run 06-api; point at the durations in the list.',
      next: 'The server must also say no.' },
  }));

  Deck.slide(m3Code({
    title: '06 · The server refuses a bad amount',
    blocks: [
      { title: 'playwright/tests/06-api.spec.js', lang: 'js', lines: [
        "const response = await request.post('/api/payments',",
        H("  { data: { payeeId: 'ravi', amount: 10000.01 } });"),
        H('expect(response.status()).toBe(400);'),
        'expect(await response.json()).toEqual({',
        "  error: 'Amount must be between ₹0.01 and ₹10,000.' });"] },
    ],
    points: [
      'The same boundary as lab 04',
      'Sent straight to the server',
      'The browser’s check is skipped',
      '400: the request is refused',
      'The error text is part of the contract',
    ],
    notes: { time: '2 min',
      say: 'Lab 04 proved the page refuses ₹10,000.01. This proves the server does too, which is the check that actually protects the money.',
      explain: 'toEqual requires the whole body to match exactly, so any extra or changed field fails. The message is a contract with any client that shows it. The server also refuses 0, negative amounts and three decimals with the same 400.',
      ask: 'Which other bad inputs should the server refuse?', expect: 'A missing payee id, an unknown payee, text instead of a number, a negative amount.',
      next: 'More refusals.' },
  }));

  Deck.slide(m3Code({
    title: 'Contract checks: every refusal has a code',
    blocks: [
      { title: 'All run against Wallet Lab', lang: 'js', lines: [
        '// unknown payee',
        "let r = await request.post('/api/payments',",
        "  { data: { payeeId: 'nobody', amount: 10 } });",
        H("expect(r.status()).toBe(400);   // 'Unknown payee.'"), '',
        '// wrong method',
        "r = await request.get('/api/payments');",
        H("expect(r.status()).toBe(405);   // 'Use POST.'"), '',
        '// sign-in: missing password, wrong password',
        "r = await request.post('/api/login',",
        "  { data: { email: 'asha@walletlab.test' } });",
        H("expect(r.status()).toBe(400);")] },
    ],
    points: [
      '400: the request itself is wrong',
      '401: who you are is not accepted',
      '405: the method is not allowed',
      'Each code tells the client what to do',
      'Test one refusal per test in a real suite',
    ],
    notes: { time: '2 min',
      say: 'A good API refuses in a precise way. The status code tells the client whether to fix the input, sign in again or use another method.',
      explain: 'Wallet Lab answers 400 with “Email and password are required.” for a missing field, 401 with “Email or password is incorrect.” for a wrong password, and 405 with “Use POST.” for GET on the payments endpoint. Lab 06 has the 401 case. On the slide they are grouped to save space; in a suite, give each its own named test.',
      next: 'API and UI in one test.' },
  }));

  Deck.slide(m3Code({
    title: 'Check the UI against the API',
    blocks: [
      { title: 'After sign-in', lang: 'js', lines: [
        H('const payees = await (await page.request'),
        H("  .get('/api/payees')).json();"), '',
        '// one option per payee, plus “Choose a payee”',
        "await expect(page.getByLabel('Payee').locator('option'))",
        H('  .toHaveCount(payees.length + 1);')] },
    ],
    points: [
      'page.request: API calls from a UI test',
      'Read the payees from the API',
      'Count the options in the list',
      'Plus one for the placeholder option',
      'Proves the page shows every payee',
    ],
    notes: { time: '1.5 min',
      say: 'API and UI checks can meet in one test: ask the API what should be there, then check the page shows it.',
      explain: 'This is useful when the data changes per environment: the test reads the truth instead of hard-coding it. Use it with care: if both API and UI are wrong in the same way, the test still passes, so keep some hand-written expected values too.',
      next: 'Using the session to skip steps.' },
  }));

  Deck.slide(m3Code({
    title: 'Skip the sign-in form when it is not the point',
    blocks: [
      { title: 'Set the session before the page loads', lang: 'js', lines: [
        H('await page.addInitScript(() => {'),
        "  sessionStorage.setItem('walletUser', JSON.stringify(",
        "    { name: 'Asha', email: 'asha@walletlab.test' }));",
        '});',
        H("await page.goto('/');"),
        "await expect(page.getByTestId('welcome'))",
        "  .toHaveText('Welcome back, Asha');"] },
    ],
    points: [
      'addInitScript runs before the app’s code',
      'It writes the signed-in user',
      'The dashboard opens directly',
      'Saves the form steps in every test',
      'Keep the real sign-in tests too',
    ],
    notes: { time: '2 min',
      say: 'Only the sign-in tests need to type into the sign-in form. Others can start already signed in.',
      explain: 'Wallet Lab keeps the signed-in user in sessionStorage, so writing it before the page loads is enough. In real apps the session is usually a cookie: sign in once with an API call and save storageState, which is the authentication follow-up topic. Run against Wallet Lab: green.',
      misconception: '“Then sign-in is not tested.” Lab 01 still tests it; the other tests just do not repeat it.',
      next: 'Part 2: the network between page and server.' },
  }));

  /* ---------- Part 2 · Network ---------- */
  Deck.slide(T.diagram({
    title: 'Network control: observe, mock, or pass through',
    svg: Dg.svg(1400, 430,
      N({ x: 0, y: 150, w: 300, h: 120, label: 'Wallet Lab page', sub: 'fetch /api/payments', icon: 'layout', step: 1 }) +
      A(300, 210, 450, 210, { step: 1 }) +
      N({ x: 450, y: 150, w: 360, h: 120, label: 'Route handler', sub: 'page.route', icon: 'decision', kind: 'ctl', step: 2 }) +
      Dg.elbow(810, 190, 960, 80, { step: 3 }) +
      N({ x: 960, y: 20, w: 440, h: 120, label: 'Mock response', sub: '201 PAY-0001 · or 503', icon: 'diff', kind: 'ok', step: 3 }) +
      Dg.elbow(810, 230, 960, 340, { step: 4 }) +
      N({ x: 960, y: 280, w: 440, h: 120, label: 'Real server', sub: 'about 2 s · random reference', icon: 'server', step: 4 }) +
      TX(880, 70, 'fulfill', { size: 22, anchor: 'middle', step: 3 }) + TX(880, 395, 'continue', { size: 22, anchor: 'middle', step: 4 }),
      { title: 'A route handler sits between the page and the server: it can return a mock response or let the request continue' }),
    notes: { time: '2 min',
      say: 'Playwright can stand between the page and the server. The page makes a request, a route handler catches it, and either fulfils it with a mock or lets it continue to the real server.',
      explain: 'Without a route, you can still observe traffic: wait for a request or a response and inspect it. The next slides take each option one at a time: observe, then mock, then change, then break.',
      misconception: '“Mock everything.” Then you test your mocks, not the system.',
      next: 'Observe: wait for a response.' },
  }));

  Deck.slide(m3Code({
    title: 'Observe: wait for the real response',
    blocks: [
      { title: 'Tie the random reference to the UI', lang: 'js', lines: [
        "await page.getByLabel('Payee').selectOption('ravi');",
        "await page.getByLabel('Amount (₹)').fill('1500');",
        H('const responsePromise = page.waitForResponse('),
        H("  '**/api/payments');"),
        "await page.getByRole('button', { name: 'Send money' }).click();",
        H('const response = await responsePromise;'), '',
        'expect(response.status()).toBe(201);',
        'const { reference } = await response.json();',
        "await expect(page.getByTestId('payment-status'))",
        H('  .toContainText(`Reference ${reference}.`);')] },
    ],
    points: [
      'Start waiting before the click',
      'The click sends the real request',
      'Then take the response',
      'Check its status and read the reference',
      'Prove the page shows that same reference',
    ],
    notes: { time: '2.5 min',
      say: 'Lab 03 could only check the reference’s shape. Watching the response lets us check the page shows exactly the reference the server sent.',
      explain: 'waitForResponse accepts a glob, a regex or a function, for example response => response.url().endsWith(\'/api/payments\') && response.status() === 201. Nothing is mocked: this is the real server, with its 2 s delay. Run against Wallet Lab: green.',
      misconception: '“The UI shows a reference, so it must be the right one.” A bug could show an old or invented reference; this test would catch it.',
      next: 'Why the order of those lines matters.' },
  }));

  Deck.slide(T.code({
    title: 'Start waiting before you act',
    blocks: [
      { title: 'Too late vs in time', lang: 'js', lines: [
        { t: '// fragile: the response may already be gone', cls: 'bad' },
        { t: "await page.getByRole('button',", cls: 'bad' },
        { t: "  { name: 'Send money' }).click();", cls: 'bad' },
        { t: 'const r = await page.waitForResponse(', cls: 'bad' },
        { t: "  '**/api/payments');", cls: 'bad' },
        '',
        { t: '// reliable: listen first, then act, then await', step: 1 },
        { t: 'const responsePromise = page.waitForResponse(', cls: 'hl', step: 1 },
        { t: "  '**/api/payments');", cls: 'hl', step: 1 },
        { t: "await page.getByRole('button',", step: 1 },
        { t: "  { name: 'Send money' }).click();", step: 1 },
        { t: 'const response = await responsePromise;', cls: 'hl', step: 1 }] },
    ],
    side: DOES(['The click can trigger a fast response', 'Waiting after it can miss the event', 'Create the promise first, without await', 'Await it after the action'], 2),
    sideW: 520,
    notes: { time: '1.5 min',
      say: 'A wait only sees events that happen after it starts. If the response is quick, a wait that starts after the click can miss it and time out.',
      explain: 'Wallet Lab’s 2 s delay hides this bug, which is exactly why it is dangerous: the same test fails against a fast mock or a fast server. The rule holds for waitForRequest, waitForResponse, waitForEvent and the popup and download events.',
      misconception: '“It passes, so the order is fine.” It passes only while the server is slow.',
      next: 'Observe what the page sent.' },
  }));

  Deck.slide(m3Demo({
    title: 'lab 07 · network mocking', sub: 'Terminal B, Terminal A keeps the app running',
    cmds: [
        '# UI mode: pick the file in the list, press ▶',
        H('npm run pw:ui'),
        '',
        '# or headless, just this file',
        H('npx playwright test 07-mocking')],
    see: [
      '3 tests, all green',
      'Mocked success: well under 1 s',
      '503: “Nothing was charged.”',
      'Empty history: “No transactions yet.”'],
    notes: { time: '1 min', say: 'Lab 07 checks the request the page sends and mocks three server answers.', explain: 'Expected: 3 tests green. Compare the mocked success with lab 03: same flow, no 2 s wait.' } }));

  Deck.slide(m3Code({
    title: '07 · Check what the page sent',
    subtitle: 'Demo · npm run pw:ui · 07-mocking',
    blocks: [
      { title: 'playwright/tests/07-mocking.spec.js', lang: 'js', lines: [
        H("const request = page.waitForRequest('**/api/payments');"), '',
        "await page.getByLabel('Payee').selectOption('ravi');",
        "await page.getByLabel('Amount (₹)').fill('1500');",
        "await page.getByRole('button', { name: 'Send money' }).click();", '',
        H('expect((await request).postDataJSON())'),
        H("  .toMatchObject({ payeeId: 'ravi', amount: 1500 });")] },
    ],
    points: [
      'Wait for the request, not the response',
      'Fill the form and send',
      'postDataJSON: the body the page sent',
      'Payee id and amount are correct',
      'Proves the form maps to the API',
    ],
    notes: { time: '2 min',
      say: 'The other direction: did the page send the right data? A UI can show the right message and still send the wrong amount.',
      explain: 'The amount is sent as the number 1500, not the string “1500”, and toMatchObject checks that type as well. The note field is also in the body; toMatchObject ignores fields we did not list.',
      next: 'Mock: replace the server’s answer.' },
  }));

  Deck.slide(m3Code({
    title: 'page.route: catch a request',
    blocks: [
      { title: 'Three ways to match', lang: 'js', lines: [
        '// glob: any host, this path',
        H("await page.route('**/api/payments', handler);"), '',
        '// regular expression',
        "await page.route(/\\/api\\/transactions$/, handler);", '',
        '// stop catching it',
        "await page.unroute(/\\/api\\/transactions$/);", '',
        '// the handler decides',
        H('const handler = route => route.fulfill({ … });')] },
    ],
    points: [
      'Register before the request happens',
      'Glob, regex or a function to match',
      'The handler gets a route object',
      'fulfill, continue, abort or fetch',
      'unroute removes it again',
    ],
    notes: { time: '2 min',
      say: 'page.route registers a handler for matching requests. Every matching request from that page goes to your handler first.',
      explain: 'Register routes before the page makes the call: before goto for data loaded on start, or before the click for a payment. ** matches any characters including slashes, so **/api/payments matches any host. context.route applies to every page in the context. Run against Wallet Lab: the regex route and unroute both work.',
      misconception: '“Route after page.goto.” The data on load has already been fetched by then; reload after routing, as lab 07 does.',
      next: 'fulfill: a mocked success.' },
  }));

  Deck.slide(m3Code({
    title: '07 · Mock a success: fast and predictable',
    blocks: [
      { title: 'playwright/tests/07-mocking.spec.js', lang: 'js', lines: [
        "await page.route('**/api/payments', route => route.fulfill({",
        H('  status: 201,'),
        H("  json: { reference: 'PAY-0001', payee: 'Ravi Kumar',"),
        "          amount: 1500, status: 'SUCCESS' }",
        '}));',
        '// pay ₹1,500 to Ravi Kumar, then:',
        "await expect(page.getByTestId('payment-status')).toHaveText(",
        H("  '₹1,500.00 sent to Ravi Kumar. Reference PAY-0001.');")] },
    ],
    points: [
      'fulfill answers without the server',
      'json sets body and content type',
      'The reference is fixed: PAY-0001',
      'So the exact message can be checked',
      'No 2 s wait: under a second',
    ],
    notes: { time: '3 min',
      say: 'A mocked success is instant and its reference is fixed, so we can assert the whole message exactly.',
      explain: 'The UI code that formats the message runs for real; only the server is replaced. Compare the durations: lab 03 takes about 2.5 s, this test well under one.',
      demo: 'Run 07-mocking and compare durations with lab 03.',
      misconception: '“A green mocked test proves the server works.” It proves the UI handles that response.',
      next: 'Mock a failure.' },
  }));

  Deck.slide(m3Code({
    title: '07 · Mock a failure: nothing is charged',
    blocks: [
      { title: 'playwright/tests/07-mocking.spec.js', lang: 'js', lines: [
        "await page.route('**/api/payments',",
        H("  route => route.fulfill({ status: 503, body: '' }));"),
        '// pay ₹1,500 to Ravi Kumar, then:',
        "await expect(page.getByTestId('payment-status')).toHaveText(",
        H("  'Payment service is unavailable. Nothing was charged.');"),
        "await expect(page.getByTestId('balance'))",
        H("  .toHaveAttribute('data-amount', '25000');"),
        "await expect(page.getByTestId('txn-row')).toHaveCount(3);"] },
    ],
    points: [
      '503: the service is down',
      'Hard to cause on a real server',
      'The user is told nothing was charged',
      'The balance does not move',
      'No new history row appears',
    ],
    notes: { time: '3 min',
      say: 'Failures are where mocking pays off most. A 503 on demand is hard to get from a real server, and the app’s behaviour in that moment is critical.',
      explain: 'The three assertions together prove the app did not pretend the payment happened: the message, the unchanged balance and the unchanged history. A bug that deducts first and then checks the response would fail here.',
      next: 'Mock the data a page loads.' },
  }));

  Deck.slide(m3Code({
    title: '07 · Mock data: an empty history',
    blocks: [
      { title: 'playwright/tests/07-mocking.spec.js', lang: 'js', lines: [
        "await page.route('**/api/transactions',",
        H('  route => route.fulfill({ json: [] }));'),
        H('await page.reload();'),
        "await expect(page.getByTestId('txn-empty'))",
        "  .toHaveText('No transactions yet.');"] },
    ],
    points: [
      'The history comes from an API call',
      'Answer it with an empty list',
      'Reload so the page asks again',
      'The empty state appears',
      'A state the real data never shows',
    ],
    notes: { time: '1.5 min',
      say: 'Asha always has three transactions, so the empty state never appears with real data. One mock shows it.',
      explain: 'The route is added after sign-in, when the dashboard has already loaded its data, so the test reloads. New users, long lists and odd characters in names are other states worth mocking.',
      ask: 'What other data states would you mock?', expect: 'Fifty transactions, a very long payee name, a zero balance, a load error.',
      next: 'When loading fails.' },
  }));

  Deck.slide(m3Code({
    title: 'Mock load errors: each part fails on its own',
    blocks: [
      { title: 'Route before sign-in, so the dashboard load is caught', lang: 'js', lines: [
        "await page.route('**/api/account',",
        H('  route => route.fulfill({ status: 503 }));'),
        '// sign in, then:',
        "await expect(page.getByTestId('balance'))",
        H("  .toHaveText('Balance unavailable');"), '',
        "await page.route('**/api/payees',",
        H('  route => route.fulfill({ status: 500 }));'),
        '// sign in, then:',
        "await expect(page.getByTestId('payee-error'))",
        H("  .toHaveText('Payees could not be loaded.');")] },
    ],
    points: [
      'The dashboard makes three calls',
      'Break one call at a time',
      'Balance shows a clear message',
      'Payees show their own error',
      'The rest of the page still works',
    ],
    notes: { time: '2 min',
      say: 'A good page fails gracefully: when one part cannot load, that part says so and the rest still works.',
      explain: 'Wallet Lab loads the account, the payees and the transactions separately, each with its own error message. These tests are two of the most valuable you can add, because real outages are partial. Both ran against Wallet Lab: green.',
      next: 'Change a real response instead of replacing it.' },
  }));

  Deck.slide(m3Code({
    title: 'Change a real response',
    blocks: [
      { title: 'Fetch, edit, fulfil', lang: 'js', lines: [
        "await page.route('**/api/account', async route => {",
        H('  const response = await route.fetch();'),
        '  const json = await response.json();',
        H('  json.balance = 999.5;'),
        H('  await route.fulfill({ response, json });'),
        '});',
        '// sign in, then:',
        "await expect(page.getByTestId('balance'))",
        "  .toHaveText('₹999.50');"] },
    ],
    points: [
      'fetch sends the real request',
      'Read the real JSON',
      'Change one field only',
      'Fulfil with the edited body',
      'Here: proves formatting of 999.5',
    ],
    notes: { time: '2 min',
      say: 'Sometimes you want the real answer with one detail changed. route.fetch gets the real response; you edit it and pass it on.',
      explain: 'This keeps the mock close to reality: every field the server sends is real except the one under test. Here it proves the page formats 999.5 as ₹999.50 with two decimals. Run against Wallet Lab: green.',
      next: 'Break the connection itself.' },
  }));

  Deck.slide(m3Code({
    title: 'abort: the network fails',
    blocks: [
      { title: 'No answer at all', lang: 'js', lines: [
        H("await page.route('**/api/payments', route => route.abort());"),
        '// pay ₹1,500 to Ravi Kumar, then:',
        "await expect(page.getByTestId('payment-status')).toHaveText(",
        H("  'Payment service is unavailable. Nothing was charged.');")] },
    ],
    points: [
      'abort: the request never reaches a server',
      'Like Wi-Fi dropping mid-payment',
      'fetch throws an error in the page',
      'The app shows the same safe message',
      'Different from a 503 answer',
    ],
    notes: { time: '1.5 min',
      say: 'A 503 is the server answering “not now”. abort is no answer at all, like a dropped connection. Apps often handle the two differently.',
      explain: 'In Wallet Lab, fetch rejects with “Failed to fetch”, and the code maps it to the same message as a 503. Run against Wallet Lab: green. abort also takes a reason, such as \'timedout\' or \'internetdisconnected\'.',
      misconception: '“A 503 test covers network errors.” A thrown fetch error goes through a different code path.',
      next: 'Slow the network down.' },
  }));

  Deck.slide(m3Code({
    title: 'Slow a request down on purpose',
    blocks: [
      { title: 'Delay, then let it through', lang: 'js', lines: [
        "await page.route('**/api/payments', async route => {",
        H('  await new Promise(r => setTimeout(r, 4000));'),
        H('  await route.continue();'),
        '});',
        '// pay ₹100 to Ravi Kumar, then:',
        "await expect(page.getByTestId('payment-status'))",
        "  .toHaveText('Processing payment…');",
        "await expect(page.getByTestId('payment-status'))",
        H("  .toContainText('sent to Ravi Kumar', { timeout: 10000 });")] },
    ],
    points: [
      'Hold the request for 4 s',
      'continue sends it to the real server',
      'The in-between state is easy to see',
      'Prove the app stays usable while slow',
      'Raise that one assertion’s timeout',
    ],
    notes: { time: '1.5 min',
      say: 'Lab 05 relied on the server’s own 2 s delay. With a route you control the delay yourself, in any environment.',
      explain: 'continue can also change the request on its way, for example headers or the body. With 4 s plus the server’s 2 s, the success arrives after 6 s, so that assertion needs a 10 s budget. Run against Wallet Lab: green.',
      next: 'Record and replay real traffic.' },
  }));

  Deck.slide(m3Code({
    title: 'Record and replay: routeFromHAR',
    blocks: [
      { title: 'A HAR file holds real requests and responses', lang: 'js', lines: [
        '// 1. record once from the real server',
        "await page.routeFromHAR('hars/payees.har',",
        H("  { url: '**/api/payees', update: true });"), '',
        '// 2. later runs answer from the file',
        "await page.routeFromHAR('hars/payees.har',",
        H("  { url: '**/api/payees' });")] },
    ],
    points: [
      'update: true records real traffic',
      'The file is saved next to the tests',
      'Later runs replay it, no server needed',
      'url limits it to some calls',
      'Re-record when the API changes',
    ],
    notes: { time: '1.5 min',
      say: 'Writing mocks by hand gets tedious for large responses. A HAR file records real traffic once and replays it.',
      explain: 'HAR is a standard format that browsers’ DevTools also export. Commit the files with the tests, and re-record them when the API contract changes, or the mocks drift from reality. Both record and replay ran against Wallet Lab: green.',
      next: 'When to mock and when not to.' },
  }));

  Deck.slide(T.versus({
    title: 'Mock or real server?',
    left: { title: 'Mock', sub: 'control the answer', icon: 'diff', kind: 'ctl', items: ['Errors: 503, 500, timeouts', 'Rare data: empty, huge, odd', 'Random values made fixed', 'Slow or paid third parties'] },
    right: { title: 'Real server', sub: 'prove it works together', icon: 'server', kind: 'ok', items: ['The main happy paths', 'Contracts between UI and API', 'Anything about money moving', 'At least one test per flow'] },
    statement: 'Mocks test the UI’s handling.<br>Real calls test the system.', statementIcon: 'check',
    notes: { time: '1.5 min',
      say: 'Mocking is a tool for states you cannot easily reach. It does not replace tests against the real server.',
      explain: 'A useful split: every main flow has at least one real end-to-end test, and mocks cover the error and edge states around it. Keep mock data in sync with the real contract, for example with HAR re-recording or API tests like lab 06.',
      misconception: '“Mocked tests are faster, so mock everything.” Then a broken server passes every test.',
      next: 'Part 3: a real failure.' },
  }));

  /* ---------- Part 3 · Debugging ---------- */
  Deck.slide(m3Demo({
    title: 'the balance defect', sub: 'Red on purpose · Terminal B',
    cmds: [
        H('npm run pw:defect'),
        '# fails after the 5 s retry',
        '',
        '# open the evidence',
        H('npm run pw:report'),
        '# click the failed test, then its trace',
        '# stop the report server: Ctrl+C'],
    see: [
      '1 test, red',
      'Expected “23500”, received “22000”',
      'The report shows the error',
      'A screenshot of the dashboard',
      'A trace you can open'],
    notes: { time: '1 min', say: 'Run the deliberately failing test, then open the report it leaves behind.', explain: 'Make it clear in advance that red is the expected result. The normal suite (npm run test:pw) never includes this file.' } }));

  Deck.slide(m3Code({
    title: 'Investigate a failure: the balance defect',
    subtitle: 'Demo · npm run pw:defect · red on purpose',
    blocks: [
      { title: 'playwright/defects/balance-defect.spec.js', lang: 'js', lines: [
        "await page.goto('/?trainer=balance-bug');   // deducts twice",
        "await page.getByLabel('Payee').selectOption('ravi');",
        "await page.getByLabel('Amount (₹)').fill('1500');",
        "await page.getByRole('button', { name: 'Send money' }).click();",
        "await expect(page.getByTestId('payment-status'))",
        "  .toContainText('sent to Ravi Kumar');",
        '// correct business expectation: 25,000 − 1,500',
        H("await expect(page.getByTestId('balance'))"),
        H("  .toHaveAttribute('data-amount', '23500');")] },
    ],
    points: [
      'The trainer switch adds a defect',
      'Pay ₹1,500 to Ravi Kumar',
      'The success message appears',
      'The rule says 23,500 is left',
      'The app deducts twice: 22,000',
    ],
    notes: { time: '3 min',
      say: 'This test must fail. The trainer switch deducts the payment twice: 25,000 − 3,000 = 22,000. The rule says 23,500.',
      explain: 'The defect test lives outside testDir and runs with its own config, so the normal suite stays green. Never “fix” the test by changing 23500 to 22000: the test is right, the product is wrong.',
      demo: 'npm run pw:defect. It fails after the 5 s assertion retry.',
      misconception: '“A red test is a broken test.” Here it is the only thing telling the truth.',
      next: 'Reading the error.' },
  }));

  Deck.slide(m3Code({
    title: 'Read the error first',
    blocks: [
      { title: 'Terminal (shortened)', lang: 'text', lines: [
        'Error: expect(locator).toHaveAttribute(expected) failed', '',
        'Locator:  getByTestId(\'balance\')',
        H('Expected: "23500"'),
        H('Received: "22000"'),
        'Timeout:  5000ms', '',
        'Call log:',
        '  14 × locator resolved to <div … data-amount="22000">',
        '       ₹22,000.00</div>',
        '     - unexpected value "22000"'] },
    ],
    points: [
      'Which assertion failed',
      'Which element it checked',
      'Expected vs received values',
      'It retried 14 times for 5 s',
      'The value never changed: not timing',
    ],
    notes: { time: '2 min',
      say: 'Before opening any tool, read the error. It already says what was checked, what was expected, what was found, and that waiting longer would not have helped.',
      explain: 'The call log shows the locator resolved 14 times, always to 22000. A timing problem would show the value changing or the element missing. Here the value is stable and wrong: a product defect. This output is copied from a real run against Wallet Lab.',
      ask: 'Is this a test defect, a product defect or an environment problem?', expect: 'Product defect: the element was found, the value was stable, and the expected value follows the rule.',
      next: 'The HTML report.' },
  }));

  Deck.slide(T.bulletsSlide({
    title: 'The HTML report: the whole run',
    items: [
      { t: 'Every test, with pass, fail, flaky, skipped', em: 'check' },
      { t: 'Filter by status, search by name or tag', em: 'search' },
      { t: 'Each test’s steps, with timings', em: 'clock' },
      { t: 'The error, a screenshot and the trace', em: 'file' },
      { t: 'A static folder: share it from CI', em: 'folder' },
    ],
    side: T.callout('rule', 'Open it', 'npm run pw:report') + T.callout('tip', 'Where', 'playwright-report/index.html', 1),
    sideW: 520,
    notes: { time: '2 min',
      say: 'The HTML report is the summary of a run. For a failed test it collects everything in one place: the error, the screenshot and the trace.',
      explain: 'Our config writes it after every run without opening it (open: \'never\'). show-report serves it locally. In CI, upload the playwright-report folder as an artifact; anyone can open it later.',
      demo: 'npm run pw:report. Open the failed defect test: the error, the screenshot, then the trace link. Stop the server with Ctrl+C when done.',
      next: 'What a trace contains.' },
  }));

  Deck.slide(T.bulletsSlide({
    title: 'Trace Viewer: a recording of the test',
    items: [
      { t: 'Timeline of every action and assertion', em: 'clock' },
      { t: 'DOM snapshots: before, during, after each step', em: 'layers' },
      { t: 'Network: every request and response', em: 'globe' },
      { t: 'Console messages and page errors', em: 'log' },
      { t: 'The source line of each step', em: 'code' },
    ],
    notes: { time: '2 min',
      say: 'A trace is a full recording of the test. You can step through it like a video, but every frame is a real DOM you can inspect.',
      explain: 'For the defect: click the payment click step and see the balance at 25,000 before; click the assertion and see 22,000. The network tab shows one POST /api/payments with amount 1500, which proves the server was asked once: the double deduction is in the page’s code.',
      demo: 'From the report, open the trace. Show the click step, the before/after snapshots, then the network tab with the single POST.',
      misconception: '“A screenshot is enough.” It shows the end; the trace shows how the page got there.',
      next: 'When traces are recorded.' },
  }));

  Deck.slide(m3Demo({
    title: 'open the trace', sub: 'After npm run pw:defect',
    cmds: [
        '# from the report: click the trace icon',
        '',
        '# or straight from the terminal',
        H('npx playwright show-trace \\'),
        H('  test-results/<failed-test>/trace.zip'),
        '',
        '# or drag trace.zip onto',
        'https://trace.playwright.dev'],
    see: [
      'Actions in a timeline on the left',
      'Click the Send money click',
      'Before: balance ₹25,000.00',
      'After the assertion: ₹22,000.00',
      'Network: one POST /api/payments'],
    notes: { time: '3 min', say: 'Walk through the trace of the failed test: the actions, the snapshots, then the network tab.', explain: 'The single POST proves the server was asked once, so the double deduction is in the page. The exact folder name under test-results is printed in the failure output; copy it from there.' } }));

  Deck.slide(m3Code({
    title: 'When traces are recorded',
    blocks: [
      { title: 'playwright.config.js · use', lang: 'js', lines: [
        H("trace: 'retain-on-failure',   // Wallet Lab"),
        "trace: 'on-first-retry',      // common in CI",
        "trace: 'on',                  // every test", '',
        "screenshot: 'only-on-failure',",
        "video: 'retain-on-failure',", '',
        '// one run, from the terminal',
        H('npx playwright test --trace on')] },
    ],
    points: [
      'retain-on-failure: keep only failures',
      'on-first-retry: record when retrying',
      'on: everything, larger and slower',
      'Screenshots and video work the same way',
      '--trace on overrides for one run',
    ],
    notes: { time: '1.5 min',
      say: 'Recording costs time and disk, so choose when. Wallet Lab keeps traces for failing tests only.',
      explain: 'on-first-retry is common in CI with retries 1 or 2: the first failure is retried with tracing on. Video is the least useful of the three for debugging, but it helps non-technical readers. Traces and media land in test-results/.',
      next: 'Opening a trace from anywhere.' },
  }));

  Deck.slide(m3Code({
    title: 'Open a trace anywhere',
    blocks: [
      { title: 'Terminal', lang: 'text', lines: [
        H('npx playwright show-trace \\'),
        '  test-results/…-chromium/trace.zip', '',
        '# or drag trace.zip onto',
        H('# trace.playwright.dev')] },
    ],
    points: [
      'A trace is one zip file',
      'show-trace opens it locally',
      'trace.playwright.dev opens it in a browser',
      'Loaded in your browser, not uploaded',
      'Download it from a CI run and open it',
    ],
    notes: { time: '1 min',
      say: 'A failed test in CI leaves a trace.zip. Download it and open it on your machine: you see exactly what happened on the CI server.',
      explain: 'The test output prints the exact show-trace command for each failure. trace.playwright.dev is a static web app that reads the file inside your browser.',
      next: 'Debugging step by step.' },
  }));

  Deck.slide(m3Code({
    title: 'Step through: --debug and page.pause()',
    blocks: [
      { title: 'Terminal, or a line in the test', lang: 'js', lines: [
        H('// npx playwright test 03-send-money --debug'), '',
        { t: '// or stop at one line', step: 1 },
        { t: "await page.getByLabel('Amount (₹)').fill('1500');", step: 1 },
        { t: 'await page.pause();   // opens the Inspector', cls: 'hl', step: 1 },
        { t: "await page.getByRole('button', …).click();", step: 1 }] },
    ],
    points: [
      '--debug: headed, paused at the start',
      'Step over one action at a time',
      'The Inspector highlights each locator',
      'page.pause() stops at a chosen line',
      'Remove pause() before committing',
    ],
    from: 2,
    notes: { time: '2 min',
      say: 'When reading the evidence is not enough, step through the test live. The Inspector pauses before every action and shows which element the locator matches.',
      explain: '--debug also sets the timeout to zero, so you can take your time. The Inspector has a locator picker and can record new steps. In VS Code, the Playwright extension gives breakpoints instead of page.pause().',
      demo: 'Optional: run 03-send-money with --debug, step over the fill and click, show the highlighted elements.',
      next: 'Just watch it run.' },
  }));

  Deck.slide(m3Demo({
    title: 'step through with --debug', sub: 'Optional · Terminal B',
    cmds: [
        H('npx playwright test 03-send-money --debug'),
        '',
        '# in the Inspector:',
        '#   Step over: run one action',
        '#   Resume: run to the end',
        '# close the browser to stop'],
    see: [
      'A headed browser and the Inspector',
      'Paused before the first action',
      'Each step highlights its element',
      'No timeouts while paused'],
    notes: { time: '2 min', say: 'Step through lab 03 one action at a time.', explain: 'Show the highlighted element for the amount field and the Send money button. Resume to finish; the test should pass.' } }));

  Deck.slide(m3Code({
    title: 'Watch it run: --headed and slowMo',
    blocks: [
      { title: 'Terminal, or the config (temporarily)', lang: 'js', lines: [
        H('// npx playwright test 05-waiting --headed'), '',
        { t: '// playwright.config.js · use', step: 1 },
        { t: 'launchOptions: {', step: 1 },
        { t: '  slowMo: 500,   // 500 ms between actions', cls: 'hl', step: 1 },
        { t: '},', step: 1 }] },
    ],
    points: [
      '--headed shows the browser window',
      'Same engine, same result as headless',
      'slowMo pauses between every action',
      'Good for demos and quick looks',
      'Never leave slowMo in the config',
    ],
    from: 2,
    notes: { time: '1 min',
      say: 'Sometimes you just want to see it. --headed opens the window; slowMo slows every action so your eyes can follow.',
      explain: 'Headless and headed use the same browser engine, so a test that fails headless usually fails headed too. slowMo makes every run slower; keep it out of the committed config.',
      next: 'Catching errors inside the page.' },
  }));

  Deck.slide(m3Code({
    title: 'Catch errors inside the page',
    blocks: [
      { title: 'Fail the test if the app logs an error', lang: 'js', lines: [
        'const errors = [];',
        H("page.on('pageerror', e => errors.push(e.message));"),
        H("page.on('console', m => {"),
        "  if (m.type() === 'error') errors.push(m.text());",
        '});', '',
        '// … sign in, check the balance …',
        H('expect(errors).toEqual([]);')] },
    ],
    points: [
      'pageerror: an uncaught exception',
      'console: messages the app logs',
      'Collect errors while the test runs',
      'Assert none happened at the end',
      'Finds bugs the UI hides',
    ],
    notes: { time: '1.5 min',
      say: 'A page can look fine while throwing errors in the background. Listening to the page’s errors catches them.',
      explain: 'Register the listeners before the actions. Some third-party scripts log harmless errors; filter those out by text rather than dropping the check. Run against Wallet Lab: the dashboard logs no errors, so the list is empty.',
      next: 'Making reports readable.' },
  }));

  Deck.slide(m3Code({
    title: 'test.step: name the parts of a test',
    blocks: [
      { title: 'Readable steps in report and trace', lang: 'js', lines: [
        H("await test.step('sign in as Asha', async () => {"),
        '  // … fill email, password, click …',
        '});', '',
        H("await test.step('pay ₹1,500 to Ravi', async () => {"),
        '  // … choose payee, amount, send …',
        '});', '',
        "await test.step('balance is ₹23,500', async () => {",
        '  await expect(balance)',
        "    .toHaveAttribute('data-amount', '23500');",
        '});'] },
    ],
    points: [
      'Groups actions under a business name',
      'Shown in the report and the trace',
      'A failure says which step broke',
      'Readers see intent, not clicks',
      'Page object methods can use steps too',
    ],
    notes: { time: '1.5 min',
      say: 'Long tests become hard to read in the report. Steps give each part a name in the language of the business.',
      explain: 'A failure in the report then reads “pay ₹1,500 to Ravi Kumar › locator.click” instead of a bare click. Steps nest. Run against Wallet Lab: green.',
      next: 'The whole toolbox.' },
  }));

  Deck.slide(T.groups({
    title: 'Playwright debugging toolbox',
    groups: [
      { h: 'While writing', icon: 'eye', items: ['UI mode', '--headed, slowMo', '--debug, page.pause()'] },
      { h: 'After a failure', icon: 'layers', items: ['The error and call log', 'Trace Viewer', 'Screenshot, video'] },
      { h: 'For a whole run', icon: 'file', items: ['HTML report', 'Tags and filters', 'Artifacts from CI'] },
    ],
    caption: 'Start with the error.<br>Then the trace.<br>Step through live only if needed.',
    notes: { time: '1.5 min',
      say: 'Three moments, three sets of tools. One column per click.',
      explain: 'The order matters for speed: the error message answers most questions in seconds, the trace answers almost all the rest, and live stepping is for the few that remain.',
      next: 'A method for any failure.' },
  }));

  Deck.slide(T.diagram({
    title: 'Investigate with evidence',
    svg: Dg.svg(1400, 430,
      chain([
        { label: 'Read', sub: 'expected vs received', icon: 'eye' },
        { label: 'Inspect', sub: 'trace, screenshot, log', icon: 'search', kind: 'data' },
        { label: 'Reproduce', sub: 'one test, headed', icon: 'play' },
        { label: 'Classify', sub: 'which kind?', icon: 'decision', kind: 'ctl' },
      ], { w: 290, gap: 80, y: 20, h: 130, from: 1 }) +
      Dg.elbow(1255, 150, 300, 300, { vfirst: true, mid: 220, head: false, step: 5 }) +
      A(300, 220, 300, 290, { step: 5 }) + A(700, 220, 700, 290, { step: 5 }) + A(1100, 220, 1100, 290, { step: 5 }) +
      N({ x: 150, y: 290, w: 300, h: 110, label: 'Product defect', sub: 'report it, keep test', kind: 'fail', step: 5 }) +
      N({ x: 550, y: 290, w: 300, h: 110, label: 'Test defect', sub: 'fix the test', kind: 'ctl', step: 6 }) +
      N({ x: 950, y: 290, w: 300, h: 110, label: 'Environment', sub: 'fix the setup', step: 7 }),
      { title: 'Read the failure, inspect evidence, reproduce, classify as product, test or environment defect' }),
    notes: { time: '2 min',
      say: 'Four steps, then a decision. Never start by changing the expectation.',
      explain: 'Product defect: the app is wrong, as in the balance demo; keep the test red and report it. Test defect: wrong locator, missing wait, wrong expected value; fix the test. Environment: browser not installed, server not running, port busy; fix the setup. Retrying does not change the class of a deterministic failure.',
      ask: 'The test fails with “connect ECONNREFUSED 127.0.0.1:3000”. Which class?', expect: 'Environment: the app is not running.',
      next: 'Examples of each class.' },
  }));

  Deck.slide(T.cards({
    title: 'Three failures, three classes',
    cols: 3,
    cards: [
      { h: 'Product defect', d: 'Expected “23500”<br>Received “22000”<br>Stable wrong value', step: 1 },
      { h: 'Test defect', d: 'strict mode violation:<br>getByText(\'Send money\')<br>matched 2 elements', step: 2 },
      { h: 'Environment', d: 'Executable doesn’t exist<br>or ECONNREFUSED :3000<br>before any step ran', step: 3 },
    ],
    notes: { time: '2 min',
      say: 'One example of each, all from today. Read the error, and the class is usually clear.',
      explain: 'The defect demo is a product defect: the value is stable and the rule is clear. The strict mode error from chapter 4 is a test defect: the locator is ambiguous. A missing browser or a server that is not running fails before the app is touched: environment.',
      ask: 'A test passes on retry. Which class?', expect: 'Unknown yet: it is flaky. Read the trace of the failed attempt; it is usually a timing assumption in the test or a race in the app.',
      next: 'Module 6: compare, best practices, CI.' },
  }));

  /* ============================================================ 6 · COMPARE, BEST PRACTICES, CI */
  Deck.chapter({ title: 'Compare, best practices, CI', num: 6 });

  Deck.slide(T.opener({ question: 'Same app, same labs. What really differs between the two tools?',
    notes: { time: '1 min', say: 'We have now used both tools on the same app. This module compares them one topic at a time, then turns to habits and CI that apply to both.', next: 'Where the test runs.' } }));

  Deck.slide(T.versus({
    title: 'Compare · Where the test runs',
    left: { title: 'Cypress', sub: 'inside the browser', icon: 'globe', kind: 'ai', items: ['<b>Test code</b> → bundled into the browser', '<b>Commands</b> → queued, run by the runner', '<b>Values</b> → arrive inside .then()'] },
    right: { title: 'Playwright', sub: 'outside the browser', icon: 'code', kind: 'data', items: ['<b>Test code</b> → a Node.js process', '<b>Commands</b> → messages over a protocol', '<b>Values</b> → come back to Node: await them'] },
    statement: 'Most other differences follow from this one.', statementIcon: 'search',
    notes: { time: '2 min', say: 'Start with the root difference. Playwright’s test is outside the browser and sends commands. Cypress’s test is inside the browser and runs commands from a queue.', explain: 'Every row that follows, code style, tabs, debugging, can be traced back to this design choice.', next: 'Writing code.' } }));

  Deck.slide(T.versus({
    title: 'Compare · Writing code',
    left: { title: 'Cypress', sub: 'chained commands', icon: 'globe', kind: 'ai', items: ['<b>No await</b>: commands are queued', '<b>Values</b> live inside .then() or aliases', '<b>TypeScript</b> supported with a tsconfig'] },
    right: { title: 'Playwright', sub: 'ordinary async JavaScript', icon: 'code', kind: 'data', items: ['<b>await</b> on every step', '<b>Variables</b>, if and loops work as usual', '<b>TypeScript</b> works out of the box'] },
    statement: 'Playwright reads like a script.<br>Cypress reads like a chain of checks.', statementIcon: 'code',
    notes: { time: '2 min', say: 'Playwright code is plain async JavaScript. Cypress code is a chain of commands that run later.', explain: 'Teams used to async/await often find Playwright natural; teams that write mostly straight-line checks often like Cypress chains. Mixing await into Cypress is the most common beginner bug.', misconception: '“One style is more professional.” Both are fine; consistency in a team matters more.', next: 'Finding elements.' } }));

  Deck.slide(T.versus({
    title: 'Compare · Finding elements',
    left: { title: 'Cypress', sub: 'CSS and text', icon: 'globe', kind: 'ai', items: ['<b>cy.get</b> → a CSS selector, e.g. [data-cy=…]', '<b>cy.contains</b> → by visible text', '<b>.within</b> → search inside one section', '<b>Several matches</b> → click fails unless { multiple: true }'] },
    right: { title: 'Playwright', sub: 'user-facing locators', icon: 'code', kind: 'data', items: ['<b>getByRole</b> → role and accessible name', '<b>getByLabel</b> → the label text', '<b>getByTestId</b> → data-testid', '<b>Strict</b> → an action fails if two elements match'] },
    statement: 'Both look the element up again on every use.', statementIcon: 'search',
    notes: { time: '2 min', say: 'Playwright pushes you towards what users see: roles and labels. Cypress’s core commands use CSS selectors and text; the Testing Library plugin adds role queries.', explain: 'Both re-query the DOM each time, so re-rendered rows are found again. Playwright’s strictness surfaces ambiguous locators early, as we saw with “Send money”.', next: 'Waiting.' } }));

  Deck.slide(T.versus({
    title: 'Compare · Waiting',
    left: { title: 'Cypress', sub: 'built-in, two kinds', icon: 'globe', kind: 'ai', items: ['<b>Actions</b> → actionability checks first', '<b>.should()</b> → retries query and check, 4 s', '<b>.then()</b> → runs once, no retry'] },
    right: { title: 'Playwright', sub: 'built-in, two kinds', icon: 'code', kind: 'data', items: ['<b>Actions</b> → actionability checks first', '<b>expect(locator)</b> → retries for 5 s', '<b>expect(value)</b> → checks once, no retry'] },
    statement: 'Same idea in both: wait for a condition, never a fixed time.', statementIcon: 'clock',
    notes: { time: '2 min', say: 'Both tools wait before actions and retry assertions. Both also have a way to read a value once, which does not retry.', explain: 'The trap is the same in both: reading a value once (textContent, .then) and asserting on it. Prefer the retrying form for anything that changes over time.', next: 'API checks.' } }));

  Deck.slide(T.versus({
    title: 'Compare · API checks',
    left: { title: 'Cypress', sub: 'cy.request', icon: 'globe', kind: 'ai', items: ['<b>cy.request</b> → HTTP from the Node side', '<b>Cookies</b> → shared with the browser', '<b>4xx / 5xx</b> → fail unless failOnStatusCode: false'] },
    right: { title: 'Playwright', sub: 'request fixture', icon: 'code', kind: 'data', items: ['<b>request</b> → HTTP from Node, no browser', '<b>page.request</b> → shares the page’s cookies', '<b>expect(res).toBeOK()</b> → 2xx check'] },
    statement: 'Use the API to check rules quickly and to set up data.', statementIcon: 'plug',
    notes: { time: '1.5 min', say: 'Both tools can call the API directly, without a page. That makes rule checks fast and test setup cheap.', explain: 'In lab 06 both checked the same three responses: payees, the limit (400) and a wrong password (401).', next: 'Network control.' } }));

  Deck.slide(T.versus({
    title: 'Compare · Network control',
    left: { title: 'Cypress', sub: 'cy.intercept', icon: 'globe', kind: 'ai', items: ['<b>cy.intercept</b> → stub or spy on a request', '<b>fixture</b> → a fake response body from a file', '<b>cy.wait(\'@alias\')</b> → wait for it'] },
    right: { title: 'Playwright', sub: 'page.route', icon: 'code', kind: 'data', items: ['<b>page.route</b> → stub or change a request', '<b>route.fulfill</b> → send a fake response', '<b>waitForResponse</b> → wait for a real one'] },
    statement: 'Both can watch, wait for, or replace any request.', statementIcon: 'plug',
    notes: { time: '1.5 min', say: 'Same power, different syntax. Playwright routes requests from outside; Cypress intercepts them in its proxy.', explain: 'Register the route or intercept before the action that triggers the request, in both tools.', next: 'Debugging.' } }));

  Deck.slide(T.versus({
    title: 'Compare · Debugging',
    left: { title: 'Cypress', sub: 'evidence during the run', icon: 'globe', kind: 'ai', items: ['<b>Runner</b> → live, beside the app', '<b>Command log</b> → hover to time-travel', '<b>Screenshots</b> → on failure in run mode', '<b>.pause() / .debug()</b> → stop and look'] },
    right: { title: 'Playwright', sub: 'evidence after the run', icon: 'code', kind: 'data', items: ['<b>UI mode</b> → watch, pick, re-run', '<b>Trace viewer</b> → every step, DOM, network', '<b>HTML report</b> → the whole run', '<b>--debug</b> → step in the Inspector'] },
    statement: 'Both show what the page looked like at each step.', statementIcon: 'eye',
    notes: { time: '2 min', say: 'Playwright records evidence you open after the run; Cypress shows it live as the test runs.', explain: 'For CI failures, Playwright’s trace is very complete. Cypress offers screenshots, videos and, with Cypress Cloud, test replay.', next: 'Browsers.' } }));

  Deck.slide(T.versus({
    title: 'Compare · Browsers',
    left: { title: 'Cypress', sub: 'installed browsers', icon: 'globe', kind: 'ai', items: ['<b>Chrome family</b> → Chrome, Chromium, Edge', '<b>Firefox</b> → the installed one', '<b>WebKit</b> → experimental', '<b>Electron</b> → built in, deprecated'] },
    right: { title: 'Playwright', sub: 'three engines', icon: 'code', kind: 'data', items: ['<b>Chromium</b> → its own build, or Chrome and Edge', '<b>Firefox</b> → its own patched build', '<b>WebKit</b> → full support, any OS', '<b>Mobile emulation</b> → viewport, touch'] },
    statement: 'Need Safari’s engine in CI? Playwright covers it fully.', statementIcon: 'globe',
    notes: { time: '1.5 min', say: 'Playwright downloads and controls all three engines. Cypress uses browsers installed on the machine and supports WebKit only experimentally.', explain: 'Neither tool runs real mobile Safari; emulation sets size and touch on a desktop engine.', next: 'Tabs, windows and origins.' } }));

  Deck.slide(T.versus({
    title: 'Compare · Tabs, windows, origins',
    left: { title: 'Cypress', sub: 'one tab at a time', icon: 'globe', kind: 'ai', items: ['<b>One tab</b> per test', '<b>New tabs</b> → stub window.open, then visit', '<b>Origins</b> → commands inside cy.origin()'] },
    right: { title: 'Playwright', sub: 'anything, from outside', icon: 'code', kind: 'data', items: ['<b>Pages</b> → several tabs in one test', '<b>Contexts</b> → two users at once', '<b>Origins</b> → just navigate'] },
    statement: 'Multi-tab and multi-user flows favour Playwright.', statementIcon: 'layers',
    notes: { time: '1.5 min', say: 'Because Playwright drives the browser from outside, it sees every tab and context. Cypress lives in one tab and tests intent plus destination.', explain: 'A chat between two users, or an admin approving a customer’s payment, are natural in Playwright with two contexts.', next: 'Speed and parallel runs.' } }));

  Deck.slide(T.versus({
    title: 'Compare · Running fast and in parallel',
    left: { title: 'Cypress', sub: 'one spec at a time per machine', icon: 'globe', kind: 'ai', items: ['<b>Locally</b> → specs run one after another', '<b>--parallel</b> → across machines, needs Cypress Cloud', '<b>Or</b> → split spec files per CI job yourself'] },
    right: { title: 'Playwright', sub: 'free, built in', icon: 'code', kind: 'data', items: ['<b>Workers</b> → parallel on one machine', '<b>--shard=1/4</b> → split across machines', '<b>merge-reports</b> → one report from all shards'] },
    statement: 'Measure on your own suite before deciding.', statementIcon: 'flow',
    notes: { time: '2 min', say: 'Playwright runs tests in parallel workers by default and can shard across CI machines for free. Cypress runs one spec at a time per machine; its built-in load balancing across machines uses Cypress Cloud.', explain: 'Speed claims vary by app. Time both tools on five of your real scenarios in your CI.', next: 'Licences and services.' } }));

  Deck.slide(T.versus({
    title: 'Compare · Licence and services',
    left: { title: 'Cypress', sub: 'open source app, paid cloud', icon: 'globe', kind: 'ai', items: ['<b>App</b> → open source, MIT', '<b>Cypress Cloud</b> → paid service', '<b>Cloud adds</b> → recording, parallel, analytics'] },
    right: { title: 'Playwright', sub: 'open source', icon: 'code', kind: 'data', items: ['<b>Licence</b> → Apache 2.0', '<b>Runner, reports, traces</b> → free', '<b>Sharding</b> → free'] },
    statement: 'Know what you need before paying for anything.', statementIcon: 'check',
    notes: { time: '1 min', say: 'Both tools are free and open source to run. Cypress also sells Cypress Cloud for recording, parallel runs and analytics.', explain: 'Many teams use Cypress without Cloud; many add it for dashboards. Check current pricing pages before quoting numbers.', next: 'The same intent in both tools.' } }));

  Deck.slide(T.code({
    title: 'Same intent · Cypress: a failing payment service',
    blocks: [
      { title: 'Mock a 503, prove nothing was charged', lang: 'js', lines: [
        H("cy.intercept('POST', '/api/payments',"),
        H("  { statusCode: 503 }).as('pay');"),
        '',
        "cy.get('[data-cy=payee]').select('ravi');",
        "cy.get('[data-cy=amount]').type('1500');",
        "cy.contains('button', 'Send money').click();",
        H("cy.wait('@pay');"),
        '',
        H("cy.get('[data-cy=payment-status]')"),
        H("  .should('contain', 'Nothing was charged');"),
        "cy.get('[data-cy=balance]')",
        "  .should('have.attr', 'data-amount', '25000');"] },
    ],
    side: DOES([
      'Every POST to /api/payments gets a 503 reply.',
      'Fill the form and send, as a user does.',
      'Wait until that request has happened.',
      'The error message appears.',
      'The balance is unchanged: nothing charged.']),
    sideW: 460,
    notes: { time: '1.5 min', say: 'The same scenario in both tools, one slide each. First Cypress: intercept the payments call with a 503, pay, wait for the request, then prove the message and the unchanged balance.', ask: 'Which version would your team find easier to review?', expect: 'It depends on the team. That is the point.', next: 'The same in Playwright.' },
  }));

  Deck.slide(T.code({
    title: 'Same intent · Playwright: a failing payment service',
    blocks: [
      { title: 'Mock a 503, prove nothing was charged', lang: 'js', lines: [
        H("await page.route('**/api/payments',"),
        H('  route => route.fulfill({ status: 503 }));'),
        '',
        "await page.getByLabel('Payee').selectOption('ravi');",
        "await page.getByLabel('Amount').fill('1500');",
        "await page.getByRole('button', { name: 'Send money' })",
        '  .click();',
        '',
        H("await expect(page.getByTestId('payment-status'))"),
        H('  .toContainText(\'Nothing was charged\');'),
        "await expect(page.getByTestId('balance'))",
        "  .toHaveAttribute('data-amount', '25000');"] },
    ],
    side: DOES([
      'Every POST to /api/payments gets a 503 reply.',
      'Fill the form and send, as a user does.',
      'The error message appears.',
      'The balance is unchanged: nothing charged.']),
    sideW: 460,
    notes: { time: '1.5 min', say: 'Now Playwright. Same contract, same expected values: route the payments call to a 503, pay, then prove the message and the unchanged balance.', explain: 'The route is registered before the click, so the very first request is caught. The expected balance, 25000, comes from the starting state, not from reading the page.', next: 'Habits that make any suite stable.' },
  }));

  Deck.slide(T.code({
    title: 'Demo checkpoint · The same mock in both tools',
    subtitle: 'Lab 07; start the app first with npm start',
    blocks: [
      { title: 'Terminal', lang: 'text', lines: [
        '# terminal 1: the app',
        H('npm start'),
        '',
        '# terminal 2: Playwright lab 07',
        H('npx playwright test 07-mocking'),
        H('npx playwright test 07-mocking --ui'),
        '',
        '# terminal 2: Cypress lab 07',
        H('npx cypress run --spec cypress/e2e/07-intercept.cy.js'),
        H('npm run cy:open'),
        '#   → E2E Testing → Chrome → 07-intercept.cy.js'] },
    ],
    side: DOES([
      'Wallet Lab must be running for Cypress.',
      'Run the mock lab headless in Playwright.',
      'Then in UI mode to watch each step.',
      'Run the Cypress version headless.',
      'Then open the runner to watch the command log.']),
    sideW: 460,
    notes: { time: '4 min', demo: 'Run the Playwright UI mode and the Cypress runner side by side. Show the 503 test in both: the stubbed request, the error message, the unchanged balance.', say: 'Run both versions of lab 07 and compare them live.', explain: 'Both files contain the same three scenarios: a mocked success, a failing service, and an empty history.', next: 'Habits that make any suite stable.' },
  }));

  Deck.slide(T.cards({
    title: 'Six habits of stable suites',
    cols: 3,
    cards: [
      { h: 'Assert outcomes', d: 'the message, the balance<br>not the click', step: 1 },
      { h: 'Own your data', d: 'each test sets up<br>what it needs', step: 2 },
      { h: 'Sign in once', d: 'reuse the session<br>skip the UI sign-in', step: 3 },
      { h: 'Readable tests', d: 'page objects<br>custom commands', step: 4 },
      { h: 'Mock on purpose', d: 'errors, empty states<br>random values', step: 5 },
      { h: 'Failures stay visible', d: 'no hidden retries<br>read the evidence', step: 6 },
    ],
    notes: { time: '1.5 min', say: 'Six habits that apply to both tools. Each gets its own slide next.', explain: 'We already covered finding like a user and waiting for conditions in module 1; these build on them.', next: 'Habit 1: assert outcomes.' },
  }));

  Deck.slide(T.code({
    title: 'Habit 1 · Assert outcomes, not actions',
    blocks: [
      { title: 'After clicking Send money', lang: 'js', lines: [
        { t: '// ✗ proves only that a click happened', cls: 'bad' },
        { t: "await page.getByRole('button', { name: 'Send money' })", cls: 'bad' },
        { t: '  .click();', cls: 'bad' },
        '',
        '// ✓ proves what the user gets',
        H("await expect(page.getByTestId('payment-status'))"),
        H("  .toContainText('sent to Ravi Kumar');"),
        H("await expect(page.getByTestId('balance'))"),
        H("  .toHaveAttribute('data-amount', '23500');")] },
    ],
    side: DOES([
      'A click with no check proves nothing.',
      'Check the message the user reads.',
      'Check the new balance.',
      'Expected values come from the rule: 25000 − 1500.']),
    sideW: 460,
    notes: { time: '1.5 min', say: 'A test that clicks and stops proves only that the button exists. Prove the result the user cares about.', explain: 'Write the expected value from the rule by hand. Reading the balance from the page and subtracting in the test repeats the app’s maths, so the same bug passes in both places.', misconception: '“No error means it worked.” Many bugs produce no error at all, like the double deduction.', next: 'Habit 2: own your data.' },
  }));

  Deck.slide(T.code({
    title: 'Habit 2 · Own your data: set it up through the API',
    subtitle: 'A pattern for apps that store data; Wallet Lab stores nothing',
    blocks: [
      { title: 'Create what the test needs, then test the UI', lang: 'js', lines: [
        '// Cypress',
        H("cy.request('POST', '/api/payments',"),
        H("  { payeeId: 'ravi', amount: 1500 })"),
        "  .its('status').should('eq', 201);",
        '',
        '// Playwright',
        H("const res = await request.post('/api/payments', {"),
        H("  data: { payeeId: 'ravi', amount: 1500 } });"),
        'expect(res.status()).toBe(201);'] },
    ],
    side: DOES([
      'Create test data through the API: fast, no clicks.',
      'Check the setup worked before the UI part.',
      'Each test makes its own data, so order stops mattering.',
      'Then open the page and test what the user sees.']),
    sideW: 460,
    notes: { time: '2 min', say: 'Tests that depend on each other break when run alone or in parallel. Give each test its own data, created quickly through the API.', explain: 'In a real app you might create a user, a payee or an order this way, then test only the UI part that matters. Clean up afterwards, or use unique names so leftovers do not clash.', next: 'Habit 3: sign in once.' },
  }));

  Deck.slide(T.code({
    title: 'Habit 3 · Sign in once · Cypress: cy.session',
    blocks: [
      { title: 'A sign-in command, cached', lang: 'js', lines: [
        H("Cypress.Commands.add('signIn', () => {"),
        H("  cy.session('asha', () => {"),
        "    cy.visit('/login');",
        "    cy.get('[data-cy=login-email]')",
        "      .type('asha@walletlab.test');",
        '    // …password, click Sign in',
        "    cy.location('pathname').should('eq', '/');",
        '  });',
        '});',
        '',
        H("beforeEach(() => { cy.signIn(); cy.visit('/'); });")] },
    ],
    side: DOES([
      'cy.session runs the sign-in once and caches it.',
      'Later tests restore cookies and storage, sessionStorage included.',
      'A custom command keeps every spec short.',
      'Visit the page after restoring: cy.session clears it.']),
    sideW: 460,
    notes: { time: '2 min', say: 'Cypress has cy.session: the first test signs in through the UI, later tests restore the saved session in milliseconds.', explain: 'cy.session caches cookies, localStorage and sessionStorage, so it fits Wallet Lab. The id, here “asha”, names the cache; use one per user. The labs keep supportFile off for simplicity; commands live in cypress/support/commands.js when it is on.', next: 'The same in Playwright.' },
  }));

  Deck.slide(T.code({
    title: 'Habit 3 · Sign in once · Playwright: storageState',
    blocks: [
      { title: 'auth.setup.js and playwright.config.js', lang: 'js', lines: [
        "setup('sign in', async ({ page }) => {",
        "  await page.goto('/login');",
        '  // …fill email and password, click Sign in',
        H('  await page.context()'),
        H("    .storageState({ path: '.auth/asha.json' });"),
        '});',
        '',
        'projects: [',
        "  { name: 'setup', testMatch: /auth\\.setup\\.js/ },",
        "  { name: 'chromium', dependencies: ['setup'],",
        H("    use: { storageState: '.auth/asha.json' } },"),
        ']'] },
    ],
    side: DOES([
      'A setup project signs in once.',
      'It saves cookies and localStorage to a file.',
      'Test projects start already signed in.']) +
      T.callout('warn', 'Wallet Lab', 'Its sign-in lives in sessionStorage.<br>storageState does not save that, so the labs sign in each time.', 4),
    sideW: 460,
    notes: { time: '2 min', say: 'Signing in through the UI in every test is slow. Playwright can sign in once in a setup project, save the browser state to a file, and start every test from it.', explain: 'storageState saves cookies and localStorage (and optionally IndexedDB), not sessionStorage. For sessionStorage apps like Wallet Lab, set it with page.addInitScript or keep the UI sign-in. Keep the .auth folder out of git.', next: 'Habit 4: readable tests.' },
  }));

  Deck.slide(T.code({
    title: 'Habit 4 · Readable tests · Cypress: a custom command',
    blocks: [
      { title: 'cypress/support/commands.js and a spec', lang: 'js', lines: [
        H("Cypress.Commands.add('pay', (payee, amount) => {"),
        H("  cy.get('[data-cy=payee]').select(payee);"),
        H("  cy.get('[data-cy=amount]').type(String(amount));"),
        H("  cy.contains('button', 'Send money').click();"),
        '});',
        '',
        '// in a spec',
        "cy.pay('ravi', 1500);",
        "cy.get('[data-cy=payment-status]')",
        "  .should('contain', 'sent to Ravi Kumar');"] },
    ],
    side: DOES([
      'Custom commands are the usual Cypress way.',
      'Define them once in the support file.',
      'Specs call cy.pay like a built-in command.',
      'Assertions stay in the spec.']) +
      T.callout('rule', 'In the labs', 'supportFile is off to keep them simple.<br>Turn it on to add commands.', 5),
    sideW: 460,
    notes: { time: '1.5 min', say: 'Cypress teams usually share steps as custom commands rather than classes. Same goal: one place to change, readable specs.', explain: 'Page objects also work in Cypress; commands are more common because they chain naturally. Keep commands small and named after user actions.', next: 'The Playwright way.' },
  }));

  Deck.slide(T.code({
    title: 'Habit 4 · Readable tests · Playwright: a page object',
    blocks: [
      { title: 'One class per page or section', lang: 'js', lines: [
        'class SendMoneyPage {',
        '  constructor(page) {',
        "    this.payee = page.getByLabel('Payee');",
        "    this.amount = page.getByLabel('Amount');",
        "    this.send = page.getByRole('button',",
        "      { name: 'Send money' });",
        '  }',
        H('  async pay(payee, amount) {'),
        H('    await this.payee.selectOption(payee);'),
        H('    await this.amount.fill(String(amount));'),
        H('    await this.send.click();'),
        '  }',
        '}',
        "// test: await new SendMoneyPage(page).pay('ravi', 1500);"] },
    ],
    side: DOES([
      'Locators live in one place.',
      'pay() names what the user does.',
      'Tests read like steps; a UI change is one fix.',
      'Keep assertions in the test, not in the class.']),
    sideW: 460,
    notes: { time: '1.5 min', say: 'As a suite grows, the same locators appear in many tests. A page object keeps them in one class and gives actions names.', explain: 'Playwright fixtures can create page objects for you, so tests receive sendMoney ready to use. Do not over-engineer: start when you see the same locator three times.', next: 'Habit 5: mock on purpose.' },
  }));

  Deck.slide(T.groups({
    title: 'Habit 5 · Mock on purpose',
    groups: [
      { h: 'Mock these', icon: 'check', items: ['Errors: 503, timeouts', 'Empty states: no transactions', 'Random values: references, dates'] },
      { h: 'Keep these real', icon: 'eye', items: ['The main happy path', 'Contracts you have not checked', 'At least one full end-to-end run'] },
      { h: 'How', icon: 'plug', items: ['page.route / cy.intercept', 'Fixture files for bodies', 'Register before the action'] },
    ],
    caption: 'Mock to reach states you cannot create on demand.<br>Too much mocking tests the mock, not the app.',
    notes: { time: '1.5 min', say: 'Mocks are for states that are hard to reach for real: a 503, an empty history, a random reference. The main journey should still run against the real server somewhere.', explain: 'A mock can drift from the real API. Keep an API test that checks the real contract, like lab 06, so the mock and the server agree.', next: 'Habit 6: keep failures visible.' },
  }));

  Deck.slide(T.diagram({
    title: 'Habit 6 · Keep failures visible',
    svg: Dg.svg(1400, 440,
      chain([
        { label: 'Test fails', icon: 'diff', kind: 'ctl' },
        { label: 'Read the evidence', sub: 'trace, log, screenshot', icon: 'eye', kind: 'data' },
        { label: 'Find the cause', sub: 'test, data or app?', icon: 'search' },
        { label: 'Fix it', sub: 'or report the defect', icon: 'check', kind: 'ok' },
      ], { w: 290, gap: 80, y: 20, h: 130, from: 1 }) +
      TX(0, 240, 'Locally: retries 0, so every failure is seen.', { size: 26, step: 5 }) +
      TX(0, 285, 'In CI: if you use retries, track tests that pass only on retry.', { size: 26, step: 6 }) +
      TX(0, 330, 'Never skip a test just to make the build green.', { size: 26, weight: 600, step: 7 }) +
      TX(0, 390, 'A flaky test is a bug: in the test, the data or the app.', { size: 24, fill: '#4B5563', step: 8 }),
      { title: 'Failure handling: read the evidence, find the cause, fix it; no hidden retries or skips' }),
    notes: { time: '2 min', say: 'A failure is information. Read the evidence, decide whether the test, the data or the app is wrong, and fix that.', explain: 'Both reporters mark tests that passed on retry as flaky. Treat that list as a backlog. The balance defect today was a real app bug that a retry would never fix.', misconception: '“Flaky tests are just how UI testing is.” Most flakiness has a cause: timing, shared data, or a real race in the app.', next: 'Names that tell you what broke.' },
  }));

  Deck.slide(T.code({
    title: 'Habit 7 · Names and tags that tell you what broke',
    blocks: [
      { title: 'Name the rule, tag small sets', lang: 'js', lines: [
        '// Cypress',
        H("it('a payment over ₹10,000 is rejected', () => {"),
        '  …',
        '});',
        '// tags and --grep: the @cypress/grep plugin',
        '',
        '// Playwright',
        H("test('a payment over ₹10,000 is rejected',"),
        H("  { tag: '@smoke' }, async ({ page }) => { … });"),
        '// npx playwright test --grep @smoke'] },
    ],
    side: DOES([
      'A failing title should say what broke.',
      'Name the rule, not the steps.',
      'Tag small sets: smoke, payments.',
      'Run a tag alone before a release.']),
    sideW: 460,
    notes: { time: '1 min', say: 'When a test fails in CI at night, its title is often all you see first. Make it a sentence about the rule.', explain: 'Playwright supports tags natively and filters with --grep. Cypress uses the @cypress/grep plugin for the same.', next: 'Running in CI.' },
  }));

  Deck.slide(T.diagram({
    title: 'Headless runs in CI',
    svg: Dg.svg(1400, 400,
      chain([
        { label: 'Push or PR', icon: 'diff' },
        { label: 'npm ci', sub: '+ browsers', icon: 'file' },
        { label: 'Start app', sub: 'or webServer', icon: 'server' },
        { label: 'Run headless', sub: 'test:pw · test:cy', icon: 'play', kind: 'data' },
        { label: 'Artifacts', sub: 'report · trace', icon: 'layers', kind: 'ok' },
      ], { w: 230, gap: 62, y: 40, h: 130, from: 1 }) +
      TX(0, 260, 'Same commands as on your laptop.', { size: 26, weight: 600, step: 6 }) +
      TX(0, 298, 'Failures arrive with their evidence.', { size: 26, weight: 600, step: 6 }) +
      TX(0, 345, 'Building a full pipeline is a follow-up session.', { size: 24, fill: '#4B5563', step: 6 }),
      { title: 'CI flow: push, install, start the app, run headless tests, keep reports and traces as artifacts' }),
    notes: { time: '4 min',
      say: 'CI runs the same npm scripts, headless, on every change. One box per click.',
      explain: 'Playwright’s webServer starts the app itself; for Cypress, start it in the background (for example with start-server-and-test) or use the official GitHub Action, which can start it. npx playwright install --with-deps installs browsers and OS libraries on Linux runners. Upload playwright-report, test-results and cypress/screenshots as artifacts. Parallel runs and sharding come later.',
      misconception: '“CI needs different tests.” It needs the same tests, made independent.',
      next: 'Choosing a tool.' },
  }));
  Deck.slide(T.code({
    title: 'CI · Cypress on GitHub Actions',
    blocks: [
      { title: '.github/workflows/cypress.yml', lang: 'text', lines: [
        'on: [push, pull_request]',
        'jobs:',
        '  cypress:',
        '    runs-on: ubuntu-latest',
        '    steps:',
        '      - uses: actions/checkout@v6',
        H('      - uses: cypress-io/github-action@v7'),
        '        with:',
        H('          start: npm start'),
        H("          wait-on: 'http://127.0.0.1:3000'"),
        H('          browser: chrome'),
        '      - uses: actions/upload-artifact@v5',
        '        if: failure()',
        '        with: { name: shots, path: cypress/screenshots }'] },
    ],
    side: DOES([
      'The official action installs and caches Cypress.',
      'start runs Wallet Lab in the background.',
      'wait-on waits until the app answers.',
      'Screenshots are kept when a test fails.']),
    sideW: 460,
    notes: { time: '2 min', say: 'Cypress has an official GitHub Action that installs dependencies, caches the binary, starts your app and runs the specs.', explain: 'Choose Chrome rather than the deprecated built-in Electron browser. Parallel runs across several machines use record and parallel with Cypress Cloud. Check docs.cypress.io for current action versions.', next: 'Playwright in the same CI.' },
  }));

  Deck.slide(T.code({
    title: 'CI · Playwright on GitHub Actions',
    blocks: [
      { title: '.github/workflows/playwright.yml', lang: 'text', lines: [
        'on: [push, pull_request]',
        'jobs:',
        '  test:',
        '    runs-on: ubuntu-latest',
        '    steps:',
        '      - uses: actions/checkout@v6',
        '      - uses: actions/setup-node@v6',
        '        with: { node-version: lts/* }',
        H('      - run: npm ci'),
        H('      - run: npx playwright install --with-deps'),
        H('      - run: npx playwright test'),
        '      - uses: actions/upload-artifact@v5',
        '        if: ${{ !cancelled() }}',
        '        with: { name: report, path: playwright-report/ }'] },
    ],
    side: DOES([
      'Runs on every push and pull request.',
      'Installs dependencies, then browsers with OS libraries.',
      'Runs the tests; webServer starts Wallet Lab.',
      'Keeps the HTML report, even when tests fail.']),
    sideW: 460,
    notes: { time: '2 min', say: 'This is close to the workflow Playwright generates for you. Install, install browsers, test, and keep the report.', explain: 'npx playwright install --with-deps adds the Linux libraries browsers need. The upload runs unless the job was cancelled, so failed runs keep their report. Action versions change; copy the current ones from playwright.dev/docs/ci-intro.', next: 'What to keep from every run.' },
  }));

  Deck.slide(T.groups({
    title: 'CI · What to keep from every run',
    groups: [
      { h: 'Playwright', icon: 'code', items: ['playwright-report/: the HTML report', 'test-results/: traces, screenshots', 'Keep them for about 30 days'] },
      { h: 'Cypress', icon: 'globe', items: ['cypress/screenshots: failures', 'cypress/videos: when video is on', 'The terminal summary'] },
      { h: 'Every team', icon: 'check', items: ['Link the report in the PR', 'Fail the build on red', 'Track flaky tests over time'] },
    ],
    caption: 'A red build without evidence wastes a morning.<br>A red build with a trace takes minutes.',
    notes: { time: '1.5 min', say: 'The value of CI is fast, explained failures. Keep the evidence where people will look.', explain: 'Artifacts cost storage; keep them for failed runs or for a limited time.', next: 'A pipeline that grows with you.' },
  }));

  Deck.slide(T.diagram({
    title: 'CI · A pipeline that grows with you',
    svg: Dg.svg(1400, 420,
      chain([
        { label: 'Smoke on every PR', sub: '@smoke, minutes', icon: 'diff' },
        { label: 'Full suite on main', sub: 'every merge', icon: 'play', kind: 'data' },
        { label: 'More browsers nightly', sub: 'Firefox, WebKit', icon: 'globe' },
        { label: 'Split when slow', sub: 'shards, parallel', icon: 'flow', kind: 'ok' },
      ], { w: 290, gap: 80, y: 30, h: 130, from: 1 }) +
      TX(0, 250, 'Start small: one job, one browser, reports kept.', { size: 26, step: 5 }) +
      TX(0, 295, 'Add browsers and parallel runs when the suite needs them.', { size: 26, step: 6 }) +
      TX(0, 340, 'Keep PR feedback under about ten minutes.', { size: 26, weight: 600, step: 7 }),
      { title: 'CI growth: smoke tests on PRs, full suite on main, more browsers nightly, sharding when slow' }),
    notes: { time: '1.5 min', say: 'You do not need the perfect pipeline on day one. Start with one job and grow it.', explain: 'Ten minutes is a common target for PR feedback, not a rule. Playwright shards with --shard; Cypress parallelises with Cloud or with spec lists per job.', next: 'Choosing a tool.' },
  }));

  Deck.slide(T.versus({
    title: 'Tool selection considerations',
    left: { title: 'Lean Cypress when', icon: 'globe', kind: 'ai', items: ['Team debugs visually, step by step', 'Front-end devs write the tests', 'Mostly single-tab app flows', 'You value the runner experience'] },
    right: { title: 'Lean Playwright when', icon: 'code', kind: 'data', items: ['You need WebKit or several engines', 'Flows span tabs, windows, origins', 'Team likes async code, traces', 'One runner for UI and API'] },
    statement: 'Recommendations, not facts.<br>Try both on your own app.', statementIcon: 'search',
    notes: { time: '3 min',
      say: 'These are leanings, not rules. Both tools handled every lab today.',
      explain: 'Also weigh: existing skills, CI cost and speed on your suite, reporting your team needs, and support for your browsers. A one-week spike with five real scenarios in both tools beats any comparison slide.',
      misconception: '“Pick the most popular.” Pick what fits the app and the team.',
      next: 'Questions to ask before choosing.' },
  }));
  Deck.slide(T.groups({
    title: 'Questions to ask before choosing',
    groups: [
      { h: 'Your app', icon: 'layout', items: ['Do you need Safari’s engine?', 'Tabs, popups, other origins?', 'Heavy network mocking?'] },
      { h: 'Your team', icon: 'tap', items: ['Who writes the tests?', 'Comfortable with async/await?', 'Debug live, or after the run?'] },
      { h: 'Your delivery', icon: 'flow', items: ['CI time and budget?', 'Parallel runs without paid services?', 'Existing tests to migrate?'] },
    ],
    caption: 'Write your answers down.<br>They usually point to one tool.',
    notes: { time: '1.5 min', say: 'Nine questions in three groups. The answers matter more than any feature list.', explain: 'If the answers are mixed, both tools will serve you; pick the one your team will enjoy maintaining.', next: 'Run a fair spike.' },
  }));

  Deck.slide(T.diagram({
    title: 'Choosing: run a fair spike',
    svg: Dg.svg(1400, 420,
      chain([
        { label: 'Pick 5 real scenarios', sub: 'incl. one hard one', icon: 'file' },
        { label: 'Build them in both', sub: 'same people, same week', icon: 'code', kind: 'data' },
        { label: 'Run in your CI', sub: '20 runs each', icon: 'play' },
        { label: 'Compare evidence', sub: 'not opinions', icon: 'check', kind: 'ok' },
      ], { w: 290, gap: 80, y: 30, h: 130, from: 1 }) +
      TX(0, 250, 'Measure: time to write, run time, flaky runs, time to debug.', { size: 26, step: 5 }) +
      TX(0, 295, 'Ask the people who will maintain the suite.', { size: 26, step: 6 }) +
      TX(0, 340, 'A week of evidence beats a month of debate.', { size: 26, weight: 600, step: 7 }),
      { title: 'Spike: five real scenarios, built in both tools, run in CI, compared on evidence' }),
    notes: { time: '1.5 min', say: 'The best way to choose is a short, fair experiment on your own app.', explain: 'Include one scenario you expect to be hard, such as a popup, a file upload or a third-party sign-in. Run each suite many times to see flakiness.', next: 'Module 7: recap.' },
  }));

  /* ============================================================ 7 · RECAP */
  Deck.chapter({ title: 'Recap and Q&A', num: 7 });

  Deck.slide(T.groups({
    title: 'Recap · What a web UI is',
    groups: [
      { h: 'A UI', icon: 'layout', items: ['Data: what it shows', 'Style: how it looks', 'Behaviour: what it does'] },
      { h: 'A web UI', icon: 'code', items: ['HTML, CSS, JavaScript', 'Browser APIs: DOM, events, fetch', 'Source is the start; the DOM is now'] },
      { h: 'Rendering', icon: 'globe', items: ['Static, SSR, CSR, hybrid', 'Hydration: visible before interactive', 'Frameworks: components and state'] },
    ],
    caption: 'Tests check the live page.<br>Know what exists first, and what appears later.',
    notes: { time: '1.5 min', say: 'Module 1 in one slide: what we are testing.', next: 'How the tools work.' },
  }));

  Deck.slide(T.versus({
    title: 'Recap · How the tools work',
    left: { title: 'Cypress', sub: 'runs beside the app', icon: 'globe', kind: 'ai', items: ['<b>Test</b> → in the browser', '<b>Commands</b> → a queue, run by the runner', '<b>Node side</b> → proxy, tasks, cy.request', '<b>Browsers</b> → Chrome family, Firefox'] },
    right: { title: 'Playwright', sub: 'drives from outside', icon: 'code', kind: 'data', items: ['<b>Test</b> → Node.js', '<b>Commands</b> → messages over a protocol', '<b>Isolation</b> → a context per test', '<b>Engines</b> → Chromium, Firefox, WebKit'] },
    statement: 'Different designs, same goal: prove what the user sees.', statementIcon: 'check',
    notes: { time: '1.5 min', say: 'The two architectures in one slide.', next: 'Writing a test.' },
  }));

  Deck.slide(T.diagram({
    title: 'Recap · Writing a test',
    svg: Dg.svg(1400, 420,
      chain([
        { label: 'Find', sub: 'like a user', icon: 'search', kind: 'data' },
        { label: 'Act', sub: 'real events', icon: 'tap', kind: 'ctl' },
        { label: 'Prove', sub: 'what the user sees', icon: 'check', kind: 'ok' },
      ], { w: 400, gap: 100, y: 30, h: 140, from: 1 }) +
      TX(0, 260, 'Locators: roles, labels, test IDs.', { size: 26, step: 4 }) +
      TX(0, 305, 'Waiting: actionability before actions, retrying assertions after.', { size: 26, step: 5 }) +
      TX(0, 350, 'Isolation: every test starts clean and can run alone.', { size: 26, step: 6 }),
      { title: 'Find, act, prove; with good locators, built-in waiting and isolation' }),
    notes: { time: '1.5 min', say: 'Modules 2 and 4: every test is find, act, prove.', next: 'API, network and debugging.' },
  }));

  Deck.slide(T.groups({
    title: 'Recap · API, network, debugging',
    groups: [
      { h: 'API', icon: 'plug', items: ['request / cy.request', 'Fast rule checks', 'Quick test setup'] },
      { h: 'Network', icon: 'decision', items: ['page.route / cy.intercept', 'Mock errors and empty states', 'Wait for a real response'] },
      { h: 'Debugging', icon: 'eye', items: ['Trace, UI mode, report', 'Command log, snapshots', 'Read the evidence, then fix'] },
    ],
    caption: 'The balance defect: expected 23500, received 22000.<br>The evidence pointed straight at the app.',
    notes: { time: '1.5 min', say: 'Modules 3 and 5 in one slide.', next: 'Key takeaways.' },
  }));

  Deck.slide(T.summary({
    title: 'Key takeaways',
    items: [
      { h: 'Find elements as users do' },
      { h: 'Assert outcomes, not actions' },
      { h: 'Wait for conditions, not time' },
      { h: 'Isolate tests and their data' },
      { h: 'Use the API to check and to mock' },
      { h: 'Investigate with evidence' },
    ],
    next: { label: 'Next steps', title: 'Run both suites yourself', text: 'npm run test:pw · npm run test:cy' },
    notes: { time: '3 min',
      say: 'Six habits, one per click. They apply to both tools and to whatever comes next.',
      explain: 'Suggested next steps: add a Firefox project to the Playwright config; write lab 08 yourself (sign out returns to /login); try storageState or cy.session to skip the UI sign-in; set up a CI job that uploads reports.',
      next: 'Commands to keep.' },
  }));
  Deck.slide(T.groups({
    title: 'Your next steps',
    groups: [
      { h: 'This week', icon: 'play', items: ['Run both suites yourself', 'Add a Firefox project', 'Write lab 08: sign out'] },
      { h: 'This month', icon: 'flow', items: ['Sign in once: cy.session', 'Page objects or commands', 'A CI job that keeps reports'] },
      { h: 'Later', icon: 'layers', items: ['Component testing', 'Visual comparisons', 'Sharding, parallel runs'] },
    ],
    caption: 'Start with one real journey from your own app.<br>Make it stable before adding the next.',
    notes: { time: '1.5 min', say: 'A path from today’s labs to your own suite.', explain: 'Lab 08: after sign-out, the dashboard should send the user back to /login. Write it in both tools.', next: 'Commands to keep.' },
  }));

  Deck.slide(T.cheatsheet({
    title: 'Lab commands',
    cols: 3,
    groups: [
      { h: 'Setup', rows: [['npm install', 'both tools'], ['npx playwright install chromium', 'browser'], ['npx cypress verify', 'Cypress binary'], ['npm start', 'Wallet Lab on :3000']] },
      { h: 'Playwright', rows: [['npm run pw:ui', 'UI mode'], ['npm run test:pw', 'all labs, headless'], ['npm run pw:defect', 'deliberately red'], ['npm run pw:report', 'report and trace']] },
      { h: 'Cypress', rows: [['npm run cy:open', 'runner'], ['npm run test:cy', 'all labs, headless'], ['npm run cy:defect', 'deliberately red'], ['cypress/screenshots', 'failure images']] },
    ],
    notes: { time: '2 min',
      say: 'Everything runs from the wallet-lab folder. The README lists the app’s rules and API.',
      explain: 'Demo account asha@walletlab.test / Wallet@2026. Docs: playwright.dev/docs/intro and docs.cypress.io. The defect commands are supposed to fail and are kept out of the normal suites.',
      next: 'Where to learn more.' },
  }));
  Deck.slide(T.groups({
    title: 'Where to learn more',
    groups: [
      { h: 'Playwright', icon: 'code', items: ['playwright.dev/docs/intro', 'Best practices page', 'Trace viewer guide'] },
      { h: 'Cypress', icon: 'globe', items: ['docs.cypress.io', 'Best practices page', 'Network requests guide'] },
      { h: 'Wallet Lab', icon: 'file', items: ['README: rules and API', 'Labs 01–07 in both tools', 'Defect labs: deliberately red'] },
    ],
    caption: 'Official docs first: both are excellent and current.',
    notes: { time: '1 min', say: 'Everything you need to keep practising.', next: 'Questions.' },
  }));

  Deck.slide(T.end({ kicker: 'Cypress &amp; Playwright', title: 'Questions?', lead: 'One app, two tools, the same habits.<br>Prove outcomes with evidence.',
    character: { name: 'hand-up', h: 300 },
    notes: { time: '15 min', say: 'Open the floor. Park deep framework-design questions for the follow-up.', action: 'Use spare time to re-run any demo that misbehaved.' } }));
})();
