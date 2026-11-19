// Certificates inside a saga: the list of a course's certificates, one certificate with its share
// buttons, and the name printed on them. Each course supplies its data, codes and drawing.
//
// Sharing (js/social.js) works like this:
//  - “Share on LinkedIn” on a phone hands the certificate image and the post to the phone's share
//    menu, so the LinkedIn app opens with the image attached and the post (and link) above it.
//    On a computer it opens LinkedIn's post box with the post filled in. The post ends with the
//    certificate's share link, which LinkedIn turns into the certificate's card under the post.
//  - “Post on X” opens X's post box with a shorter post and the same link.
//  - The post is shown in an editable box first, and it is also copied, in case an app drops it.
import { esc } from './kit.js';
import { shareOnLinkedIn, shareOnX, shareMenu, canShareFile, onPhone, linkedInStatus, X_STATUS, shareHelp, copyText, COPIED_STATUS, COPY_FAILED_STATUS } from '../../js/social.js';

// course: {
//   certs: [{ part, id, icon, title, skill, skills }], final: the course's top certificate,
//   partName(part), partStatus(progress, part) → { chapters, missing, bossStars, earned }, bossStars,
//   dateOf(progress, id), proofOf(progress, id) → extra proof for codes (or null),
//   build({ name, id, date, final }) → { cert, canvas, url }, postText(cert, name, date, final),
//   xText(cert, name, date, final), linkedInAddURL(name, cert, date, final), verifyURL(name, id, date, final),
//   finalRow(progress, earnedCount) → HTML for the top certificate's row, intro, note, levelWord }
export function createCertificates(course) {
  let saga = null;
  let viewing = null; // { cert, date, final, canvas, url, blob, file }

  function panel() {
    const { progress } = saga;
    const have = progress.get('certs') || {};
    const word = course.levelWord || 'levels';
    const rows = course.certs.map((c) => {
      const st = course.partStatus(progress, c.part);
      const date = have[c.id];
      const done = st.chapters.length - st.missing.length;
      const how = date ? `Earned ${date}` : `${done}/${st.chapters.length} ${word} · boss ${'★'.repeat(st.bossStars) || '—'} (needs ${'★'.repeat(course.bossStars)})`;
      return `<div class="settings-row"><span>${c.icon} <b>${esc(c.title)}</b><small>${esc(course.partName(c.part))} · ${how}</small></span>${date ? `<button class="candy-btn small" data-act="cert" data-id="${c.id}">View &amp; share</button>` : '<span aria-label="locked">🔒</span>'}</div>`;
    }).join('');
    const n = course.certs.filter((c) => have[c.id]).length;
    saga.showModal(`
      <button class="close-x" data-act="close" aria-label="Close">✕</button>
      <div class="ribbon">Certificates</div>
      <p class="eyebrow">${n} of ${course.certs.length} certificates earned</p>
      ${course.intro ? `<p>${course.intro}</p>` : ''}
      ${rows}
      ${course.finalRow(progress, n)}
      <p><small>${course.note} Certificates celebrate learning on this site; they are not accredited academic qualifications.</small></p>
    `, () => {});
  }

  function askName(then) {
    saga.showModal(`
      <button class="close-x" data-act="close" aria-label="Close">✕</button>
      <div class="ribbon">Your name</div>
      <form id="name-form" autocomplete="off">
        <p>How should your name appear on your certificates?</p>
        <p><input name="n" maxlength="40" required placeholder="Your full name" style="width:100%;font:inherit;padding:0.6em 0.8em;border-radius:12px;border:2px solid #e4dcb4" /></p>
        <p><small>Your name stays in this browser. It is only shared when you share a certificate.</small></p>
        <div class="actions"><button class="candy-btn green" type="submit">Save</button></div>
      </form>`, () => {});
    const form = document.getElementById('name-form');
    form.querySelector('input').focus();
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.n.value.trim().replace(/\s+/g, ' ');
      if (!name) return;
      saga.progress.set('name', name);
      then();
    });
  }

  async function open(id) {
    const { progress } = saga;
    const name = progress.get('name');
    if (!name) return askName(() => open(id));
    const date = course.dateOf(progress, id);
    if (!date) return;
    const final = course.proofOf(progress, id);
    const { cert, canvas, url } = await course.build({ name, id, date, final });
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    const file = new File([blob], `${cert.id}-certificate.png`, { type: 'image/png' });
    viewing = { cert, date, final, canvas, url, blob, file, name };
    const text = course.postText(cert, name, date, final);
    const canNative = canShareFile(file);
    saga.showModal(`
      <button class="close-x" data-act="close" aria-label="Close">✕</button>
      <div class="ribbon ${final || id === course.final?.id ? 'boss' : ''}">${cert.icon} ${esc(cert.title)}</div>
      <img src="${URL.createObjectURL(blob)}" alt="${esc(cert.title)} certificate for ${esc(name)}" style="width:100%;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.18)" />
      <div class="actions">
        <button class="candy-btn li-post" data-act="cert-post"><b class="li-mark">in</b> Share on LinkedIn</button>
        <button class="candy-btn x-post" data-act="cert-x"><b class="x-mark">𝕏</b> Post on X</button>
        ${canNative ? '<button class="candy-btn green" data-act="cert-native">📤 Share…</button>' : ''}
        <button class="candy-btn blue" data-act="cert-add">Add to profile</button>
        <button class="candy-btn ghost" data-act="cert-download">⬇ Download</button>
        <button class="candy-btn ghost" data-act="cert-copytext">📋 Copy post</button>
        <button class="candy-btn ghost" data-act="cert-copy">🔗 Copy check link</button>
      </div>
      <p class="cert-status" id="cert-status" role="status" aria-live="polite"></p>
      <label class="cert-text"><span>Your post: edit it as you like</span><textarea id="cert-text" rows="8" spellcheck="true">${esc(text)}</textarea></label>
      <p><small>${shareHelp({ phone: canNative && onPhone() })}${canNative ? ' “Share…” sends the image and post to any other app.' : ''}
        “Add to profile” fills in LinkedIn’s licence and certification form, with the check link as proof.</small></p>
      <div class="actions"><button class="candy-btn ghost small" data-act="certs">← All certificates</button></div>
    `, () => {});
  }

  const status = (msg) => {
    const el = document.getElementById('cert-status');
    if (el) el.textContent = msg;
  };
  const postNow = () => document.getElementById('cert-text')?.value || course.postText(viewing.cert, viewing.name, viewing.date, viewing.final);
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(viewing.blob);
    a.download = viewing.file.name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };

  const actions = {
    certs: () => panel(),
    cert: (b) => open(b.dataset.id),
    'cert-post': () => status(linkedInStatus(shareOnLinkedIn({ text: postNow(), file: viewing.file, title: viewing.cert.title }))),
    'cert-x': () => {
      shareOnX(course.xText(viewing.cert, viewing.name, viewing.date, viewing.final));
      status(X_STATUS);
    },
    'cert-native': () => {
      shareMenu({ file: viewing.file, title: viewing.cert.title, text: postNow() })
        .then((ok) => ok && status('✔ Shared. Thanks for spreading the word!'));
    },
    'cert-add': () => window.open(course.linkedInAddURL(viewing.name, viewing.cert, viewing.date, viewing.final), '_blank', 'noopener'),
    'cert-download': () => { download(); status('⬇ Saved to your downloads.'); },
    'cert-copytext': () => copyText(postNow()).then((ok) => status(ok ? COPIED_STATUS : COPY_FAILED_STATUS)),
    'cert-copy': () => {
      const url = course.verifyURL(viewing.name, viewing.cert.id, viewing.date, viewing.final);
      navigator.clipboard?.writeText(url).then(() => status('🔗 Check link copied.'), () => status(url));
    },
  };

  return {
    actions,
    panel,
    open,
    attach(api) { saga = api; },
  };
}
