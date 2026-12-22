// ---------- Small helpers ----------
const $ = (selector) => document.querySelector(selector);
const esc = (text) => String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rupees = (n) => '₹' + n.toLocaleString('en-IN');
const clock = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const day = (iso) => new Date(iso + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const initials = (name) => name.split(' ').map((w) => w[0]).join('').slice(0, 2);
const courseById = (id) => courses.find((c) => c.id === id);
const goalOf = (course) => goals.find((g) => g.id === course.goal);
const pressed = (yes) => `aria-pressed="${yes}"`;
const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');

let toastTimer;
function toast(text) {
  $('#toast').innerHTML = `<div class="toast">${esc(text)}</div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($('#toast').innerHTML = ''), 3500);
}

// The plant: one leaf for each module. Finished modules are solid, the rest are outlines.
function plant(leaves, done = leaves, height = 300, look = 'plant') {
  const gap = (height - 90) / leaves, size = Math.min(52, gap * 1.25);
  let art = `<path class="stalk" pathLength="1" d="M60 ${height}V46" stroke="currentColor" stroke-width="7"/>`;
  for (let i = 0; i < leaves; i++) {
    const y = height - 28 - i * gap, side = i % 2 ? -1 : 1, x = 60 + side * size, sweep = side === 1 ? 1 : 0;
    art += `<g class="leaf" style="--i:${i};transform-origin:60px ${y}px"><path d="M60 ${y}A${size} ${size} 0 0 ${sweep} ${x} ${y - size}A${size} ${size} 0 0 ${sweep} 60 ${y}Z" fill="currentColor" fill-opacity="${i < done ? 1 : 0}" stroke="currentColor" stroke-width="4"/></g>`;
  }
  const full = done >= leaves;
  art += `<circle class="bloom" style="--n:${leaves};transform-origin:60px 32px" cx="60" cy="32" r="${full ? (height < 250 ? 17 : 24) : 12}" fill="${full ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="5"/>`;
  return `<svg class="grow ${look}" viewBox="0 0 120 ${height}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${art}</svg>`;
}

const mark = `<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><path d="M15 30V13" stroke="currentColor" stroke-width="4"/><path d="M15 22A13 13 0 0 1 28 9 13 13 0 0 1 15 22Z" fill="currentColor"/><path d="M15 15A13 13 0 0 0 2 2 13 13 0 0 0 15 15Z" fill="#ffc81a"/></svg>`;

// ---------- Top bar ----------
const menus = {
  public: [['courses', 'Courses'], ['practice', 'Practice'], ['verify', 'Check a certificate']],
  student: [['dashboard', 'Dashboard'], ['lesson', 'Learn'], ['practice', 'Practice'], ['leaderboard', 'Leaderboard'], ['certificates', 'Certificates'], ['payments', 'Payments'], ['courses', 'Courses']],
  instructor: [['teach', 'My courses'], ['builder', 'Course builder'], ['grading', 'Grading']],
  admin: [['overview', 'Overview'], ['people', 'People'], ['batches', 'Batches'], ['payments', 'Payments'], ['courses', 'Courses']]
};
const homeOf = { public: 'home', student: 'dashboard', instructor: 'teach', admin: 'overview' };
const roleColor = { student: 'blue', instructor: 'green', admin: 'ink' };

function topBar(page) {
  const signedIn = state.role !== 'public';
  page = { problem: 'practice', quiz: 'lesson', final: 'lesson', assignment: 'lesson', course: 'courses', pay: 'courses' }[page] || page;
  const links = menus[state.role].map(([to, text]) => `<a href="#/${to}" ${page === to ? 'aria-current="page"' : ''}>${text}</a>`).join('');
  const right = signedIn
    ? `<span class="face" title="${esc(state.user)}">${esc(initials(state.user))}</span><a href="#/signin">Sign out</a>`
    : `<a href="#/signin">Sign in</a><a class="btn" style="color:#fff" href="#/signup">Create account</a>`;
  return `<header class="top ${signedIn ? 'role on-dark c-' + roleColor[state.role] : ''}"><div class="wrap">
    <a class="logo" href="#/${signedIn ? homeOf[state.role] : 'home'}">${mark}Growmindz</a>
    <nav aria-label="Main">${links}</nav><div class="who">${right}</div></div></header>`;
}

const courseCard = (c) => `<a class="course c-${goalOf(c).color}" href="#/course/${c.id}">
  <div class="cover" data-grow>${plant(c.modules.length, c.modules.length, 190)}</div>
  <h3>${c.title}</h3><p class="soft">${c.about}</p>
  <div class="row between"><span>${c.weeks} weeks, ${c.level.toLowerCase()}</span><span>${rupees(c.price)}</span></div></a>`;

// ---------- Pages ----------
const letters = (text, first) => `<span aria-hidden="true">${[...text].map((c, i) => (c === ' ' ? '&nbsp;' : `<b style="--i:${first + i}">${c}</b>`)).join('')}</span>`;
const counted = (n, sign = '') => `<span data-count="${n}" data-sign="${sign}">${sign}${n.toLocaleString('en-IN')}</span>`;
const pages = {};

pages.home = () => ({ title: 'Home', html: `
  <div class="wrap hero"><h1 aria-label="Pick a goal. Grow into it.">${letters('Pick a goal.', 0)}${letters('Grow into it.', 10)}</h1><p>Short lessons, real practice, and an instructor who marks your work.</p></div>
  <div class="goals">${goals.map((g) => {
    const open = g.id === state.goal, list = courses.filter((c) => c.goal === g.id);
    return `<section class="goal c-${g.color} ${open ? 'open' : ''}">
      <button type="button" data-do="goal" data-id="${g.id}" aria-expanded="${open}">${plant(6, open ? 6 : 3, 380)}<span class="name">${g.name}</span></button>
      <div class="path" ${open ? '' : 'inert'}><div class="in"><p>You could work as</p><h3>${g.jobs}</h3>
        <ol>${list.map((c) => `<li><a href="#/course/${c.id}">${c.title}</a><span>${c.weeks} weeks</span></li>`).join('')}</ol>
        <button type="button" class="btn ${g.color === 'blue' || g.color === 'green' ? 'yellow' : ''}" data-do="seeGoal" data-id="${g.id}">See ${list.length === 1 ? 'this course' : 'these courses'}</button></div></div>
    </section>`;
  }).join('')}</div>

  <section class="wrap section"><div class="grid" style="align-items:center">
    <div class="s5 stack"><h2 style="font-size:clamp(30px,3.6vw,50px)">Write your first answer now</h2>
      <p class="soft" style="font-size:19px;max-width:38ch">No account needed. Change the code so it returns the number multiplied by two, then run it.</p>
      <p><a href="#/practice">See all practice problems</a></p></div>
    <div class="s7">${editor(problems[0])}</div></div></section>

  <section class="story c-blue"><div class="wrap"><figure aria-hidden="true">${plant(5, 5, 420, 'full-plant')}</figure><div><h2>How every course works</h2>
    <ol>${[['blue', 'Learn', 'Short videos with your own notes beside them.'], ['sky', 'Practise', 'Coding problems that check your answer at once.'], ['pink', 'Submit', 'An instructor marks your assignment and writes back.'], ['orange', 'Prove it', 'One final test. Score 60% to pass. You get two tries.'], ['green', 'Show it', 'A certificate any employer can check online.']].map(([color, name, text]) => `<li data-color="${color}"><h3>${name}</h3><p>${text}</p></li>`).join('')}</ol></div></div></section>
  ${footer()}` });

const footer = () => `<footer class="on-dark"><div class="wrap row between"><span class="logo">${mark}Growmindz</span><div class="row" style="gap:24px"><a href="#/courses">Courses</a><a href="#/practice">Practice</a><a href="#/verify">Check a certificate</a><a href="#/signin">Sign in</a></div></div></footer>`;

pages.courses = () => ({ title: 'Courses', html: `<div class="wrap page">
  <div class="row between end head"><h1>Courses</h1><div style="flex:0 1 380px"><label for="search">Search courses</label><input class="field" id="search" type="search" data-type="search" value="${esc(state.search)}" placeholder="Try React or data"></div></div>
  <div class="chips" role="group" aria-label="Goal" style="margin-bottom:10px"><button class="chip" data-do="goalFilter" data-id="all" ${pressed(state.goalFilter === 'all')}>Every goal</button>${goals.map((g) => `<button class="chip" data-do="goalFilter" data-id="${g.id}" ${pressed(state.goalFilter === g.id)}>${g.name}</button>`).join('')}</div>
  <div class="row" style="margin:0 0 28px"><label for="level" style="margin:0">Level</label><select class="field" id="level" data-change="level" style="width:auto">${['All levels', 'Beginner', 'Intermediate'].map((l) => `<option ${l === state.level ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
  <div id="list">${courseList()}</div></div>` });

function courseList() {
  const q = state.search.trim().toLowerCase();
  const found = courses.filter((c) => (state.goalFilter === 'all' || c.goal === state.goalFilter) && (state.level === 'All levels' || c.level === state.level) && (c.title + c.about).toLowerCase().includes(q));
  if (!found.length) return `<div class="block plain stack" style="justify-items:start"><h3>No course matches</h3><p>Try a shorter word, or show every course again.</p><button class="btn" data-do="clearCourses">Show every course</button></div>`;
  return `<p class="soft" aria-live="polite" style="margin-bottom:18px">${plural(found.length, 'course')}</p><div class="cards">${found.map(courseCard).join('')}</div>`;
}

pages.course = (id) => {
  const c = courseById(id) || courses[2], color = goalOf(c).color;
  const faq = [
    ['Do I need any experience?', c.level === 'Beginner' ? 'No. The first module starts from the beginning.' : 'You should be able to write a loop and a function. JavaScript Foundations covers both.'],
    ['What language are the lessons in?', 'English, with captions on every video.'],
    ['Can I join in person?', 'Yes. Choose a classroom batch when you pay, or learn online.'],
    ['What if I fail the final test?', 'You get a second try. Your instructor will tell you what to study first.']
  ];
  return { title: c.title, html: `<div class="c-${color}"><div class="coverhero ${['blue', 'green'].includes(color) ? 'on-dark' : ''}" style="view-transition-name:cover"><div class="wrap" style="padding-top:44px;display:flex;flex-wrap:wrap;gap:24px 48px;align-items:flex-end">
      <div style="flex:3 1 420px;min-width:0;padding-bottom:44px"><h1 style="font-size:clamp(38px,5.6vw,80px)">${c.title}</h1><p style="margin:18px 0 26px;font-size:21px;max-width:40ch">${c.about}</p>
        <div class="row"><a class="btn ${color === 'yellow' ? '' : 'yellow'}" href="#/${state.role === 'student' ? 'pay' : 'signup'}/${c.id}">Join for ${rupees(c.price)}</a><a class="btn line" href="#modules">See the modules</a></div></div>
      <div style="flex:1 1 220px;max-width:340px;height:360px;margin:0 auto">${plant(c.modules.length, c.modules.length, 330, 'full-plant')}</div></div></div>
    <div class="wrap page"><div class="grid">
      <section class="s8" id="modules"><h2 style="margin-bottom:20px">${c.modules.length} modules</h2><ol class="leaves" style="grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))">${c.modules.map((m, i) => `<li style="--i:${i}"><b aria-hidden="true">${i + 1}</b><h3 style="align-self:center;font-size:19px">${m}</h3></li>`).join('')}</ol>
        <h2 style="margin:52px 0 8px">Questions people ask</h2>${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>
      <aside class="s4"><div class="block plain stack"><h2>${rupees(c.price)}</h2><p>One price. Lessons, marking, the final test and your certificate are all included.</p>
        <dl class="facts"><dt>Length</dt><dd>${c.weeks} weeks</dd><dt>Level</dt><dd>${c.level}</dd><dt>Class</dt><dd>Online or classroom</dd><dt>Language</dt><dd>English</dd><dt>To pass</dt><dd>60% in the final test, two tries</dd></dl></div></aside>
    </div></div></div>${state.role === 'public' ? footer() : ''}` };
};

const garden = (color) => `<div class="garden sway c-${color}" aria-hidden="true">${plant(7)}${plant(5)}${plant(6)}${plant(4)}</div>`;
// One plant for each box in the form. It grows when the box is filled in correctly.
const seedlings = () => `<div class="garden waiting c-green" aria-hidden="true">${plant(4)}${plant(5)}${plant(6)}</div>`;

pages.signup = (id) => ({ title: 'Create account', html: `<div class="split"><div><h1>Plant the first seed</h1>
  <p class="soft" style="margin:12px 0 28px">${id && courseById(id) ? `Create an account to join ${courseById(id).title}.` : 'Create a student account. Joining a course comes next.'}</p>
  <form class="stack" data-submit="signup" data-id="${esc(id || '')}" novalidate>
    <div><label for="su-name">Full name</label><input class="field" id="su-name" name="name" autocomplete="name" aria-describedby="su-hint"><p id="su-hint" class="soft" style="margin-top:4px;font-size:16px">This is printed on your certificate.</p></div>
    <div><label for="su-email">Email</label><input class="field" id="su-email" name="email" type="email" autocomplete="email"></div>
    <div><label for="su-pass">Password</label><input class="field" id="su-pass" name="pass" type="password" autocomplete="new-password"><p class="soft" style="margin-top:4px;font-size:16px">At least 8 characters.</p></div>
    <p class="bad" id="form-error" role="alert"></p><button class="btn">Create account</button></form>
  <p style="margin-top:20px">Already have an account? <a href="#/signin">Sign in</a></p></div>${seedlings()}</div>` });

pages.signin = () => ({ title: 'Sign in', html: `<div class="split"><div><h1>Welcome back</h1>
  <form class="stack" data-submit="signin" style="margin-top:28px" novalidate><div><label for="si-email">Email</label><input class="field" id="si-email" type="email" autocomplete="email" placeholder="you@example.com"></div><div><label for="si-pass">Password</label><input class="field" id="si-pass" type="password" autocomplete="current-password"></div><button class="btn">Sign in</button></form>
  <div class="block plain" style="margin-top:32px"><h3>Look around the demo</h3><p class="soft" style="margin:6px 0 14px">Open the site as each type of user.</p><div class="chips"><button class="chip" data-do="enter" data-id="student">Student</button><button class="chip" data-do="enter" data-id="instructor">Instructor</button><button class="chip" data-do="enter" data-id="admin">Admin</button></div></div>
  <p style="margin-top:20px">New here? <a href="#/signup">Create an account</a></p></div>${garden('blue')}</div>` });

const payColor = { Paid: 'green', Waiting: 'yellow', Failed: 'pink', Refunded: 'sky' };
const payTag = (t) => `<span class="tag c-${payColor[t.status]}">${t.status}</span>`;
const received = () => state.payments.filter((t) => t.status === 'Paid' && t.date.startsWith('2026-12')).reduce((sum, t) => sum + t.amount, 0);

pages.pay = (id) => {
  const c = courseById(id) || courses[2], t = state.receipt;
  if (t) {
    const paid = t.status === 'Paid';
    return { title: paid ? 'Paid' : 'Place held', html: `<div class="wrap page"><div class="paid"><section class="block party ${paid ? 'c-green on-dark' : 'c-yellow'}" style="padding-block:44px">
      <svg class="tick" viewBox="0 0 120 120" aria-hidden="true"><path class="shape" d="M0 120A120 120 0 0 1 120 0 120 120 0 0 1 0 120Z" fill="${paid ? '#ffc81a' : '#17103d'}"/><path d="${paid ? 'M40 62l14 14 28-30' : 'M60 40v22l14 10'}" pathLength="1" fill="none" stroke="${paid ? '#17103d' : '#fff'}" stroke-width="9"/></svg>
      <h1 style="margin:26px 0 12px">${paid ? 'You are in' : 'Your place is held'}</h1><p style="font-size:20px;max-width:40ch">${paid ? 'Module 1 is open. Your first leaf is waiting.' : `Pay ${rupees(t.amount)} at the front desk before the first class. An admin will open your course.`}</p>
      <div class="row" style="margin-top:28px"><a class="btn ${paid ? 'yellow' : ''}" href="#/dashboard">${paid ? 'Start learning' : 'Go to dashboard'}</a><a class="btn line" href="#/payments">See all payments</a></div></section>
      <div class="printer"><div class="slot"></div><div class="paper">${receiptFacts(t)}</div></div></div></div>` };
  }
  const ways = [['UPI', 'Pay from any UPI app'], ['Card', 'Debit or credit card'], ['At the institute', 'Pay at the front desk, then an admin opens your course']];
  return { title: 'Payment', html: `<div class="wrap page"><h1 style="margin-bottom:28px">Join ${c.title}</h1><div class="grid">
    <form class="s7 stack" data-submit="pay" data-id="${c.id}"><h2>How do you want to pay?</h2>
      <div class="stack" role="group" aria-label="Payment method" style="gap:10px">${ways.map(([w, text]) => `<button type="button" class="answer" data-do="payment" data-id="${w}" ${pressed(state.payment === w)}>${w}<br><span class="soft" style="font-weight:400;font-size:16px">${text}</span></button>`).join('')}</div>
      <div><label for="batch">Choose a batch</label><select class="field" id="batch"><option>Online, start today</option>${state.batches.filter((b) => b.course === c.id).map((b) => `<option>${esc(b.name)}, starts ${day(b.start)}</option>`).join('')}</select></div>
      <button class="btn" style="font-size:19px" ${state.paying ? 'aria-disabled="true"' : ''}>${state.paying ? '<span class="spin" aria-hidden="true"></span>Checking your payment' : state.payment === 'At the institute' ? 'Hold my place' : 'Pay ' + rupees(c.price)}</button>
      <p class="soft">This is a demo. No money moves.</p></form>
    <aside class="s5"><div class="block c-${goalOf(c).color}"><h2>${c.title}</h2><p style="margin:8px 0 22px">${c.weeks} weeks, ${plural(c.modules.length, 'module')}</p><dl class="facts" style="font-size:18px"><dt>Course</dt><dd class="num">${rupees(c.price)}</dd><dt>Final test</dt><dd class="num">Included</dd><dt>Certificate</dt><dd class="num">Included</dd></dl><p class="huge" style="font-size:52px;margin-top:26px">${counted(c.price, '₹')}</p></div></aside></div></div>` };
};

const receiptFacts = (t) => `<p class="logo">${mark}Growmindz</p><p class="huge" style="font-size:46px;margin:22px 0 16px">${rupees(t.amount)}</p><dl class="facts"><dt>Number</dt><dd>${t.id}</dd><dt>Name</dt><dd>${esc(t.who)}</dd><dt>Course</dt><dd>${courseById(t.course).title}</dd><dt>Method</dt><dd>${t.way}</dd><dt>Date</dt><dd>${day(t.date)}</dd><dt>Status</dt><dd>${t.status}</dd></dl>`;

// Students see their own payments. Admins see every payment.
pages.payments = () => (state.role === 'admin' ? adminPayments() : studentPayments());

function studentPayments() {
  const mine = state.payments.filter((t) => t.who === state.user), total = mine.filter((t) => t.status === 'Paid').reduce((sum, t) => sum + t.amount, 0);
  return { title: 'Payments', html: `<div class="wrap page"><h1 style="margin-bottom:28px">Payments</h1><div class="grid"><section class="s4 block c-blue on-dark"><p>Paid so far</p><p class="huge" style="font-size:clamp(44px,4.6vw,64px);margin:8px 0 20px">${counted(total, '₹')}</p><p>${mine.some((t) => t.status === 'Waiting') ? 'One payment is waiting at the front desk.' : 'Nothing is due.'}</p></section>
    <section class="s8">${mine.length ? `<div class="scroll"><table><thead><tr><th scope="col">Course</th><th scope="col" class="num">Amount</th><th scope="col">Status</th><th scope="col">Date</th><th scope="col">Method</th><th scope="col"><span class="soft">Receipt</span></th></tr></thead><tbody>${mine.map((t) => `<tr class="${t.fresh ? 'fresh' : ''}"><th scope="row">${courseById(t.course).title}</th><td class="num"><strong>${rupees(t.amount)}</strong></td><td>${payTag(t)}</td><td>${day(t.date)}</td><td>${t.way}</td><td><button class="chip" data-do="openPay" data-id="${t.id}">Open</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="block plain stack" style="justify-items:start"><h2>No payments yet</h2><p>Your receipts will appear here when you join a course.</p><a class="btn" style="color:#fff" href="#/courses">See courses</a></div>'}</section></div></div>` };
}

function adminPayments() {
  const sum = (status) => state.payments.filter((t) => t.status === status).reduce((all, t) => all + t.amount, 0), count = (status) => state.payments.filter((t) => t.status === status).length;
  return { title: 'Payments', html: `<div class="wrap page"><div class="row between head"><h1>Payments</h1><button class="btn yellow" data-do="exportPay">Download as CSV</button></div><div class="grid" style="margin-bottom:32px">
    <section class="s6 block c-green on-dark"><p>Received in December</p><p class="huge" style="font-size:clamp(48px,5.6vw,80px);margin-top:10px">${counted(received(), '₹')}</p></section>
    <section class="s3 block c-yellow"><p>Waiting at the desk</p><p class="huge" style="font-size:clamp(34px,3vw,44px);margin:12px 0 8px">${counted(sum('Waiting'), '₹')}</p><p>${plural(count('Waiting'), 'student')}</p></section>
    <section class="s3 block c-pink"><p>Failed</p><p class="huge" style="font-size:clamp(34px,3vw,44px);margin:12px 0 8px">${counted(sum('Failed'), '₹')}</p><p>${plural(count('Failed'), 'payment')}</p></section></div>
    <div class="row between end" style="margin-bottom:18px"><div class="chips" role="group" aria-label="Status">${['All', 'Paid', 'Waiting', 'Failed', 'Refunded'].map((s) => `<button class="chip" data-do="payFilter" data-id="${s}" ${pressed(state.payFilter === s)}>${s}</button>`).join('')}</div><div style="flex:0 1 320px"><label for="paysearch">Search by name or number</label><input class="field" id="paysearch" type="search" data-type="paySearch" value="${esc(state.paySearch)}"></div></div><div id="list">${payList()}</div></div>` };
}

function foundPayments() {
  const q = state.paySearch.trim().toLowerCase();
  return state.payments.filter((t) => (state.payFilter === 'All' || t.status === state.payFilter) && (t.who + ' ' + t.id).toLowerCase().includes(q));
}
function payList() {
  const found = foundPayments();
  if (!found.length) return '<div class="block plain"><h3>No payment matches</h3><p>Clear the search or choose All.</p></div>';
  return `<div class="scroll"><table style="min-width:900px"><thead><tr><th scope="col">Student</th><th scope="col">Course</th><th scope="col">Date</th><th scope="col">Method</th><th scope="col">Status</th><th scope="col" class="num">Amount</th><th scope="col"><span class="soft">Details</span></th></tr></thead><tbody>${found.map((t) => `<tr class="${t.fresh ? 'fresh' : ''}"><th scope="row">${esc(t.who)}<br><span class="soft" style="font-weight:400">${t.id}</span></th><td>${courseById(t.course).title}</td><td>${day(t.date)}</td><td>${t.way}</td><td>${payTag(t)}</td><td class="num"><strong>${rupees(t.amount)}</strong></td><td><button class="chip" data-do="openPay" data-id="${t.id}">Open</button></td></tr>`).join('')}</tbody></table></div><p class="soft" style="margin-top:14px">Showing ${found.length} of ${state.payments.length}</p>`;
}

// The panel that slides in from the right.
function drawer(t, asking) {
  const steps = { Paid: [['', 'Payment started'], ['', 'Money received'], ['', 'Course opened']], Waiting: [['', 'Place held'], ['wait', 'Pay at the front desk'], ['wait', 'Course opens']], Failed: [['', 'Payment started'], ['stop', 'The bank said no'], ['wait', 'Student tries again']], Refunded: [['', 'Money received'], ['', 'Refund sent'], ['stop', 'Course closed']] }[t.status];
  const admin = state.role === 'admin', button = { Waiting: ['paid', 'Mark as paid'], Failed: ['link', 'Send payment link'], Paid: ['ask', 'Refund this payment'] }[t.status];
  $('#drawer').innerHTML = `<div class="row between" style="margin-bottom:26px"><h2>${admin ? 'Payment' : 'Receipt'}</h2><button class="chip" data-do="closeDrawer">Close</button></div>${receiptFacts(t)}<h3 style="margin:30px 0 16px">What happened</h3><ol class="steps">${steps.map(([kind, text]) => `<li class="${kind}">${text}</li>`).join('')}</ol>
    ${asking ? `<div class="block c-pink stack"><p><strong>Refund ${rupees(t.amount)} to ${esc(t.who)}?</strong><br>This also closes the course for them.</p><div class="row"><button class="btn" data-do="payAct" data-id="refund ${t.id}">Refund ${rupees(t.amount)}</button><button class="btn line" data-do="openPay" data-id="${t.id}">Keep it</button></div></div>` : admin && button ? `<button class="btn ${button[0] === 'ask' ? 'line' : 'yellow'}" data-do="payAct" data-id="${button[0]} ${t.id}">${button[1]}</button>` : !admin ? '<button class="btn yellow" data-do="print">Print receipt</button>' : ''}`;
  if (!$('#drawer').open) $('#drawer').showModal();
}

pages.verify = () => ({ title: 'Check a certificate', html: `<div class="wrap page" style="max-width:820px"><h1>Check a certificate</h1><p class="soft" style="margin:12px 0 28px;font-size:19px">Type the number printed on the certificate. You do not need an account.</p>
  <form data-submit="verify"><label for="cert">Certificate number</label><div class="row"><input class="field" id="cert" name="cert" placeholder="GM-2026-0148" style="flex:1 1 240px;width:auto"><button class="btn">Check</button></div></form><div id="verify-result" aria-live="polite" style="margin-top:24px"></div></div>` });

// ---------- Student ----------
pages.dashboard = () => {
  const c = courseById('fullstack'), m = state.module, now = 4;
  const status = m < now ? 'done' : m === now ? 'now' : 'locked';
  const left = parts.filter((p, i) => !(p.done || (i === 2 && state.lessonDone) || (i === 3 && state.quizPassed) || (i === 4 && state.submission))).length;
  const days = ['W', 'T', 'F', 'S', 'S', 'M', 'T'];
  const todo = [['assignment', 'Build a course card', 'Assignment', state.submission ? 'Sent' : 'Due Thursday'], ['quiz', 'Quiz: React components', '5 questions', state.quizPassed ? 'Passed' : 'Due Saturday'], ['final', 'Final test', 'Opens after module 8', state.finalPassed ? 'Passed' : 'Try the demo']];
  return { title: 'Dashboard', html: `<div class="wrap page"><div class="grid">
    <section class="s8 block c-blue on-dark"><p>${c.title}</p><h1 style="margin-top:4px;font-size:clamp(32px,4vw,52px)">Three leaves grown, five to go</h1>
      <div class="stem">${c.modules.map((name, i) => { const n = i + 1; return `<button data-do="module" data-id="${n}" class="${n < now ? 'done' : n === now ? 'now' : ''}" ${pressed(n === m)} style="--i:${i}" aria-label="Module ${n}, ${name}, ${n < now ? 'done' : n === now ? 'open now' : 'locked'}">${n}</button>`; }).join('')}</div>
      <div class="row between"><div><h2>${c.modules[m - 1]}</h2><p>${status === 'done' ? 'Finished. You can go back at any time.' : status === 'now' ? (left ? plural(left, 'part') + ' left in this module' : 'Every part is done') : 'Finish module ' + (m - 1) + ' to open this one.'}</p></div>
        ${status === 'locked' ? '' : `<a class="btn ${status === 'now' ? 'yellow' : 'white'}" href="#/lesson">${status === 'now' ? 'Continue learning' : 'Look back'}</a>`}</div></section>
    <section class="s4 block c-yellow" style="display:flex;flex-direction:column;align-items:stretch"><h2 class="huge">${counted(state.streak)}</h2><p style="font-size:20px;font-weight:700">days in a row</p>
      <div class="days">${days.map((d, i) => `<span style="--i:${i}"><i class="${i < 6 ? (i === 0 ? '' : 'on') : state.today ? 'on' : ''}"></i>${d}</span>`).join('')}</div>
      <p style="margin-top:auto;padding-top:18px">${state.today ? 'Today is done. See you tomorrow.' : 'Solve one problem today to make it ' + (state.streak + 1) + '.'}</p>${state.today ? '' : '<a class="btn" style="color:#fff;margin-top:14px;align-self:flex-start" href="#/practice">Solve one now</a>'}</section>
    <section class="s5 block plain"><h2 style="margin-bottom:12px">To do</h2><ul class="list">${todo.map(([to, what, kind, when]) => `<li><span><a href="#/${to}">${what}</a><br><span class="soft">${kind}</span></span><strong>${when}</strong></li>`).join('')}</ul></section>
    <section class="s4 block c-pink"><h2>Arun wrote back</h2><p style="margin:14px 0;font-size:20px;line-height:1.4">Your page works on a phone, which most first tries do not. Next, give your classes names that say what they hold.</p><p><strong>Responsive page, 17 out of 20</strong></p></section>
    <section class="s3 block c-orange"><h2 class="huge" style="font-size:clamp(56px,6vw,84px)">${rank()}</h2><p style="font-size:20px;font-weight:700">place in your batch</p><p style="margin:14px 0">${counted(state.points)} points this week</p><a href="#/leaderboard">See the leaderboard</a></section>
  </div></div>` };
};

const lines = ['function CourseCard({ title, onSave }) {', '  return (', '    <article>', '      <h3>{title}</h3>', '      <button onClick={onSave}>Save</button>', '    </article>', '  );', '}'];
// Each caption is [second it starts, line it points at, words].
const captions = [[0, 0, 'A card receives two props: a title and a function.'], [110, 3, 'The title is only shown.'], [180, 4, 'The function goes to the button. No brackets after onSave.'], [195, 4, 'React runs it when someone clicks.'], [420, 0, 'The parent decides what saving means.'], [560, 7, 'Now write one yourself.']];
const captionAt = (second) => captions.findLast((c) => c[0] <= second);

pages.lesson = () => {
  const doneList = parts.map((p, i) => p.done || (i === 2 && state.lessonDone) || (i === 3 && state.quizPassed) || (i === 4 && !!state.submission));
  const panel = {
    Notes: `<form data-submit="note"><label for="note">Write a note at <span id="note-time">${clock(state.at)}</span></label><div class="row"><input class="field" id="note" name="note" style="flex:1 1 240px;width:auto" placeholder="What do you want to remember?"><button class="btn">Save note</button></div></form>
      <ul class="list" style="margin-top:18px">${state.notes.map((n) => `<li style="justify-content:flex-start"><button class="chip" data-do="jump" data-id="${n.at}">${clock(n.at)}</button><span style="flex:1 1 200px">${esc(n.text)}</span></li>`).join('')}</ul>`,
    'Lesson text': `<div class="stack" style="max-width:66ch;font-size:18px"><p>A child component cannot change its parent's data. Instead, the parent passes a function down, and the child calls it when something happens.</p><p>Write <strong>onSave={saveCourse}</strong>, without brackets. With brackets the function runs while the page is drawing, before anyone clicks.</p></div>`,
    Files: `<ul class="list"><li><strong>CourseCard.jsx</strong><span class="soft">Starter code, 1 KB</span></li><li><strong>Props and events on one page</strong><span class="soft">PDF, 140 KB</span></li></ul>`
  }[state.tab];
  return { title: 'Pass a function down', html: `<div class="wrap page"><div class="grid">
    <div class="s8"><p class="soft">Module 4, React components</p><h1 style="margin:4px 0 22px;font-size:clamp(30px,3.6vw,46px)">Pass a function down</h1>
      <div class="video on-dark"><pre>${lines.map((l, i) => `<code class="line ${i === captionAt(state.at)[1] ? 'on' : ''}">${esc(l)}</code>`).join('')}</pre><p class="caption" id="caption">${captionAt(state.at)[2]}</p><div class="bar"><button class="icon" data-do="play" aria-label="${state.playing ? 'Pause' : 'Play'}"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="${state.playing ? 'M4 2h5v18H4zM13 2h5v18h-5z' : 'M5 2l14 9-14 9z'}" fill="currentColor"/></svg></button><input id="seek" type="range" min="0" max="660" value="${state.at}" data-type="seek" aria-label="Position in the video"><span><span id="time">${clock(state.at)}</span> of 11:00</span></div></div>
      <div class="row between" style="margin:18px 0"><div class="tabs" role="group" aria-label="Lesson panels" style="flex:1 1 260px">${['Notes', 'Lesson text', 'Files'].map((t) => `<button data-do="tab" data-id="${t}" ${pressed(t === state.tab)}>${t}</button>`).join('')}</div><button class="btn ${state.lessonDone ? 'line' : ''}" data-do="lessonDone">${state.lessonDone ? 'Marked complete' : 'Mark complete'}</button></div>
      <div style="min-height:200px">${panel}</div></div>
    <aside class="s4"><div class="block plain" style="padding:0;overflow:hidden"><div style="padding:22px 18px 16px"><h2 style="font-size:24px">In this module</h2><p class="soft">${doneList.filter(Boolean).length} of 5 parts complete</p></div>
      <ol class="parts">${parts.map((p, i) => `<li><a href="#/${p.link}" class="${i === 2 ? 'now' : ''}"><span class="dot ${doneList[i] ? 'on' : ''}" aria-hidden="true"></span><span><strong>${p.title}</strong><br>${doneList[i] ? 'Done' : p.kind}</span></a></li>`).join('')}</ol></div></aside></div></div>` };
};

// The weekly quiz and the final test share this page.
function testPage(kind) {
  const t = tests[kind], run = state.test && state.test.kind === kind ? state.test : null;
  if (!run) {
    const none = kind === 'final' && state.attempts === 0;
    return { title: t.title, html: `<div class="wrap page"><div class="block ${kind === 'final' ? 'c-orange' : 'c-sky'}" style="max-width:940px"><h1>${t.title}</h1>
      <dl class="facts" style="margin:26px 0;font-size:19px"><dt>Questions</dt><dd>${t.questions.length}</dd><dt>To pass</dt><dd>${t.pass} correct (60%)</dd><dt>Time</dt><dd>${t.minutes ? t.minutes + ' minutes. The clock keeps running if you leave.' : 'No limit'}</dd><dt>Tries</dt><dd>${kind === 'final' ? state.attempts + ' of 2 left' : 'As many as you like'}</dd></dl>
      ${state.finalPassed && kind === 'final' ? '<p style="margin-bottom:16px"><strong>You have already passed.</strong></p><a class="btn" style="color:#fff" href="#/certificates">See your certificate</a>' : none ? '<p><strong>No tries left.</strong> Ask your instructor to open another one.</p>' : `<button class="btn" data-do="startTest" data-id="${kind}">Start ${kind === 'final' ? 'the test' : 'the quiz'}</button>`}</div></div>` };
  }
  if (run.over) {
    const score = t.questions.filter((q, i) => run.picks[i] === q.answer).length, ok = score >= t.pass;
    const wrong = t.questions.map((q, i) => ({ q, i })).filter(({ q, i }) => run.picks[i] !== q.answer);
    return { title: t.title + ' result', html: `<div class="wrap page"><div class="grid"><section class="s5 block party ${ok ? 'c-green on-dark' : 'c-pink'}"><h1 class="huge">${counted(score)}/${t.questions.length}</h1><p style="margin:14px 0 24px;font-size:21px">${ok ? (kind === 'final' ? 'You passed. Your certificate is ready.' : 'You passed. Your best score is saved.') : 'Not a pass yet. Read the answers beside this, then try again.'}</p>
      <div class="row">${ok ? `<a class="btn yellow" href="#/${kind === 'final' ? 'certificates' : 'lesson'}">${kind === 'final' ? 'See your certificate' : 'Back to the module'}</a>` : ''}${ok && kind === 'final' ? '' : `<button class="btn ${ok ? 'white' : ''}" data-do="closeTest">Try again</button>`}</div></section>
      <section class="s7"><h2 style="margin-bottom:12px">${wrong.length ? 'What to look at again' : 'Every answer was right'}</h2><ul class="list">${wrong.map(({ q, i }) => `<li><span><strong>${esc(q.ask)}</strong>${q.code ? `<br><code class="code">${esc(q.code)}</code>` : ''}<br>Right answer: ${esc(q.options[q.answer])}</span><span class="soft">Question ${i + 1}</span></li>`).join('')}</ul></section></div></div>` };
  }
  const q = t.questions[run.at], last = run.at === t.questions.length - 1, blank = t.questions.length - Object.keys(run.picks).length;
  return { title: t.title, html: `<div class="wrap page" style="max-width:1000px"><div class="row between head" style="margin-bottom:20px"><h1 style="font-size:clamp(28px,3.4vw,42px)">${t.title}</h1>${t.minutes ? `<strong style="font-size:21px;font-variant-numeric:tabular-nums"><span id="timer">${clock(run.left)}</span> left</strong>` : ''}</div>
    <div class="palette" role="group" aria-label="Questions" style="margin-bottom:22px">${t.questions.map((_, i) => `<button data-do="goQuestion" data-id="${i}" class="${run.picks[i] !== undefined ? 'filled' : ''}" ${pressed(i === run.at)} aria-label="Question ${i + 1}${run.picks[i] !== undefined ? ', answered' : ''}">${i + 1}</button>`).join('')}</div>
    <div class="block plain" id="question"><h2 style="margin-bottom:18px">${esc(q.ask)}</h2>${q.code ? `<pre style="margin:0 0 20px;padding:18px 22px;border-radius:10px;background:var(--ink);color:#fff;font-size:18px">${esc(q.code)}</pre>` : ''}
      <div class="stack" role="group" aria-label="Answers" style="gap:10px">${q.options.map((o, i) => `<button class="answer" data-do="pick" data-id="${i}" ${pressed(run.picks[run.at] === i)}>${esc(o)}</button>`).join('')}</div>
      <div class="row between" style="margin-top:24px"><button class="btn line" data-do="goQuestion" data-id="${run.at - 1}" ${run.at === 0 ? 'disabled' : ''}>Previous</button>${last ? `<button class="btn yellow" data-do="finishTest">Finish${blank ? ` with ${blank} blank` : ''}</button>` : `<button class="btn" data-do="goQuestion" data-id="${run.at + 1}">Next</button>`}</div></div></div>` };
}
pages.quiz = () => testPage('quiz');
pages.final = () => testPage('final');

// ---------- Coding practice ----------
pages.practice = () => ({ title: 'Practice', html: `<div class="wrap page"><div class="row between end head"><div><h1>Practice</h1><p class="soft" style="margin-top:8px">Easy is worth 10 points, medium 20 and hard 40.</p></div><button class="btn yellow" data-do="random">Pick one for me</button></div>
  <div class="row between end" style="margin-bottom:18px"><div class="chips" role="group" aria-label="Level">${['All', 'Easy', 'Medium', 'Hard'].map((l) => `<button class="chip" data-do="problemLevel" data-id="${l}" ${pressed(state.problemLevel === l)}>${l}</button>`).join('')}</div>
    <div style="flex:0 1 320px"><label for="psearch">Search by name or topic</label><input class="field" id="psearch" type="search" data-type="problemSearch" value="${esc(state.problemSearch)}"></div></div><div id="list">${problemList()}</div></div>` });

function problemList() {
  const q = state.problemSearch.trim().toLowerCase();
  const found = problems.filter((p) => (state.problemLevel === 'All' || p.level === state.problemLevel) && (p.title + ' ' + p.topic).toLowerCase().includes(q));
  if (!found.length) return '<div class="block plain"><h3>No problem matches</h3><p>Try another word or choose All.</p></div>';
  const tone = { Easy: 'green', Medium: 'yellow', Hard: 'orange' };
  return `<div class="scroll"><table><thead><tr><th scope="col" style="width:44%">Problem</th><th scope="col">Topic</th><th scope="col">Level</th><th scope="col" class="num">Points</th><th scope="col">Status</th></tr></thead><tbody>${found.map((p) => `<tr><th scope="row"><a href="#/problem/${p.id}">${p.title}</a></th><td>${p.topic}</td><td><span class="tag c-${tone[p.level]}">${p.level}</span></td><td class="num">${p.points}</td><td>${state.solved.includes(p.id) ? '<strong>Solved</strong>' : '<span class="soft">Not yet</span>'}</td></tr>`).join('')}</tbody></table></div>`;
}

const starter = (p) => `function solve(${p.input}) {\n  // write your answer here\n  return ${p.input};\n}`;
function editor(p) {
  return `<div class="editor on-dark"><label for="code" style="margin:0;padding:18px 24px 0">Your code, in JavaScript</label><textarea class="code" id="code" data-type="code" data-id="${p.id}" spellcheck="false" autocapitalize="off">${esc(state.code[p.id] || starter(p))}</textarea>
    <div class="bar"><button class="btn yellow" data-do="run" data-id="${p.id}">Run code</button><button class="btn line" data-do="resetCode" data-id="${p.id}">Start over</button></div><div id="results" aria-live="polite"></div></div>`;
}

pages.problem = (id) => {
  const p = problems.find((x) => x.id === id) || problems[0], next = problems.find((x) => !state.solved.includes(x.id) && x.id !== p.id);
  return { title: p.title, html: `<div class="wrap page"><p><a href="#/practice">All problems</a></p><div class="grid" style="margin-top:14px">
    <section class="s5"><h1 style="font-size:clamp(30px,3.6vw,46px)">${p.title}</h1><p style="margin:12px 0 20px"><span class="tag">${p.level}</span> <span class="tag">${p.topic}</span> <span class="tag">${p.points} points</span></p><p style="font-size:19px">${esc(p.text)}</p>
      <h2 style="margin:28px 0 12px;font-size:22px">Examples</h2>${p.tests.slice(0, 2).map(([args, out]) => `<div class="block plain code" style="padding:16px 20px;margin-bottom:10px;border-radius:8px 28px 8px 8px">solve(${esc(args.map((a) => JSON.stringify(a)).join(', '))})<br>gives ${esc(JSON.stringify(out))}</div>`).join('')}
      <p class="soft">${p.tests.length === 3 ? 'One more test is' : p.tests.length - 2 + ' more tests are'} hidden.</p>${next ? `<p style="margin-top:18px"><a href="#/problem/${next.id}">Next problem: ${next.title}</a></p>` : ''}</section>
    <section class="s7">${editor(p)}</section></div></div>` };
};

// Runs the student's code away from the page and stops it after two seconds.
function checkCode(code, list) {
  const solve = new Function(code + '\nreturn solve;')();
  return list.map(([args, want]) => {
    try { const got = solve(...args); return { ok: JSON.stringify(got) === JSON.stringify(want), got: got === undefined ? 'nothing' : JSON.stringify(got) }; } catch (e) { return { ok: false, got: String(e) }; }
  });
}
function runCode(code, list) {
  return new Promise((resolve) => {
    let worker;
    const direct = () => { try { resolve({ results: checkCode(code, structuredClone(list)) }); } catch (e) { resolve({ error: String(e) }); } };
    try {
      const source = `${checkCode.toString()}\nonmessage = (e) => { try { postMessage({ results: checkCode(e.data.code, e.data.list) }); } catch (err) { postMessage({ error: String(err) }); } };`;
      worker = new Worker(URL.createObjectURL(new Blob([source], { type: 'text/javascript' })));
    } catch (e) { return direct(); }
    const timer = setTimeout(() => { worker.terminate(); resolve({ error: 'Your code ran for more than 2 seconds. Check that every loop can stop.' }); }, 2000);
    worker.onmessage = (e) => { clearTimeout(timer); worker.terminate(); resolve(e.data); };
    worker.onerror = (e) => { e.preventDefault(); clearTimeout(timer); worker.terminate(); direct(); };
    worker.postMessage({ code, list });
  });
}

// ---------- Assignment, leaderboard, certificates ----------
pages.assignment = () => {
  const s = state.submission;
  return { title: 'Build a course card', html: `<div class="wrap page"><div class="grid"><section class="s7"><p class="soft">Module 4, due Thursday 24 December</p><h1 style="margin:4px 0 16px">Build a course card</h1>
    <p style="font-size:19px;max-width:60ch">Make a CourseCard component that shows a title, a length and a Save button. Show one card for each course in a list. When the list is empty, say so.</p>
    <h2 style="margin:34px 0 12px">How it is marked</h2><ul class="list">${rubric.map((r) => `<li><span><strong>${r.name}</strong><br><span class="soft">Full marks: ${r.says[r.says.length - 1].toLowerCase()}</span></span><strong>${r.points[r.points.length - 1]} points</strong></li>`).join('')}</ul></section>
    <section class="s5">${s ? `<div class="block party c-green on-dark stack"><h2>Sent to Arun</h2><p style="font-size:19px">${esc(s.file)}</p>${s.note ? `<p>“${esc(s.note)}”</p>` : ''}<p>You can replace it until it is marked.</p><div><button class="btn white" data-do="unsend">Replace it</button></div></div>`
      : `<form class="block c-sky stack" data-submit="assignment"><h2>Send your work</h2><label class="drop" for="file"><input id="file" type="file" data-change="file" accept=".zip,.js,.jsx,.ts,.tsx"><strong id="file-name">Choose a file</strong><br>ZIP or code file, up to 10 MB</label><div><label for="link">Or paste a GitHub link</label><input class="field" id="link" name="link" type="url" placeholder="https://github.com/you/course-card"></div><div><label for="anote">Note to your instructor</label><textarea class="field" id="anote" name="note" rows="3" placeholder="Anything you were not sure about"></textarea></div><p class="bad" id="form-error" role="alert"></p><button class="btn">Send assignment</button></form>`}</section></div></div>` };
};

const rivals = [['Imran Sheikh', 420, 12], ['Karthik Raman', 365, 9], ['Sneha Joseph', 320, 4], ['Rohit Verma', 190, 2], ['Priya Das', 150, 1]];
const board = (mine = state.points) => [...rivals.map(([name, points, streak]) => ({ name, points, streak })), { name: state.user || 'Nila Sekar', points: mine, streak: state.streak, me: true }].sort((a, b) => b.points - a.points);
function rank(mine) { const n = board(mine).findIndex((p) => p.me) + 1; return n + (['th', 'st', 'nd', 'rd'][n] || 'th'); }

pages.leaderboard = () => {
  const list = board(state.seenPoints), top = list.slice(0, 3), order = [1, 0, 2], heights = [230, 290, 180], colors = ['sky', 'yellow', 'pink'];
  const shown = (p) => (p.me ? (state.showName ? p.name : 'You (hidden from others)') : p.name);
  return { title: 'Leaderboard', html: `<div class="wrap page"><div class="row between end head"><div><h1>Full Stack, morning</h1><p class="soft" style="margin-top:8px">Points from this week. It starts again every Monday.</p></div><button class="toggle" data-do="showName" ${pressed(state.showName)}><i aria-hidden="true"></i>Show my name to my batch</button></div>
    <div class="grid"><div class="s5 podium" style="display:flex;align-items:flex-end;gap:8px">${order.map((o, k) => `<div class="c-${colors[k]}" style="flex:1;min-width:0;height:${heights[k]}px;--i:${[1, 2, 0][k]};padding:18px 14px;border-radius:22px 56px 22px 22px;background:var(--c);color:var(--on);display:flex;flex-direction:column;justify-content:space-between"><span class="huge" style="font-size:60px">${o + 1}</span><span style="line-height:1.25"><strong>${esc(shown(top[o]))}</strong><br>${top[o].points} points</span></div>`).join('')}</div>
      <div class="s7 scroll"><table style="min-width:320px"><thead><tr><th scope="col" class="num" style="width:70px">Place</th><th scope="col">Name</th><th scope="col" class="num">Days in a row</th><th scope="col" class="num">Points</th></tr></thead><tbody>${list.map((p, i) => `<tr class="${p.me ? 'me' : ''}" style="view-transition-name:row-${p.me ? 'me' : p.name.split(' ')[0].toLowerCase()}"><td class="num">${i + 1}</td><th scope="row">${esc(shown(p))}</th><td class="num">${p.streak}</td><td class="num"><strong>${p.points}</strong></td></tr>`).join('')}</tbody></table></div></div></div>` };
};

const certificate = (c, name, date, number) => `<article class="cert c-${goalOf(c).color}"><div data-grow>${plant(c.modules.length, c.modules.length, 330)}</div><div style="padding:clamp(26px,4vw,56px)"><p class="logo" style="margin-bottom:34px">${mark}Growmindz</p><p class="soft">This certifies that</p><h2 style="margin:6px 0 14px;font-size:clamp(34px,5vw,64px)">${esc(name)}</h2><p style="font-size:20px;max-width:42ch">completed <strong>${c.title}</strong>, a ${c.weeks}-week course, and passed its final test.</p><dl class="facts" style="margin-top:32px;grid-template-columns:auto 1fr"><dt>Issued</dt><dd>${date}</dd><dt>Instructor</dt><dd>Arun Prakash</dd><dt>Number</dt><dd>${number}</dd></dl></div></article>`;

pages.certificates = () => ({ title: 'Certificates', html: `<div class="wrap page"><div class="row between head"><h1>Certificates</h1><button class="btn yellow noprint" data-do="print">Print or save as PDF</button></div><div class="stack" style="gap:32px">
  ${state.finalPassed ? certificate(courseById('fullstack'), state.user, '22 December 2026', 'GM-2026-0149') : ''}${certificate(courseById('html'), state.user, '30 October 2026', 'GM-2026-0148')}
  ${state.finalPassed ? '' : `<section class="block plain noprint"><h2 style="margin-bottom:12px">Next: Full Stack with React and Node</h2><ul class="list"><li><span>Finish every module</span><strong>3 of 8</strong></li><li><span>Get every assignment marked</span><strong>3 of 8</strong></li><li><span><a href="#/final">Score 60% in the final test</a></span><strong>${plural(state.attempts, 'try').replace('trys', 'tries')} left</strong></li></ul></section>`}</div></div>` });

// ---------- Instructor ----------
pages.teach = () => {
  const waiting = state.work.filter((w) => !w.done).length;
  const mine = [['fullstack', 'Live', 26, waiting], ['html', 'Live', 41, 0], ['testing', state.courseSent ? 'Changes with an admin' : 'Live, with draft changes', 7, 0]];
  return { title: 'My courses', html: `<div class="wrap page"><div class="row between head"><h1>${waiting ? plural(waiting, 'assignment') + ' to mark' : 'All marked'}</h1><div class="row"><a class="btn line" href="#/builder">Edit a course</a>${waiting ? '<a class="btn yellow" href="#/grading">Start marking</a>' : ''}</div></div>
    <div class="grid">${mine.map(([id, status, students, toMark]) => { const c = courseById(id); return `<article class="s4 block c-${goalOf(c).color}" style="display:flex;flex-direction:column;gap:16px"><div style="height:170px">${plant(c.modules.length, c.modules.length, 190, 'full-plant')}</div><h2>${c.title}</h2><dl class="facts"><dt>Status</dt><dd>${status}</dd><dt>Students</dt><dd>${students || 'None yet'}</dd><dt>To mark</dt><dd>${toMark || 'Nothing'}</dd></dl><div style="margin-top:auto"><a class="btn white" style="color:var(--ink)" href="#/${toMark ? 'grading' : 'builder'}">${toMark ? 'Mark work' : 'Open course'}</a></div></article>`; }).join('')}</div>
    <section style="margin-top:40px"><h2 style="margin-bottom:12px">Students who may need help</h2><ul class="list"><li><span><strong>Rohit Verma</strong><br><span class="soft">Python for Data, not seen since 2 December</span></span><button class="btn line" data-do="nudge" data-id="Rohit">Send a reminder</button></li><li><span><strong>Karthik Raman</strong><br><span class="soft">Full Stack, failed the module 3 quiz twice</span></span><button class="btn line" data-do="nudge" data-id="Karthik">Send a reminder</button></li></ul></section></div>` };
};

pages.builder = () => {
  const c = courseById('testing'), now = state.lessons.find((l) => l.id === state.lesson);
  const file = { Video: ['how-testers-think.mp4', '8 minutes, captions added', 'Replace video'], Reading: ['No file needed', 'Students read the text below', 'Add a picture'], Quiz: ['5 questions', 'Pass mark 60%', 'Edit questions'], Assignment: ['Students send one file', 'Marked out of 20', 'Edit marking guide'] }[now.kind];
  const checks = [['Price and level are set', true], ['Every lesson has a name', state.lessons.every((l) => l.title.trim() && l.title !== 'New lesson')], ['The final test has 10 questions', true]];
  return { title: 'Course builder', html: `<div class="wrap page"><div class="row between head"><div><p class="soft">${state.courseSent ? 'With an admin for review' : 'Draft changes, saved just now'}</p><h1>${c.title}</h1></div><div class="row"><a class="btn line" href="#/course/testing">See it as a student</a><button class="btn yellow" data-do="sendCourse">${state.courseSent ? 'Take it back' : 'Send for review'}</button></div></div><div class="grid">
    <section class="s5 block plain" style="padding:0;overflow:hidden" aria-label="Course outline">${c.modules.map((m, i) => `<div style="border-bottom:2px solid #fff;padding-bottom:8px"><h3 style="padding:16px 20px 8px">${i + 1}. ${m}</h3>${state.lessons.filter((l) => l.module === i).map((l) => `<div style="view-transition-name:lesson-${l.id};display:flex;align-items:center;background:${l.id === state.lesson ? 'var(--yellow)' : 'none'}"><button data-do="lesson" data-id="${l.id}" ${pressed(l.id === state.lesson)} style="flex:1;min-width:0;min-height:48px;padding:8px 8px 8px 20px;border:0;background:none;display:flex;justify-content:space-between;gap:12px;text-align:left"><span>${esc(l.title)}</span><span class="soft">${l.kind}</span></button><button data-do="moveUp" data-id="${l.id}" aria-label="Move ${esc(l.title)} up" style="width:44px;height:44px;border:0;background:none"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 11l5-6 5 6" fill="none" stroke="currentColor" stroke-width="2.5"/></svg></button></div>`).join('')}<button data-do="addLesson" data-id="${i}" style="min-height:44px;padding:6px 20px;border:0;background:none;color:var(--blue);font-weight:700">Add a lesson</button></div>`).join('')}</section>
    <section class="s7 stack" aria-label="Lesson" style="align-content:start;gap:22px"><div><label for="ltitle">Lesson title</label><input class="field" id="ltitle" data-type="lessonTitle" value="${esc(now.title)}" style="font-size:20px;font-weight:700"></div>
      <div><span class="label">Type</span><div class="chips" role="group" aria-label="Type">${['Video', 'Reading', 'Quiz', 'Assignment'].map((k) => `<button class="chip" data-do="kind" data-id="${k}" ${pressed(k === now.kind)}>${k}</button>`).join('')}</div></div>
      <div class="block c-sky row between"><span><strong>${file[0]}</strong><br>${file[1]}</span><button class="btn white" data-do="demo">${file[2]}</button></div>
      <div><label for="ltext">What students read below it</label><textarea class="field" id="ltext" rows="5">A tester asks what could go wrong before asking what should go right. Open any login page and try it with nothing typed in.</textarea></div>
      <div class="block plain"><h3 style="margin-bottom:10px">Before you send it</h3><ul class="stack" style="gap:8px">${checks.map(([t, ok]) => `<li style="display:flex;gap:12px"><span class="dot ${ok ? 'on' : ''}" aria-hidden="true"></span>${t}${ok ? '' : ' (not yet)'}</li>`).join('')}</ul></div></section></div></div>` };
};

pages.grading = () => {
  const w = state.work[state.marking], total = w.marks.reduce((a, b) => a + b, 0), left = state.work.filter((x) => !x.done).length;
  return { title: 'Grading', html: `<div class="wrap page"><div class="row between head"><div><p class="soft">Full Stack, module 4</p><h1>Build a course card</h1></div><strong aria-live="polite" style="font-size:20px">${left ? left + ' left to mark' : 'All marked'}</strong></div><div class="grid">
    <ul class="s3 queue" aria-label="Students">${state.work.map((x, i) => `<li><button data-do="openWork" data-id="${i}" ${pressed(i === state.marking)}><strong>${esc(x.name)}</strong><br>${x.done ? 'Marked' : 'Waiting'}</button></li>`).join('')}</ul>
    <section class="s5 stack" style="align-content:start" aria-label="Work"><div class="row between"><h2>${esc(w.name)}</h2><span class="soft">Sent ${w.sent}</span></div><pre class="editor" style="margin:0;padding:24px">function CourseList({ courses, onSave }) {
  return courses.map((course) =&gt; (
    &lt;CourseCard
      key={course.id}
      title={course.title}
      weeks={course.weeks}
      onSave={() =&gt; onSave(course.id)}
    /&gt;
  ));
}</pre>${w.note ? `<div class="block c-pink" style="padding:18px 22px;border-radius:8px 28px 8px 8px"><strong>Note from ${esc(w.name.split(' ')[0])}</strong><p>${esc(w.note)}</p></div>` : ''}</section>
    <section class="s4 block plain stack" aria-label="Marks"><p class="huge" style="font-size:64px">${total}<span style="font-size:22px;letter-spacing:0"> out of 20</span></p>
      ${rubric.map((r, i) => `<div><span class="label">${r.name}</span><div class="marks" role="group" aria-label="${r.name}">${r.points.map((p) => `<button data-do="score" data-id="${i}-${p}" ${pressed(w.marks[i] === p)}>${p}</button>`).join('')}</div><p class="soft" style="margin-top:4px">${r.says[r.points.indexOf(w.marks[i])]}</p></div>`).join('')}
      <div><label for="feedback">Write back to ${esc(w.name.split(' ')[0])}</label><textarea class="field" id="feedback" data-type="feedback" rows="4" placeholder="What worked, and one thing to try next">${esc(w.feedback)}</textarea></div><button class="btn yellow" data-do="sendMarks">${w.done ? 'Update marks' : left > 1 ? 'Send and open next' : 'Send marks'}</button></section></div></div>` };
};

// ---------- Admin ----------
pages.overview = () => {
  const open = state.jobs.filter((j) => !j.done).length, weeks = [['2 Nov', 31], ['9 Nov', 38], ['16 Nov', 35], ['23 Nov', 44], ['30 Nov', 52], ['7 Dec', 49], ['14 Dec', 63]];
  return { title: 'Overview', html: `<div class="wrap page"><h1 style="margin-bottom:28px">${open ? plural(open, 'thing') + ' to decide today' : 'Nothing left to decide'}</h1><div class="grid">
    ${state.jobs.map((j, i) => `<section class="s4 block c-${j.color}" style="display:flex;flex-direction:column;gap:10px;min-height:230px"><h2 style="font-size:26px">${j.what}</h2><p>${j.why}</p><div style="margin-top:auto">${j.done ? `<strong>${j.after}</strong>` : `<button class="btn" data-do="job" data-id="${i}">${j.act}</button>`}</div></section>`).join('')}
    <section class="s8"><h2 style="margin:18px 0">New students each week</h2><div class="chart" role="img" aria-label="New students each week: ${weeks.map(([d, n]) => d + ' ' + n).join(', ')}">${weeks.map(([d, n], i) => `<div style="--i:${i}" title="Week of ${d}: ${n}">${n}<i style="height:${Math.round(n * 2.9)}px"></i></div>`).join('')}</div><div class="axis" aria-hidden="true">${weeks.map(([d]) => `<span>${d}</span>`).join('')}</div></section>
    <section class="s4 block plain"><h2>This month</h2><dl class="stack" style="margin-top:18px"><div><dt>Active students</dt><dd class="big" style="font-size:44px">${counted(412)}</dd></div><div><dt>Received</dt><dd class="big" style="font-size:44px">${counted(received(), '₹')}</dd></div><div><dt>Certificates given</dt><dd class="big" style="font-size:44px">${counted(38)}</dd></div></dl></section></div></div>` };
};

pages.people = () => ({ title: 'People', html: `<div class="wrap page"><div class="row between head"><h1>People</h1><div class="row"><button class="btn line" data-do="panel" data-id="csv">Import a CSV</button><button class="btn yellow" data-do="panel" data-id="invite">Invite someone</button></div></div>
  ${state.panel === 'invite' ? `<form class="block c-sky row end" data-submit="invite" style="margin-bottom:28px;gap:16px"><div style="flex:2 1 220px"><label for="i-name">Name</label><input class="field" id="i-name" name="name"></div><div style="flex:2 1 220px"><label for="i-email">Email</label><input class="field" id="i-email" name="email" type="email"></div><div style="flex:1 1 150px"><label for="i-role">Role</label><select class="field" id="i-role" name="role"><option>Student</option><option>Instructor</option><option>Admin</option></select></div><button class="btn">Send invite</button><button type="button" class="btn line" data-do="panel" data-id="">Cancel</button><p class="bad" id="form-error" role="alert" style="flex-basis:100%"></p></form>` : ''}
  ${state.panel === 'csv' ? csvPanel() : ''}
  <div class="row between end" style="margin-bottom:18px"><div class="chips" role="group" aria-label="Role">${['Everyone', 'Student', 'Instructor', 'Admin'].map((r) => `<button class="chip" data-do="peopleRole" data-id="${r}" ${pressed(state.peopleRole === r)}>${r === 'Everyone' ? r : r + 's'}</button>`).join('')}</div><div style="flex:0 1 320px"><label for="peoplesearch">Search by name or email</label><input class="field" id="peoplesearch" type="search" data-type="peopleSearch" value="${esc(state.peopleSearch)}"></div></div><div id="list">${peopleList()}</div></div>` });

function peopleList() {
  const q = state.peopleSearch.trim().toLowerCase();
  const found = state.people.filter((p) => (state.peopleRole === 'Everyone' || p.role === state.peopleRole) && (p.name + ' ' + p.email).toLowerCase().includes(q));
  if (!found.length) return '<div class="block plain"><h3>Nobody matches</h3><p>Clear the search or choose Everyone.</p></div>';
  return `<div class="scroll"><table style="min-width:820px"><thead><tr><th scope="col" style="width:30%">Name</th><th scope="col">Role</th><th scope="col">Batch</th><th scope="col">Last seen</th><th scope="col">Access</th></tr></thead><tbody>${found.map((p) => `<tr class="${p.fresh ? 'fresh' : ''}"><th scope="row">${esc(p.name)}<br><span class="soft" style="font-weight:400">${esc(p.email)}</span></th><td>${p.role}</td><td>${esc(p.batch) || '<span class="soft">None</span>'}</td><td>${p.seen}</td><td><button class="toggle" data-do="access" data-id="${esc(p.email)}" ${pressed(p.active)} aria-label="Access for ${esc(p.name)}"><i aria-hidden="true"></i>${p.active ? 'Active' : 'Paused'}</button></td></tr>`).join('')}</tbody></table></div><p class="soft" style="margin-top:14px">Showing ${found.length} of ${state.people.length}</p>`;
}

function readCsv() {
  const seen = new Set(state.people.map((p) => p.email.toLowerCase()));
  return state.csv.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !/^name\s*,\s*email$/i.test(l)).map((line) => {
    const [name = '', email = ''] = line.split(',').map((x) => x.trim().replace(/^"|"$/g, ''));
    let problem = '';
    if (!name) problem = 'Name is missing';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problem = 'Email is not complete';
    else if (seen.has(email.toLowerCase())) problem = 'Already on Growmindz';
    if (!problem) seen.add(email.toLowerCase());
    return { name, email, problem };
  });
}
function csvPanel() {
  const rows = readCsv(), good = rows.filter((r) => !r.problem).length;
  return `<section class="block c-sky" style="margin-bottom:28px"><h2>Import students</h2><p style="margin:6px 0 18px">One student on each line: name, then email.</p><div class="grid"><div class="s5 stack" style="align-content:start"><div><label for="csv">Paste the list</label><textarea class="field code" id="csv" rows="7" data-change="csv">${esc(state.csv)}</textarea></div><div><label for="csvfile">Or choose a CSV file</label><input id="csvfile" type="file" accept=".csv,text/csv" data-change="csvfile"></div><div><label for="csvbatch">Add them to</label><select class="field" id="csvbatch">${state.batches.map((b) => `<option>${esc(b.name)}</option>`).join('')}</select></div></div>
    <div class="s7"><div class="scroll" style="background:#fff;border-radius:8px"><table style="min-width:480px"><thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Result</th></tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${esc(r.name) || '<br>'}</th><td>${esc(r.email)}</td><td>${r.problem ? `<span class="bad">${r.problem}</span>` : 'Ready'}</td></tr>`).join('')}</tbody></table></div><div class="row" style="margin-top:16px"><button class="btn" data-do="importCsv" ${good ? '' : 'disabled'}>Import ${plural(good, 'student')}</button><button class="btn line" data-do="panel" data-id="">Cancel</button></div></div></div></section>`;
}

pages.batches = () => ({ title: 'Batches', html: `<div class="wrap page"><div class="row between head"><h1>Batches</h1><button class="btn yellow" data-do="panel" data-id="batch">Create a batch</button></div>
  ${state.panel === 'batch' ? `<form class="block c-sky" data-submit="batch" style="margin-bottom:28px"><div class="grid"><div class="s4"><label for="b-name">Batch name</label><input class="field" id="b-name" name="name" placeholder="React, weekend"></div><div class="s4"><label for="b-course">Course</label><select class="field" id="b-course" name="course">${courses.map((c) => `<option value="${c.id}">${c.title}</option>`).join('')}</select></div><div class="s4"><label for="b-teacher">Instructor</label><select class="field" id="b-teacher" name="teacher"><option>Arun Prakash</option><option>Meena Ravi</option></select></div><div class="s4"><label for="b-start">First day</label><input class="field" id="b-start" name="start" type="date" value="2027-01-18"></div><div class="s4"><label for="b-seats">Seats</label><input class="field" id="b-seats" name="seats" type="number" min="1" max="200" value="25"></div></div><p class="bad" id="form-error" role="alert"></p><div class="row" style="margin-top:14px"><button class="btn">Create batch</button><button type="button" class="btn line" data-do="panel" data-id="">Cancel</button></div></form>` : ''}
  <div class="grid">${state.batches.map((b) => { const c = courseById(b.course); return `<article class="s4 block c-${goalOf(c).color}" style="display:flex;flex-direction:column;gap:14px"><h2>${esc(b.name)}</h2><dl class="facts"><dt>Course</dt><dd>${c.title}</dd><dt>Instructor</dt><dd>${b.teacher}</dd><dt>${b.start <= '2026-12-22' ? 'Started' : 'Starts'}</dt><dd>${day(b.start)}</dd></dl><div style="margin-top:auto"><div class="row between" style="margin-bottom:8px"><strong>${b.taken} of ${b.seats} seats taken</strong></div><div class="meter" style="background:rgb(255 255 255 / 0.45)"><i style="width:${Math.round((b.taken / b.seats) * 100)}%"></i></div></div></article>`; }).join('')}</div></div>` });

// ---------- What each button does ----------
const goTo = (page) => (location.hash = '#/' + page);
const enter = (role, name) => { state.role = role; state.user = name; };
const actions = {
  goal: (id) => { state.goal = id; render(true); },
  seeGoal: (id) => { state.goalFilter = id; state.search = ''; state.level = 'All levels'; goTo('courses'); },
  goalFilter: (id) => { state.goalFilter = id; render(true); },
  clearCourses: () => { state.goalFilter = 'all'; state.level = 'All levels'; state.search = ''; render(true); },
  enter: (role) => { enter(role, { student: 'Nila Sekar', instructor: 'Arun Prakash', admin: 'Divya Menon' }[role]); goTo(homeOf[role]); },
  payment: (id) => { state.payment = id; render(true); },
  module: (id) => { state.module = Number(id); render(true); },
  tab: (id) => { state.tab = id; render(true); },
  jump: (id) => { state.at = Number(id); render(true); },
  play: () => { state.playing = !state.playing; render(true); },
  lessonDone: () => { state.lessonDone = !state.lessonDone; render(true); },
  startTest: (kind) => { state.test = { kind, at: 0, picks: {}, over: false, left: tests[kind].minutes * 60 }; if (kind === 'final') state.attempts--; render(); },
  pick: (id) => { state.test.picks[state.test.at] = Number(id); render(true); },
  goQuestion: (id) => {
    const side = Number(id) > state.test.at ? 1 : -1;
    state.test.at = Number(id); render(true);
    if (!calm()) $('#question').animate([{ transform: `translateX(${side * 90}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' });
  },
  finishTest: () => {
    const run = state.test, t = tests[run.kind];
    run.over = true;
    if (t.questions.filter((q, i) => run.picks[i] === q.answer).length >= t.pass) state[run.kind === 'final' ? 'finalPassed' : 'quizPassed'] = state.party = true;
    render();
  },
  closeTest: () => { state.test = null; render(); },
  problemLevel: (id) => { state.problemLevel = id; render(true); },
  random: () => { const open = problems.filter((p) => !state.solved.includes(p.id)), list = open.length ? open : problems; goTo('problem/' + list[Math.floor(Math.random() * list.length)].id); },
  resetCode: (id) => { delete state.code[id]; $('#code').value = starter(problems.find((p) => p.id === id)); $('#results').innerHTML = ''; },
  run: async (id) => {
    const p = problems.find((x) => x.id === id), button = $('[data-do="run"]');
    button.innerHTML = '<span class="spin" aria-hidden="true"></span>Running';
    const out = await runCode($('#code').value, p.tests);
    button.textContent = 'Run code';
    if (!$('#results')) return;
    if (out.error) { $('#results').innerHTML = `<div class="results"><p class="fail">The code did not run</p><p>${esc(out.error)}</p></div>`; return; }
    const passed = out.results.every((r) => r.ok), first = !state.solved.includes(id);
    const lines = out.results.map((r, i) => (i < 2 ? `<li style="--i:${i}"><span class="${r.ok ? 'pass' : 'fail'}">${r.ok ? 'Pass' : 'Not yet'}</span><span class="code">solve(${esc(p.tests[i][0].map((a) => JSON.stringify(a)).join(', '))}) gave ${esc(r.got)}</span></li>` : `<li style="--i:${i}"><span class="${r.ok ? 'pass' : 'fail'}">${r.ok ? 'Pass' : 'Not yet'}</span><span>Hidden test ${i - 1}</span></li>`)).join('');
    let message = '';
    if (passed) {
      message = 'All tests pass.';
      if (state.role === 'student') {
        if (first) { state.solved.push(id); state.points += p.points; message += ` You earned ${p.points} points.`; }
        if (!state.today) { state.today = true; state.streak++; message += ` That makes ${state.streak} days in a row.`; }
      } else if (state.role === 'public') message += ' Create an account to keep your points.';
    }
    $('#results').innerHTML = `<div class="results"><ul>${lines}</ul>${message ? `<p style="--i:4;padding-top:12px;font-weight:700;font-size:19px">${message}</p>` : ''}</div>`;
    if (passed) setTimeout(() => burst($('[data-do="run"]')), 450);
  },
  unsend: () => { state.submission = null; render(true); },
  showName: () => { state.showName = !state.showName; render(true); },
  print: () => window.print(),
  nudge: (name) => toast('Reminder sent to ' + name),
  demo: () => toast('This opens the file picker in the real site'),
  sendCourse: () => { state.courseSent = !state.courseSent; render(true); toast(state.courseSent ? 'Sent for review' : 'Back in your drafts'); },
  lesson: (id) => { state.lesson = Number(id); render(true); },
  addLesson: (id) => { state.lessons.push({ id: state.nextId, module: Number(id), title: 'New lesson', kind: 'Video' }); state.lesson = state.nextId++; render(true); $('#ltitle').select(); },
  moveUp: (id) => {
    const list = state.lessons, i = list.findIndex((l) => l.id === Number(id));
    let above = i - 1;
    while (above >= 0 && list[above].module !== list[i].module) above--;
    if (above >= 0) { [list[above], list[i]] = [list[i], list[above]]; glide(() => show(true)); }
  },
  kind: (id) => { state.lessons.find((l) => l.id === state.lesson).kind = id; render(true); },
  openWork: (id) => { state.marking = Number(id); render(true); },
  score: (id) => { const [i, p] = id.split('-').map(Number); state.work[state.marking].marks[i] = p; render(true); },
  sendMarks: () => {
    const w = state.work[state.marking]; w.done = true; toast('Marks sent to ' + w.name.split(' ')[0]);
    const next = state.work.findIndex((x) => !x.done); if (next >= 0) state.marking = next; render(true);
  },
  job: (id) => {
    state.jobs[id].done = true;
    if (id === '2') state.batches.push({ name: 'Python, evening 2', course: 'python', teacher: 'Meena Ravi', start: '2027-01-18', seats: 25, taken: 0 });
    render(true);
  },
  panel: (id) => { state.panel = id; render(true); const first = $('#app form input, #csv'); if (id && first) first.focus(); },
  payFilter: (id) => { state.payFilter = id; render(true); },
  openPay: (id) => drawer(state.payments.find((t) => t.id === id)),
  closeDrawer: () => $('#drawer').close(),
  payAct: (what) => {
    const [act, id] = what.split(' '), t = state.payments.find((x) => x.id === id);
    if (act === 'ask') return drawer(t, true);
    if (act === 'paid') t.status = 'Paid';
    if (act === 'refund') t.status = 'Refunded';
    $('#drawer').close(); t.fresh = act !== 'link'; render(true);
    toast({ paid: rupees(t.amount) + ' received from ' + t.who, refund: 'Refund sent to ' + t.who, link: 'Payment link sent to ' + t.who }[act]);
  },
  exportPay: () => {
    const rows = [['Number', 'Name', 'Course', 'Date', 'Method', 'Status', 'Amount'], ...foundPayments().map((t) => [t.id, t.who, courseById(t.course).title, t.date, t.way, t.status, t.amount])];
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' }));
    link.download = 'growmindz-payments.csv'; link.click(); toast(plural(rows.length - 1, 'payment') + ' downloaded');
  },
  peopleRole: (id) => { state.peopleRole = id; render(true); },
  access: (id) => { const p = state.people.find((x) => x.email === id); p.active = !p.active; render(true); },
  importCsv: () => {
    const good = readCsv().filter((r) => !r.problem), batch = $('#csvbatch').value;
    state.people = [...good.map((r) => ({ name: r.name, email: r.email, role: 'Student', batch, seen: 'Invite sent', active: true, fresh: true })), ...state.people];
    const b = state.batches.find((x) => x.name === batch); b.taken = Math.min(b.seats, b.taken + good.length);
    state.panel = ''; render(true); toast(plural(good.length, 'student') + ' imported');
  }
};

// Typing in a box
const typing = {
  search: (v) => { state.search = v; $('#list').innerHTML = courseList(); },
  problemSearch: (v) => { state.problemSearch = v; $('#list').innerHTML = problemList(); },
  paySearch: (v) => { state.paySearch = v; $('#list').innerHTML = payList(); },
  peopleSearch: (v) => { state.peopleSearch = v; $('#list').innerHTML = peopleList(); },
  seek: (v) => { state.at = Number(v); showTime(); },
  code: (v, el) => { state.code[el.dataset.id] = v; },
  feedback: (v) => { state.work[state.marking].feedback = v; },
  lessonTitle: (v) => { state.lessons.find((l) => l.id === state.lesson).title = v; $(`[data-do="lesson"][data-id="${state.lesson}"] span`).textContent = v; $(`[data-do="moveUp"][data-id="${state.lesson}"]`).setAttribute('aria-label', 'Move ' + v + ' up'); }
};
// Choosing from a list or picking a file
const changing = {
  level: (el) => { state.level = el.value; render(true); },
  file: (el) => { $('#file-name').textContent = el.files[0] ? el.files[0].name : 'Choose a file'; },
  csv: (el) => { state.csv = el.value; render(true); },
  csvfile: async (el) => { if (el.files[0]) { state.csv = await el.files[0].text(); render(true); } }
};
// Sending a form
const submitting = {
  signup: (f, id) => {
    const name = f.name.value.trim(), email = f.email.value.trim();
    const problem = !name ? 'Type your full name.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Type a complete email, like name@example.com.' : f.pass.value.length < 8 ? 'Use at least 8 characters in the password.' : '';
    if (problem) { $('#form-error').textContent = problem; return; }
    enter('student', name); goTo(id ? 'pay/' + id : 'courses');
  },
  signin: () => actions.enter('student'),
  pay: (f, id) => {
    if (state.paying) return;
    const desk = state.payment === 'At the institute';
    state.paying = true; render(true);
    setTimeout(() => {
      state.paying = false;
      if (!location.hash.startsWith('#/pay/')) return;
      state.receipt = { id: 'GM-P-' + state.nextPayment++, who: state.user, course: id, amount: courseById(id).price, way: state.payment, date: '2026-12-22', status: desk ? 'Waiting' : 'Paid', fresh: true };
      state.payments.unshift(state.receipt); state.party = !desk; render();
    }, desk ? 500 : 1500);
  },
  verify: (f) => {
    const n = f.cert.value.trim().toUpperCase(), known = { 'GM-2026-0148': 'HTML and CSS' }; if (state.finalPassed) known['GM-2026-0149'] = 'Full Stack with React and Node';
    $('#verify-result').innerHTML = known[n] ? `<div class="block c-green"><h2>This certificate is real</h2><p style="margin-top:8px;font-size:19px">${esc(n === 'GM-2026-0149' ? state.user : 'Nila Sekar')} completed ${known[n]}.</p></div>` : `<div class="block c-pink"><h2>${n ? 'No certificate has that number' : 'Type a number first'}</h2><p style="margin-top:8px">It looks like GM-2026-0148. Check each digit and try again.</p></div>`;
  },
  note: (f) => { const text = f.note.value.trim(); if (!text) return; state.notes = [...state.notes, { at: state.at, text }].sort((a, b) => a.at - b.at); f.note.value = ''; render(true); $('#note').focus(); },
  assignment: (f) => {
    const file = $('#file').files[0], link = f.link.value.trim();
    if (!file && !link) { $('#form-error').textContent = 'Choose a file or paste a link first.'; return; }
    state.submission = { file: file ? file.name : link, note: f.note.value.trim() }; state.party = true; render();
  },
  invite: (f) => {
    const name = f.name.value.trim(), email = f.email.value.trim();
    const problem = !name ? 'Type a name.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'Type a complete email.' : state.people.some((p) => p.email.toLowerCase() === email.toLowerCase()) ? 'That email is already on Growmindz.' : '';
    if (problem) { $('#form-error').textContent = problem; return; }
    state.people.unshift({ name, email, role: f.role.value, batch: '', seen: 'Invite sent', active: true, fresh: true }); state.panel = ''; render(true); toast('Invite sent to ' + name);
  },
  batch: (f) => {
    if (!f.name.value.trim() || !f.start.value || !(Number(f.seats.value) > 0)) { $('#form-error').textContent = 'Fill in the name, first day and seats.'; return; }
    state.batches.unshift({ name: f.name.value.trim(), course: f.course.value, teacher: f.teacher.value, start: f.start.value, seats: Number(f.seats.value), taken: 0 }); state.panel = ''; render(true); toast('Batch created');
  }
};

document.addEventListener('click', (e) => {
  if (e.target.id === 'drawer') return e.target.close(); // a click outside the panel
  const inPage = e.target.closest('a[href="#modules"]');
  if (inPage) { e.preventDefault(); $('#modules').scrollIntoView(); return; }
  const el = e.target.closest('[data-do]');
  if (el && !el.disabled) actions[el.dataset.do](el.dataset.id);
});
document.addEventListener('input', (e) => {
  const form = e.target.closest('[data-submit="signup"]');
  if (form) {
    const f = form.elements, good = [f.name.value.trim().length > 1, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim()), f.pass.value.length >= 8];
    document.querySelectorAll('.garden svg').forEach((svg, i) => svg.classList.toggle('done', good[i]));
  }
  const name = e.target.dataset.type; if (name) typing[name](e.target.value, e.target); });
document.addEventListener('change', (e) => { const name = e.target.dataset.change; if (name) changing[name](e.target); });
document.addEventListener('submit', (e) => { e.preventDefault(); submitting[e.target.dataset.submit](e.target.elements, e.target.dataset.id); });

// One clock moves the video and the test timer.
function showTime() { if ($('#time')) { $('#time').textContent = $('#note-time') ? ($('#note-time').textContent = clock(state.at)) : clock(state.at); $('#seek').value = state.at; const [, line, words] = captionAt(state.at); $('#caption').textContent = words; document.querySelectorAll('.line').forEach((l, i) => l.classList.toggle('on', i === line)); } }
setInterval(() => {
  if (state.playing && $('#time')) { state.at = Math.min(660, state.at + 1); showTime(); }
  const run = state.test;
  if (run && !run.over && tests[run.kind].minutes) { run.left--; if ($('#timer')) $('#timer').textContent = clock(run.left); if (run.left <= 0) actions.finishTest(); }
}, 1000);

// ---------- Show the page named in the address ----------
const onlyFor = { dashboard: 'student', lesson: 'student', quiz: 'student', final: 'student', assignment: 'student', leaderboard: 'student', certificates: 'student', pay: 'student', teach: 'instructor', builder: 'instructor', grading: 'instructor', overview: 'admin', people: 'admin', batches: 'admin' };
function route() {
  const [name, id] = location.hash.replace(/^#\/?/, '').split('/');
  return pages[name] ? [name, id] : ['home'];
}
// Puts the page on screen. With stay, the page updates in place.
function show(stay) {
  const [name, id] = route();
  if (['signin', 'signup', 'home'].includes(name)) enter('public', '');
  if (name === 'payments' && !['admin', 'student'].includes(state.role)) enter('student', 'Nila Sekar');
  if (onlyFor[name] && state.role !== onlyFor[name]) enter(onlyFor[name], { student: 'Nila Sekar', instructor: 'Arun Prakash', admin: 'Divya Menon' }[onlyFor[name]]);
  const page = pages[name](id), next = document.createElement('div');
  document.title = page.title + ' | Growmindz';
  next.innerHTML = topBar(name) + `<main id="main" class="enter" tabindex="-1">${page.html}</main>`;
  if (stay) morphChildren($('#app'), next);
  else {
    $('#app').replaceChildren(...next.childNodes);
    window.scrollTo({ top: 0, behavior: 'instant' });
    $('#main').focus({ preventScroll: true });
    afterPage(name);
  }
  [...state.people, ...state.payments].forEach((x) => delete x.fresh);
  const tab = $('.top nav [aria-current]');
  if (tab) tab.parentNode.scrollLeft = tab.offsetLeft - 60;
}

let last = [];
const coverOf = (id) => $(`.course[href="#/course/${id}"] .cover`);
function render(stay) {
  if (stay) return show(true);
  const now = route(), role = state.role, from = last;
  last = now;
  // The course cover becomes the top of the course page, and goes back again.
  if (now[0] === 'course' && coverOf(now[1])) coverOf(now[1]).style.viewTransitionName = 'cover';
  let card;
  glide(() => {
    show();
    if (state.role !== role) root.dataset.move = 'grow';
    card = from[0] === 'course' && now[0] !== 'course' && coverOf(from[1]);
    if (card) card.style.viewTransitionName = 'cover';
  }, 'page').then(() => { if (card) card.style.viewTransitionName = ''; });
}
window.addEventListener('hashchange', () => { state.panel = ''; state.receipt = null; if ($('#drawer').open) $('#drawer').close(); state.playing = false; if (state.test && state.test.over) state.test = null; render(); });
last = route();
show();
