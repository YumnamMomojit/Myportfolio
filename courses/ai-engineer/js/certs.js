// AI Engineer Saga certificates: one per world, and a Graduate certificate for all twelve.
// They are generated in the learner's browser, like the Agentic AI Saga's part certificates.
import { cyrb53 } from '../../../js/hash.js';
import { linkedInText, xText } from '../../../js/social.js';
import { LEVELS, WORLDS } from './data.js';

export const STORAGE_KEY = 'ai-engineer-saga-v1';
export const ORG = 'Cloud Island Academy';
export const BOSS_STARS = 2;

const W = Object.fromEntries(WORLDS.map((w, i) => [w.id, i]));

// One certificate per world. `skills` appear on the certificate and its check page.
export const CERTS = [
  { part: W.python, id: 'aie-python', icon: '🏝️', title: 'Python for AI Engineers', skill: 'Wrote Python functions, compared algorithm costs and served a model behind an API', skills: ['Python functions', 'Big-O', 'FastAPI'] },
  { part: W.vectors, id: 'aie-linalg', icon: '🔷', title: 'Linear Algebra for ML', skill: 'Combined vectors, transformed space with matrices and found eigenvectors', skills: ['Vectors', 'Matrices', 'Eigenvectors'] },
  { part: W.gradient, id: 'aie-optim', icon: '⛰️', title: 'Gradient Descent & Optimisation', skill: 'Tuned learning rates and used momentum to reach a minimum', skills: ['Gradient descent', 'Learning rate', 'Momentum'] },
  { part: W.casino, id: 'aie-prob', icon: '🎲', title: 'Probability for AI', skill: 'Updated beliefs with Bayes’ rule and measured uncertainty with entropy', skills: ['Bayes’ rule', 'Entropy', 'Evidence'] },
  { part: W.forest, id: 'aie-classic-ml', icon: '🌲', title: 'Classical Machine Learning', skill: 'Drew decision boundaries, clustered with k-means and tamed overfitting with regularisation', skills: ['Classification', 'K-means', 'Regularisation'] },
  { part: W.neuron, id: 'aie-deep', icon: '🧠', title: 'Deep Learning Foundations', skill: 'Trained neurons and networks, solved XOR and read convolutional feature maps', skills: ['Neurons', 'Training loop', 'CNNs'] },
  { part: W.attention, id: 'aie-llm', icon: '🔦', title: 'Transformers & LLMs', skill: 'Tokenised text, explored embeddings, traced attention and tuned sampling temperature', skills: ['Tokenisation', 'Embeddings', 'Attention', 'Sampling'] },
  { part: W.library, id: 'aie-rag', icon: '📚', title: 'Retrieval-Augmented Generation', skill: 'Built a RAG pipeline, combined keyword and vector search and grounded answers in sources', skills: ['RAG pipeline', 'Hybrid search', 'Grounding'] },
  { part: W.agents, id: 'aie-agents', icon: '🤖', title: 'AI Agents & Tool Use', skill: 'Ran the ReAct loop, chose the right tools and kept a human in the loop', skills: ['ReAct', 'Tool use', 'Human approval'] },
  { part: W.forge, id: 'aie-efficient', icon: '⚡', title: 'Efficient Fine-Tuning & Serving', skill: 'Fine-tuned with LoRA, quantised a model to fit and batched requests for throughput', skills: ['LoRA', 'Quantisation', 'Batching'] },
  { part: W.cloud, id: 'aie-cloud', icon: '☁️', title: 'Cloud Deployment for AI', skill: 'Containerised a model service, autoscaled it and rescued failing Kubernetes pods', skills: ['Docker', 'Autoscaling', 'Kubernetes'] },
  { part: W.fortress, id: 'aie-evals', icon: '🛡️', title: 'AI Evaluation & Safety', skill: 'Balanced precision and recall, defended against prompt injection and shipped with release checks', skills: ['Precision & recall', 'Prompt injection', 'Release checks'] },
];

export const FINAL_CERT = {
  id: 'aie-graduate', icon: '🎓', title: 'AI Engineer Saga Graduate',
  skill: 'Completed all 12 worlds of the AI-engineer roadmap, from Python and maths to LLMs, RAG, agents, cloud and evals',
  skills: ['Machine learning', 'Deep learning', 'LLMs & RAG', 'AI agents', 'MLOps & evals'],
};

export const certById = (id) => (id === FINAL_CERT.id ? FINAL_CERT : CERTS.find((c) => c.id === id));

