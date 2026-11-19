// Optional learner accounts. Anyone can play as a guest; signing in saves stars and course data
// (certificates, names) to the account, so they follow the learner to any device. Talks to
// /api/index.php (PHP + MySQL on the host). If that API isn't there (a plain static server),
// accounts simply stay hidden.
import { esc } from './kit.js';

const API = new URL('../../api/index.php', import.meta.url).href;
let instances = 0;

async function call(route, body, query = '') {
  const res = await fetch(`${API}?r=${route}${query}`, {
    method: body ? 'POST' : 'GET',
    credentials: 'same-origin',
    headers: { 'X-Requested-With': 'cloud-island', ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* not our API (e.g. a static server) */
  }
  if (!data || typeof data.ok !== 'boolean') throw Object.assign(new Error('Accounts are not available here.'), { unavailable: true });
  if (!data.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

// ui: { toast, showModal, closeModal, refresh }
export function createAccount({ course, progress, ui }) {
  let available = false, learner = null, pushTimer = 0, tab = 'login';
  const owner = `acct${++instances}`; // this account's forms (a page could hold more than one)

  async function sync() {
    const got = await call('progress', null, `&course=${encodeURIComponent(course)}`);
    progress.absorb(got.data);
    const saved = await call('progress', { course, data: progress.snapshot() });
    progress.absorb(saved.data);
    ui.refresh();
  }
  function push() {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      if (learner) call('progress', { course, data: progress.snapshot() }).catch(() => ui.toast('⚠️ Couldn’t save to your account. Your progress is kept on this device.', 'bad'));
    }, 1200);
  }
  progress.watch(
    () => learner && push(),
    () => learner && call('reset', { course }).catch(() => {})
  );

  function chip() {
    const b = document.getElementById('btn-account');
    if (!b) return;
    b.classList.toggle('hidden', !available);
    b.innerHTML = learner ? `<span aria-hidden="true">👤</span> ${esc(learner.name.split(' ')[0])}` : '<span aria-hidden="true">👤</span> Sign in';
    b.title = learner ? `Signed in as ${learner.name}` : 'Sign in to save your progress';
  }

  function open() {
    if (learner) {
      ui.showModal(`
        <button class="close-x" data-act="close" aria-label="Close">✕</button>
        <div class="ribbon">Your account</div>
        <p class="acct-who"><b>${esc(learner.name)}</b><br><small>${esc(learner.email)}${learner.role === 'teacher' ? ' · 🍎 teacher' : ''}</small></p>
        <p>Your stars and certificates are saved to your account, so you can carry on from any device.</p>
        <div class="actions"><button class="candy-btn ghost" data-act="acct-logout">Sign out</button></div>
        <details class="acct-danger"><summary>Delete my account</summary>
          <form data-acct="delete" data-owner="${owner}" class="acct-form">
            <p><small>This deletes your account and everything it saved. Progress on this device stays.</small></p>
            <label>Password<input name="password" type="password" autocomplete="current-password" required></label>
            <p class="acct-error" role="alert"></p>
            <button class="candy-btn small orange" type="submit">Delete my account</button>
          </form>
        </details>`, () => {});
      return;
    }
    const login = tab === 'login';
    ui.showModal(`
      <button class="close-x" data-act="close" aria-label="Close">✕</button>
      <div class="ribbon">${login ? 'Sign in' : 'Create an account'}</div>
      <p style="text-align:center">Save your stars and certificates and carry on from any device. Playing as a guest works too.</p>
      <div class="acct-tabs" role="tablist">
        <button class="candy-btn small ${login ? 'green' : 'ghost'}" role="tab" aria-selected="${login}" data-act="acct-tab" data-tab="login">Sign in</button>
        <button class="candy-btn small ${login ? 'ghost' : 'green'}" role="tab" aria-selected="${!login}" data-act="acct-tab" data-tab="signup">Create account</button>
      </div>
      <form data-acct="${login ? 'login' : 'signup'}" data-owner="${owner}" class="acct-form">
        ${login ? '' : '<label>Your name<input name="name" maxlength="60" autocomplete="name" required data-focus></label>'}
        <label>Email<input name="email" type="email" maxlength="190" autocomplete="email" required ${login ? 'data-focus' : ''}></label>
        <label>Password<input name="password" type="password" minlength="${login ? 1 : 8}" maxlength="200" autocomplete="${login ? 'current-password' : 'new-password'}" required>${login ? '' : '<small>At least 8 characters</small>'}</label>
        <p class="acct-error" role="alert"></p>
        <button class="candy-btn green" type="submit">${login ? 'Sign in' : 'Create account'}</button>
      </form>
      ${login ? '' : '<p class="acct-note"><small>We keep your name, email and course progress to sync them. Your password is stored only as a secure hash. You can delete your account at any time.</small></p>'}`, () => {});
  }

  // form submits inside the popup
  document.getElementById('modal-card').addEventListener('submit', async (e) => {
    const form = e.target.closest('[data-acct]');
    if (!form || form.dataset.owner !== owner) return;
    e.preventDefault();
    const kind = form.dataset.acct;
    const fields = Object.fromEntries(new FormData(form));
    const btn = form.querySelector('[type=submit]');
    const err = form.querySelector('.acct-error');
    btn.disabled = true;
    err.textContent = '';
    try {
      if (kind === 'delete') {
        await call('delete', { password: fields.password });
        learner = null;
        chip();
        ui.closeModal();
        ui.toast('Your account was deleted.');
        ui.refresh();
        return;
      }
      const r = await call(kind, fields);
      learner = r.learner;
      chip();
      await sync();
      ui.closeModal();
      ui.toast(kind === 'signup' ? `🎉 Welcome, ${esc(learner.name)}! Your progress now saves to your account.` : `👋 Welcome back, ${esc(learner.name)}!`);
    } catch (ex) {
      err.textContent = ex.message;
      btn.disabled = false;
    }
  });

  return {
    async init() {
      try {
        learner = (await call('me')).learner;
        available = true;
      } catch {
        available = false;
      }
      chip();
      if (learner) await sync().catch(() => ui.toast('⚠️ Couldn’t load your saved progress. Playing from this device for now.', 'bad'));
    },
    open,
    tab(t) {
      tab = t;
      open();
    },
    async logout() {
      await call('logout', {}).catch(() => {});
      learner = null;
      chip();
      ui.closeModal();
      ui.toast('Signed out. Your progress stays on this device.');
      ui.refresh();
    },
    get learner() { return learner; },
    get available() { return available; },
    // Teacher mode: teacher accounts only (or anyone on a local test server without accounts)
    get canTeach() {
      return learner?.role === 'teacher' || (!available && ['localhost', '127.0.0.1'].includes(location.hostname));
    },
  };
}
