const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EMAIL = 'bghajiga@gmail.com';
const WHATSAPP = 'https://wa.me/2347035319985?text=Hi%20Benjamin%2C%20I%20saw%20your%20portfolio%20and%20';

/* ---------- Loader: a short deployment log, once per visit ---------- */
const bar = $('#progress');
function finishBar() {
  bar.classList.replace('run', 'end');
  setTimeout(() => bar.classList.remove('end'), 600);
}
if (root.classList.contains('booting')) {
  const lines = ['Loading projects', 'Loading film', 'Ready to view'];
  const start = performance.now();
  const boot = $('.boot');
  requestAnimationFrame(() => bar.classList.add('run'));
  const clock = setInterval(() => {
    $('#boot-time').textContent = ((performance.now() - start) / 1000).toFixed(1) + 's';
  }, 100);
  lines.forEach((text, i) => setTimeout(() => {
    const li = document.createElement('li');
    li.textContent = text;
    $('#boot-log').append(li);
  }, 120 + i * 280));
  setTimeout(() => {
    clearInterval(clock);
    $('#boot-status').textContent = 'Ready';
    $('.boot .dot').className = 'dot ready';
    finishBar();
  }, 850);
  setTimeout(() => {
    boot.classList.add('leaving');
    root.classList.remove('booting');
    try { sessionStorage.setItem('booted', '1'); } catch {}
    setTimeout(() => boot.classList.remove('leaving'), 400);
  }, 1200);
}

/* ---------- Theme ---------- */
function setTheme(theme, save) {
  root.dataset.theme = theme;
  $('meta[name="theme-color"]').content = theme === 'dark' ? '#000000' : '#ffffff';
  $$('[data-theme-set]').forEach(b => b.setAttribute('aria-pressed', b.dataset.themeSet === theme));
  if (save) try { localStorage.setItem('theme', theme); } catch {}
  dispatchEvent(new Event('themechange'));
}
$$('[data-theme-set]').forEach(b => b.addEventListener('click', () => setTheme(b.dataset.themeSet, true)));

/* ---------- Nav border and sliding highlights ---------- */
const nav = $('.nav');
const onScroll = () => nav.classList.toggle('stuck', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

function slidingPill(box, rest) {
  const pill = $('.pill', box);
  const to = el => {
    if (!el) { pill.style.opacity = 0; return; }
    pill.style.width = el.offsetWidth + 'px';
    pill.style.transform = `translateX(${el.offsetLeft}px)`;
    pill.style.opacity = 1;
  };
  $$('a, button', box).forEach(el => {
    el.addEventListener('pointerenter', () => to(el));
    el.addEventListener('focus', () => to(el));
    el.addEventListener('blur', () => to(rest()));
  });
  box.addEventListener('pointerleave', () => to(rest()));
  addEventListener('resize', () => to(rest()));
  document.fonts.ready.then(() => to(rest()));
}
slidingPill($('#links'), () => null);
slidingPill($('#tabs'), () => $('[aria-pressed="true"]', $('#tabs')));

/* ---------- Project filter ---------- */
const cards = $$('.card');
function filter(type) {
  $$('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === type));
  $('#tabs').dispatchEvent(new Event('pointerleave')); // moves the highlight
  const apply = () => cards.forEach(c => { c.hidden = type !== 'all' && !c.dataset.t.split(' ').includes(type); });
  if (document.startViewTransition && !calm) document.startViewTransition(apply); else apply();
}
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) filter(b.dataset.f); });

/* Go to a section or project. Clears the filter first if it hides the target. */
function goTo(hash) {
  const el = $(hash);
  if (!el) return;
  if (el.hidden) {
    cards.forEach(c => { c.hidden = false; });
    $$('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === 'all'));
    $('#tabs').dispatchEvent(new Event('pointerleave'));
  }
  history.pushState(null, '', hash);
  el.scrollIntoView();
}

/* ---------- Image skeletons ---------- */
$$('.shot img').forEach(img => {
  if (img.complete && img.naturalWidth) return;
  const box = img.parentElement;
  box.classList.add('loading');
  const done = () => box.classList.remove('loading');
  img.addEventListener('load', done);
  img.addEventListener('error', done);
});

/* ---------- Film ---------- */
$$('.film').forEach(box => {
  const film = $('video', box), play = $('.play', box);
  film.controls = false;
  play.hidden = false;
  play.addEventListener('click', () => { film.controls = true; film.play().catch(() => {}); film.focus(); });
  film.addEventListener('play', () => {
    play.hidden = true;
    film.controls = true;
    $$('.film video').forEach(other => { if (other !== film) other.pause(); }); // one at a time
  });
  film.addEventListener('ended', () => { film.controls = false; film.load(); play.hidden = false; });
});

/* ---------- Toast and copy ---------- */
let toastTimer;
function toast(text) {
  const t = $('#toast');
  t.textContent = text;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 2600);
}
async function copyEmail() {
  try { await navigator.clipboard.writeText(EMAIL); toast('Email address copied'); }
  catch { toast(EMAIL); }
}
$('#copy').addEventListener('click', copyEmail);

