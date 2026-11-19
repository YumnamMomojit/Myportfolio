// AI Engineer Saga: 12 worlds and 39 levels on the shared saga engine, a certificate for each
// world and a Graduate certificate for all twelve.
import { startSaga } from '../../shared/saga.js';
import { esc } from '../../shared/kit.js';
import { createCertificates } from '../../shared/certs.js';
import { WORLDS, LEVELS } from './data.js';
import { LESSONS, HOW } from './lessons.js';
import {
  STORAGE_KEY, CERTS, FINAL_CERT, BOSS_STARS, partStatus, awardCerts, buildCertificate,
  linkedInAddURL, postText, postTextX, partName, verifyURL,
} from './certs.js';

const certs = createCertificates({
  certs: CERTS,
  final: FINAL_CERT,
  bossStars: BOSS_STARS,
  levelWord: 'levels',
  partName,
  partStatus,
  dateOf: (progress, id) => (progress.get('certs') || {})[id],
  proofOf: () => null,
  build: buildCertificate,
  postText,
  xText: postTextX,
  linkedInAddURL,
  verifyURL,
  finalRow: (progress, n) => {
    const date = (progress.get('certs') || {})[FINAL_CERT.id];
    return `<div class="settings-row"><span>${FINAL_CERT.icon} <b>${esc(FINAL_CERT.title)}</b><small>${date ? `Earned ${date}` : `Earn all ${CERTS.length} world certificates (${n} so far)`}</small></span>${date ? `<button class="candy-btn small green" data-act="cert" data-id="${FINAL_CERT.id}">View &amp; share</button>` : '<span aria-label="locked">🔒</span>'}</div>`;
  },
  note: 'Each world’s certificate needs every level played and its 👑 boss won with ★★ or more. All twelve earn the Graduate certificate.',
});

const saga = startSaga({
  title: 'the AI Engineer Saga',
  worlds: WORLDS,
  levels: LEVELS,
  storageKey: STORAGE_KEY,
  courseId: 'ai-engineer',
  loadEngine: (name) => (name === 'order' ? import('../../shared/engines/order.js') : import(`./engines/${name}.js`)),
  lessons: LESSONS,
  howTo: HOW,
  about: '39 levels follow the AI-engineer roadmap: Python, maths, classical ML, deep learning, LLMs, RAG, agents, serving, cloud and evals. Each level is a playable version of one idea, followed by real code and, for some, a hands-on lab. Each world earns a certificate, and all twelve earn the Graduate certificate. Progress stays in this browser.',
  hudButtons: [{ icon: '🎓', title: 'Certificates', onClick: () => certs.panel() }],
  actions: certs.actions,
  afterWin: ({ level }) => {
    const fresh = awardCerts(saga.progress);
    let html = fresh.map((c) => `
      <div class="idea" style="border-color:#f5b301;background:#fff8dd">
        <div class="tag">🎓 Certificate earned</div>
        <p><b>${c.icon} ${esc(c.title)}</b>: ${c.id === FINAL_CERT.id ? 'you finished every world of the saga!' : `you finished ${esc(partName(c.part))}.`}</p>
        <p><button class="candy-btn small" data-act="cert" data-id="${c.id}">View &amp; share</button></p>
      </div>`).join('');
    const st = partStatus(saga.progress, level.world);
    if (!st.earned && !st.missing.length && st.bossStars < BOSS_STARS) {
      html += '<p style="text-align:center"><small>Win the 👑 boss level with ★★ or more to earn this world’s certificate.</small></p>';
    }
    return html;
  },
  finished: ({ total, max }) => `<p style="text-align:center"><b>🎓 You finished all 39 levels with ${total} of ${max} stars!</b></p>`,
});

certs.attach(saga);

// Certificates earned before this page loaded (for example in teacher mode) are recorded too.
awardCerts(saga.progress);
if (location.hash === '#certificates') certs.panel();
