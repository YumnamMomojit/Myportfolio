// Agentic AI Saga: 40 chapters on the shared saga engine, a certificate for each part,
// and a final project that is checked on GitHub.
import { startSaga } from '../../shared/saga.js';
import { esc } from '../../shared/kit.js';
import { WORLDS, LEVELS, CERTS, FINAL_CERT, BOSS_STARS } from './data.js';
import { LESSONS, HOW } from './lessons.js';
import {
  STORAGE_KEY, partStatus, awardCerts, allPartsDone, buildCertificate,
  linkedInAddURL, postText, postTextX, partName, verifyURL,
} from './certs.js';
import { createCertificates } from '../../shared/certs.js';

const SHARED = new Set(['order']);

const certs = createCertificates({
  certs: CERTS,
  final: FINAL_CERT,
  bossStars: BOSS_STARS,
  levelWord: 'chapters',
  partName,
  partStatus,
  dateOf: (progress, id) => (id === FINAL_CERT.id ? progress.get('final')?.date : (progress.get('certs') || {})[id]),
  proofOf: (progress, id) => (id === FINAL_CERT.id ? progress.get('final') : null),
  build: buildCertificate,
  postText,
  xText: postTextX,
  linkedInAddURL,
  verifyURL,
  finalRow: (progress, n) => {
    const final = progress.get('final');
    return `<div class="settings-row"><span>${FINAL_CERT.icon} <b>${esc(FINAL_CERT.title)}</b><small>${final ? `Verified ${final.date} · github.com/${esc(final.repo)}` : n >= CERTS.length ? 'Unlocked: build and submit your final project' : 'Earn all 10 part certificates to unlock the final project'}</small></span>${final ? `<button class="candy-btn small green" data-act="cert" data-id="${FINAL_CERT.id}">View &amp; share</button>` : `<button class="candy-btn small ghost" data-act="project">Project</button>`}</div>`;
  },
  note: 'Each part’s certificate needs every chapter played and its 👑 boss won with ★★ or more.',
});

const saga = startSaga({
  title: 'the Agentic AI Saga',
  worlds: WORLDS,
  levels: LEVELS,
  storageKey: STORAGE_KEY,
  courseId: 'agentic-ai',
  levelWord: 'Chapter',
  ideaTag: '🤖 The idea',
  loadEngine: (name) => (SHARED.has(name) ? import(`../../shared/engines/${name}.js`) : import(`./engines/${name}.js`)),
  lessons: LESSONS,
  howTo: HOW,
  about: '40 chapters in 10 parts take you from what an agent is to shipping one: prompting, tool use, MCP, planning, memory, multi-agent systems, computer use, safety, evals and production. Each part earns a certificate; all ten unlock the final project, which is checked automatically on GitHub. Progress stays in this browser.',
  hudButtons: [
    { icon: '🎓', title: 'Certificates', onClick: () => certs.panel() },
    { icon: '🏁', title: 'Final project', onClick: () => { location.href = 'project.html'; } },
  ],
  actions: {
    ...certs.actions,
    project: () => { location.href = 'project.html'; },
  },
  afterWin: ({ level }) => {
    const fresh = awardCerts(saga.progress);
    let html = fresh.map((c) => `
      <div class="idea" style="border-color:#f5b301;background:#fff8dd">
        <div class="tag">🎓 Certificate earned</div>
        <p><b>${c.icon} ${esc(c.title)}</b>: you finished ${esc(partName(c.part))}.</p>
        <p><button class="candy-btn small" data-act="cert" data-id="${c.id}">View &amp; share</button></p>
      </div>`).join('');
    const st = partStatus(saga.progress, level.world);
    if (!st.earned && !st.missing.length && st.bossStars < BOSS_STARS) {
      html += `<p style="text-align:center"><small>Win the 👑 boss chapter with ★★ or more to earn this part’s certificate.</small></p>`;
    }
    if (fresh.length && allPartsDone(saga.progress)) {
      html += `<div class="idea"><div class="tag">🏁 Final project unlocked</div><p>All ten certificates earned! Build a real agent and submit it for verification.</p><p><button class="candy-btn green small" data-act="project">Open the final project</button></p></div>`;
    }
    return html;
  },
  finished: ({ total, max }) => `<p style="text-align:center"><b>🎓 You finished all 40 chapters with ${total} of ${max} stars!</b></p>`,
});

certs.attach(saga);

// Certificates earned before this page loaded (for example in teacher mode) are recorded too.
awardCerts(saga.progress);
if (location.hash === '#certificates') certs.panel();