/* ---------- Floating WhatsApp button ---------- */
new IntersectionObserver(([e]) => $('#chat').classList.toggle('away', e.isIntersecting || e.boundingClientRect.top < 0), { threshold: .3 }).observe($('#contact'));

/* ---------- Ask box: prewritten answers matched by keyword ----------
   To change an answer, edit it here. The first entry with the most matching words wins. */
const answers = [
  { k: ['dorm', 'accommodation', 'hostel', 'student housing'], a: 'Dorm is a student accommodation marketplace for Nigeria. Students search and request rooms, landlords manage listings, and admins oversee both. I built it with Next.js, TypeScript and Supabase, and it’s live.', l: [['See Dorm', '#p-dorm'], ['Open the site', 'https://dorm-orpin.vercel.app']] },
  { k: ['fillo', 'farm', 'farmer', 'farmers', 'agriculture', 'agricultural'], a: 'Fillo connects Nigerian farmers with business buyers. It’s in development, and explores blockchain-enabled payment and escrow using Stacks and Clarity.', l: [['See Fillo', '#p-fillo']] },
  { k: ['hatch', 'mentorship', 'peer'], a: 'HATCH is a peer-learning and mentorship platform for Nigerian university students. It’s in development with Next.js and Supabase.', l: [['See HATCH', '#p-hatch']] },
  { k: ['teruah', 'church', 'bible', 'rust', 'desktop'], a: 'Teruah Studio is offline-first presentation software for churches, in development with Rust and Tauri.', l: [['See Teruah Studio', '#p-teruah']] },
  { k: ['zion', 'astro', 'branding'], a: 'New Zion Branding is a live portfolio site for a branding, printing and publishing company, built with Astro.', l: [['See New Zion', '#p-zion'], ['Open the site', 'https://new-zion-branding.vercel.app']] },
  { k: ['voting', 'vote', 'votes', 'election'], a: 'It’s a voting smart contract for Ethereum, written in Solidity with Hardhat. The owner adds proposals, each wallet gets one vote, and anyone can check the leading proposal.', l: [['See the voting system', '#p-voting'], ['View code', 'https://github.com/Razzvany/Voting-system']] },
  { k: ['web3', 'blockchain', 'crypto', 'smart contract', 'solidity', 'clarity', 'stacks', 'algorand', 'dapp', 'dapps', 'arc'], a: 'Yes. I build dApp interfaces and integrate smart contracts. I’ve worked with Arc, Stacks, Clarity and Algorand, and I know Solidity basics. I’ve built a voting contract in Solidity, and Fillo explores blockchain-enabled payment and escrow.', l: [['See Web3 work', '#work', 'web3']] },
  { k: ['video', 'videos', 'film', 'edit', 'editing', 'editor', 'motion', 'animation', 'motion design', 'sandlip', 'ad', 'govforge', 'moniepoint', 'techx'], a: 'I’ve edited video for Sandlip Oasis Hub since 2023, and I cut in Premiere Pro, DaVinci Resolve and After Effects. On this page you can watch the hub promo, plus motion design for GovForge, Tech’X and New Zion, and pieces on Supabase and Moniepoint.', l: [['See video and motion', '#work', 'video']] },
  { k: ['stack', 'tools', 'skill', 'skills', 'technologies', 'tech', 'react', 'next', 'next.js', 'supabase', 'typescript', 'backend', 'frontend', 'go', 'golang', 'tauri', 'tailwind'], a: 'For most web products I use Next.js, TypeScript, Tailwind CSS and Supabase with PostgreSQL. I’ve also used Go, Astro, and Rust with Tauri. For video I use Premiere Pro, DaVinci Resolve and After Effects.', l: [['All skills', '#skills']] },
  { k: ['school', 'study', 'degree', 'university', 'education', 'certificate', 'certificates', 'qualification', 'qualifications'], a: 'I’m studying for a BSc in Software Engineering at Federal University Wukari. I also have a UNICEF Certificate of Entrepreneurship.', l: [['Education', '#about']] },
  { k: ['award', 'awards', 'achievement', 'achievements', 'leadership', 'hackathon', 'win', 'won', 'community', 'origin', 'focsa'], a: 'I won the Model and I Hackathon in 2025 as a core developer and creative lead. I’m also a Supabase community representative and I founded Origin, a student tech community.', l: [['Achievements', '#achievements'], ['Community', '#community']] },
  { k: ['experience', 'job', 'jobs', 'work history', 'intern', 'cv', 'resume'], a: 'Since 2023 I’ve edited video for Sandlip Oasis Hub and freelanced as a full-stack and Web3 developer. I’ve also interned in ICT at Federal University Wukari and in motion design at Sandlip Digital Consulting.', l: [['Experience', '#experience']] },
  { k: ['hire', 'contact', 'whatsapp', 'phone', 'number', 'call', 'chat', 'email', 'available', 'price', 'cost', 'rate', 'rates', 'reach', 'freelance'], a: 'Tell me what you’re making and when you need it, and we can talk through scope and price. You can reach me by email or WhatsApp.', l: [['Email me', 'mailto:' + EMAIL], ['WhatsApp me', WHATSAPP]] },
  { k: ['who', 'yourself', 'about you', 'name', 'where', 'nigeria', 'hello', 'hi', 'hey'], a: 'I’m Benjamin Ghajiga, a full-stack and Web3 developer, video editor and motion designer in Nigeria.', l: [['About me', '#about']] },
  { k: ['built', 'build', 'project', 'projects', 'made', 'portfolio', 'work'], a: 'Dorm, a student accommodation marketplace, and the New Zion Branding site are both live. Fillo, HATCH and Teruah Studio are in development. I’ve also built a voting smart contract in Solidity.', l: [['See all work', '#work', 'all']] },
];
const fallback = { a: 'I don’t have a written answer for that one. Try a project name, my stack, video work or education, or message me and I’ll answer it myself.', l: [['Email me', 'mailto:' + EMAIL], ['WhatsApp me', WHATSAPP]] };