export function certCode(name, id, date) {
  const h = cyrb53(`ai-engineer|${name}|${id}|${date}`).toUpperCase().padStart(10, '0');
  return `AIE-${h.slice(0, 4)}-${h.slice(4, 8)}`;
}

// The public check page (the QR code and LinkedIn's credential URL point here).
export function verifyURL(name, id, date) {
  const u = new URL('../verify.html', import.meta.url);
  u.search = new URLSearchParams({ n: name, c: id, d: date, k: certCode(name, id, date) }).toString();
  return u.href;
}

// The link to share in a post: the site's share.php gives LinkedIn the certificate's card
// (image + link) and sends people on to the check page.
export function shareURL(name, id, date) {
  const u = new URL('../../../share.php', import.meta.url);
  u.search = new URLSearchParams({ c: id, n: name, d: date, k: certCode(name, id, date) }).toString();
  return u.href;
}

// Where a world stands: every level played (★ or more) and its boss won with ★★ or more.
export function partStatus(progress, part) {
  const chapters = LEVELS.map((l, i) => ({ l, i })).filter(({ l }) => l.world === part);
  const missing = chapters.filter(({ l }) => !progress.stars(l.id));
  const boss = chapters.find(({ l }) => l.boss);
  const bossStars = boss ? progress.stars(boss.l.id) : 0;
  return { chapters, missing, boss, bossStars, earned: !missing.length && bossStars >= BOSS_STARS };
}

export const allPartsDone = (progress) => CERTS.every((c) => (progress.get('certs') || {})[c.id]);

// Records any newly earned certificates (the Graduate one once all twelve are in); returns them.
export function awardCerts(progress) {
  const have = progress.get('certs') || {};
  const today = new Date().toISOString().slice(0, 10);
  const fresh = [];
  CERTS.forEach((c) => {
    if (!have[c.id] && partStatus(progress, c.part).earned) {
      have[c.id] = today;
      fresh.push(c);
    }
  });
  if (!have[FINAL_CERT.id] && CERTS.every((c) => have[c.id])) {
    have[FINAL_CERT.id] = today;
    fresh.push(FINAL_CERT);
  }
  if (fresh.length) progress.set('certs', have);
  return fresh;
}

export function linkedInAddURL(name, cert, date) {
  const [y, m] = date.split('-');
  return `https://www.linkedin.com/profile/add?${new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: cert.title,
    organizationName: ORG,
    issueYear: y,
    issueMonth: String(+m),
    certUrl: verifyURL(name, cert.id, date),
    certId: certCode(name, cert.id, date),
  })}`;
}

// A ready-made LinkedIn post; its only link is the share link, which LinkedIn turns into the
// certificate's card under the post.
export const postText = (cert, name, date) => linkedInText({
  title: cert.title,
  about: cert.id === FINAL_CERT.id
    ? 'I finished all 12 worlds of the AI Engineer Saga, a free playable 3D course by Yumnam Momojit Singh: Python, maths, classical ML, deep learning, LLMs, RAG, agents, cloud and evals.'
    : `From the AI Engineer Saga, a free playable 3D course by Yumnam Momojit Singh. What I practised: ${cert.skills.join(' · ')}.`,
  url: shareURL(name, cert.id, date),
  tags: ['AIEngineering', 'MachineLearning', 'LifelongLearning'],
});

// The shorter post for X
export const postTextX = (cert, name, date) => xText({
  title: cert.title, where: 'in the AI Engineer Saga', url: shareURL(name, cert.id, date), tags: ['AIEngineering', 'MachineLearning'],
});

export const partName = (part) => `${WORLDS[part].emoji} World ${part + 1} · ${WORLDS[part].name}`;

// Draws a certificate.
export async function buildCertificate({ name, id, date }) {
  const cert = certById(id);
  const url = verifyURL(name, id, date);
  const { renderCertificate } = await import('../../../js/cert-image.js');
  try {
    await Promise.race([document.fonts.load("700 70px 'Space Grotesk'"), new Promise((r) => setTimeout(r, 1500))]);
  } catch { /* system fonts are fine */ }
  const canvas = renderCertificate({
    name, cert, date, url, code: certCode(name, id, date),
    note: id === FINAL_CERT.id ? 'AI Engineer Saga · all 12 worlds completed' : 'AI Engineer Saga',
  });
  return { cert, canvas, url };
}
