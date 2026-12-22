// ==================== Motion ====================
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

// Updates the page in place, so CSS can animate from the old look to the new one.
function morph(from, to) {
  if (from.nodeType !== to.nodeType || from.nodeName !== to.nodeName) { from.replaceWith(to); return; }
  if (from.nodeType === 3) { if (from.data !== to.data) from.data = to.data; return; }
  if (from.nodeType !== 1) return;
  const seen = from.classList.contains('seen');
  for (const { name } of [...from.attributes]) if (!to.hasAttribute(name)) from.removeAttribute(name);
  for (const { name, value } of [...to.attributes]) if (from.getAttribute(name) !== value) from.setAttribute(name, value);
  if (seen) from.classList.add('seen');
  morphChildren(from, to);
  // Boxes that belong to the page state follow it. Other boxes keep what the user typed.
  if (from.matches('[data-type], [data-change]:not([type="file"])') && from.value !== to.value) from.value = to.value;
}
function morphChildren(from, to) {
  const before = [...from.childNodes], after = [...to.childNodes];
  after.forEach((node, i) => (before[i] ? morph(before[i], node) : from.append(node)));
  before.slice(after.length).forEach((node) => node.remove());
}

// Runs a change as a view transition. "still" moves only the named pieces, such as leaderboard rows.
function glide(change, move = 'still') {
  if (!document.startViewTransition || calm()) { change(); return Promise.resolve(); }
  root.dataset.move = move;
  const run = document.startViewTransition(change);
  run.ready.catch(() => {});
  return run.finished.catch(() => {});
}

// Leaves fly out when something good happens.
function burst(from) {
  if (calm()) return;
  const box = (from || document.body).getBoundingClientRect();
  const x = from ? box.left + box.width / 2 : innerWidth / 2, y = from ? box.top + box.height / 2 : innerHeight / 3;
  const colors = ['blue', 'green', 'pink', 'yellow', 'orange', 'sky'];
  for (let i = 0; i < 34; i++) {
    const bit = document.createElement('i'), angle = Math.random() * Math.PI * 2, far = 120 + Math.random() * 300, size = 12 + Math.random() * 20;
    bit.className = 'bit';
    bit.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;background:var(--${colors[i % 6]})`;
    document.body.append(bit);
    const dx = Math.cos(angle) * far, dy = Math.sin(angle) * far - 120;
    bit.animate([
      { transform: 'scale(0)' },
      { transform: `translate(${dx}px, ${dy}px) rotate(${angle * 90}deg)`, opacity: 1, offset: 0.45, easing: 'ease-in' },
      { transform: `translate(${dx * 1.15}px, ${dy + 420}px) rotate(${angle * 260}deg)`, opacity: 0 }
    ], { duration: 1300 + Math.random() * 900, easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)' }).finished.finally(() => bit.remove());
  }
}

// Numbers count up to their value.
function countUp(el) {
  const end = Number(el.dataset.count), sign = el.dataset.sign || '', start = performance.now();
  if (calm()) return;
  const step = (now) => {
    if (!el.isConnected || Number(el.dataset.count) !== end) return;
    const t = Math.min(1, (now - start) / 900);
    el.textContent = sign + Math.round(end * (1 - (1 - t) ** 3)).toLocaleString('en-IN');
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const watcher = new IntersectionObserver((items) => items.forEach((item) => {
  if (item.isIntersecting) { item.target.classList.add('seen'); watcher.unobserve(item.target); }
}), { rootMargin: '0px 0px -8% 0px' });

// Things to start after a page appears.
function afterPage(name) {
  document.querySelectorAll('[data-grow]').forEach((el) => watcher.observe(el));
  document.querySelectorAll('[data-count]').forEach(countUp);
  tellStory();
  if (name === 'leaderboard' && state.points > state.seenPoints) setTimeout(climb, calm() ? 0 : 900);
  if (state.party) { state.party = false; setTimeout(() => burst($('.party')), 350); }
}

// Leaderboard rows slide to their new places.
function climb() {
  if (!$('.podium')) return;
  const before = rank(state.seenPoints);
  glide(() => { state.seenPoints = state.points; show(true); }).then(() => { if (rank() !== before) { toast('You moved from ' + before + ' to ' + rank()); burst($('tr.me')); } });
}

// The plant on the home page grows with the scroll position.
function tellStory() {
  const story = $('.story');
  if (!story) return;
  const steps = [...story.querySelectorAll('li')], middle = innerHeight * 0.55;
  const first = steps[0].getBoundingClientRect(), last = steps[steps.length - 1].getBoundingClientRect();
  const grown = Math.max(0, Math.min(1, (middle - first.top) / (last.top + last.height / 2 - first.top)));
  const now = Math.max(0, steps.findLastIndex((s) => s.getBoundingClientRect().top < middle)), started = first.top < middle;
  story.style.setProperty('--p', Math.max(0.06, grown));
  story.className = 'story c-' + steps[now].dataset.color;
  steps.forEach((s, i) => s.classList.toggle('now', i === now));
  story.querySelectorAll('.leaf').forEach((leaf, i) => leaf.classList.toggle('on', started && i <= now));
  story.querySelector('.bloom').classList.toggle('on', grown > 0.97);
}
let waiting = false;
addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(() => { waiting = false; tellStory(); }); } }, { passive: true });

// Letters in the headline swell near the pointer, and the certificate tilts towards it.
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || calm()) return;
  const title = e.target.closest && e.target.closest('.hero');
  document.querySelectorAll('.hero h1 b').forEach((letter) => {
    if (!title) return letter.style.removeProperty('--near');
    const box = letter.getBoundingClientRect(), away = Math.hypot(e.clientX - box.left - box.width / 2, e.clientY - box.top - box.height / 2);
    letter.style.setProperty('--near', Math.max(0, 1 - away / 260).toFixed(2));
  });
  const card = e.target.closest && e.target.closest('.cert');
  document.querySelectorAll('.cert').forEach((c) => {
    const box = c.getBoundingClientRect();
    c.style.setProperty('--tx', c === card ? ((e.clientX - box.left) / box.width - 0.5).toFixed(2) : 0);
    c.style.setProperty('--ty', c === card ? ((e.clientY - box.top) / box.height - 0.5).toFixed(2) : 0);
  });
});
// A new role grows from the place that was clicked.
addEventListener('pointerdown', (e) => { root.style.setProperty('--x', e.clientX + 'px'); root.style.setProperty('--y', e.clientY + 'px'); });