function findAnswer(q) {
  const text = ' ' + q.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9.]+/g, ' ').replace(/\.( |$)/g, ' ').trim() + ' ';
  let best = fallback, top = 0;
  for (const item of answers) {
    const score = item.k.filter(k => text.includes(' ' + k + ' ')).length;
    if (score > top) { top = score; best = item; }
  }
  return best;
}

let streamTimer, energy = 0;
function ask(q) {
  q = q.trim();
  if (!q) return $('#q').focus();
  clearInterval(streamTimer);
  const { a, l } = findAnswer(q);
  const reply = $('#reply'), links = $('#reply-links');
  $('#answer').hidden = false;
  $('#you').textContent = q;
  $('#reply-sr').textContent = a;
  links.replaceChildren();
  reply.textContent = '';
  const done = () => {
    clearInterval(streamTimer);
    reply.textContent = a;
    reply.classList.remove('busy');
    links.replaceChildren(...l.map(([label, href, type]) => {
      const el = document.createElement('a');
      el.textContent = label;
      el.href = href;
      if (href.startsWith('http')) { el.target = '_blank'; el.rel = 'noopener'; }
      if (href.startsWith('#')) el.addEventListener('click', e => { e.preventDefault(); if (type) filter(type); goTo(href); });
      return el;
    }));
  };
  if (calm) return done();
  reply.classList.add('busy');
  energy = 1;
  const words = a.split(' ');
  let i = 0;
  streamTimer = setInterval(() => {
    if (i >= words.length) return done();
    reply.textContent += (i ? ' ' : '') + words[i++];
  }, 38);
}
$('#ask').addEventListener('submit', e => { e.preventDefault(); ask($('#q').value); $('#q').value = ''; });
$('#chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) ask(b.textContent); });

/* ---------- Command menu ---------- */
const menu = $('#menu'), menuQ = $('#menu-q'), menuList = $('#menu-list');
const commands = [
  ...$$('.card').map(c => ({ t: $('h3', c).textContent, h: 'Project', run: () => goTo('#' + c.id) })),
  ...['Work', 'Experience', 'Community', 'Achievements', 'Skills', 'About', 'Contact'].map(t => ({ t, h: 'Section', run: () => goTo('#' + t.toLowerCase()) })),
  { t: 'Email me', h: 'Contact', run: () => { location.href = 'mailto:' + EMAIL; } },
  { t: 'WhatsApp me', h: 'Contact', run: () => open(WHATSAPP, '_blank', 'noopener') },
  { t: 'Copy email address', h: 'Action', run: copyEmail },
  { t: 'Switch theme', h: 'Action', run: () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true) },
  { t: 'Open GitHub', h: 'Link', run: () => open('https://github.com/Razzvany', '_blank', 'noopener') },
];
let shown = [], active = 0;
function select(i) {
  active = i;
  [...menuList.children].forEach((li, n) => { if (shown.length) li.setAttribute('aria-selected', n === i); });
  const li = menuList.children[i];
  if (shown.length) { menuQ.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({ block: 'nearest', behavior: 'instant' }); }
  else menuQ.removeAttribute('aria-activedescendant');
}
function renderMenu() {
  const q = menuQ.value.trim().toLowerCase();
  shown = commands.filter(c => (c.t + ' ' + c.h).toLowerCase().includes(q));
  menuList.replaceChildren(...shown.map((c, i) => {
    const li = document.createElement('li'), hint = document.createElement('span');
    li.id = 'cmd-' + i;
    li.setAttribute('role', 'option');
    hint.textContent = c.h;
    li.append(c.t, hint);
    li.addEventListener('pointermove', () => { if (active !== i) select(i); });
    li.addEventListener('click', () => run(i));
    return li;
  }));
  if (!shown.length) {
    const li = document.createElement('li');
    li.className = 'none';
    li.textContent = 'No matches. Try a project name or “theme”.';
    menuList.append(li);
  }
  select(0);
}
function run(i) { const c = shown[i]; if (!c) return; menu.close(); c.run(); }
function openMenu() { if (menu.open) return; menuQ.value = ''; menu.showModal(); renderMenu(); menuQ.focus(); }
$('#open-menu').addEventListener('click', openMenu);
menuQ.addEventListener('input', renderMenu);
menuQ.addEventListener('keydown', e => {
  if (!shown.length) return;
  if (e.key === 'ArrowDown') { e.preventDefault(); select((active + 1) % shown.length); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); select((active - 1 + shown.length) % shown.length); }
  else if (e.key === 'Enter') { e.preventDefault(); run(active); }
});
menu.addEventListener('click', e => { if (e.target === menu) menu.close(); });
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); menu.open ? menu.close() : openMenu(); }
});
if (/Mac|iPhone|iPad/.test(navigator.platform)) $('#kbd').textContent = '⌘ K';

/* ---------- Hero dot field: drifts slowly, brightens near the pointer and while answering ---------- */
const canvas = $('#dots'), ctx = canvas.getContext('2d');
const GAP = 26;
let W = 0, H = 0, ink = '#fff', mx = -999, my = -999, visible = true, last = 0, frame = 0;
function size() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = canvas.clientWidth; H = canvas.clientHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  draw(performance.now());
}
function draw(t) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = ink;
  const s = t / 1000;
  for (let y = GAP / 2; y < H; y += GAP) {
    for (let x = GAP / 2; x < W; x += GAP) {
      const wave = Math.sin(x * .008 + s * .5) * Math.cos(y * .011 - s * .35);
      const near = Math.max(0, 1 - Math.hypot(x - mx, y - my) / 170);
      const side = Math.min(1, .25 + Math.max(0, Math.abs(x - W / 2) - 300) / 160); // dimmer behind the text
      const alpha = (.16 + Math.max(0, wave) * (.5 + energy * .35) + near * .5) * side;
      const r = 1.4 + near * 1.2;
      ctx.globalAlpha = Math.min(alpha, .8);
      ctx.fillRect(x - r / 2, y - r / 2, r, r);
    }
  }
  ctx.globalAlpha = 1;
}
function loop(t) {
  frame = 0;
  if (!visible || document.hidden) return;
  if (t - last > 32) { last = t; energy *= .985; draw(t); }
  frame = requestAnimationFrame(loop);
}
const wake = () => { if (!calm && !frame) frame = requestAnimationFrame(loop); };
addEventListener('themechange', () => { ink = getComputedStyle(root).getPropertyValue('--fg').trim(); draw(performance.now()); });
$('.hero').addEventListener('pointermove', e => { const b = canvas.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; });
$('.hero').addEventListener('pointerleave', () => { mx = my = -999; });
new ResizeObserver(size).observe(canvas);
new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }).observe(canvas);
document.addEventListener('visibilitychange', wake);
setTheme(root.dataset.theme);
wake();
