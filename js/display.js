// Fullscreen the document once. The race form, WebGL world and finale
// replace each other, so none of them should own the fullscreen element.
const page = document.documentElement;
const native = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const enter = page.requestFullscreen || page.webkitRequestFullscreen;
const leave = document.exitFullscreen || document.webkitExitFullscreen;
let pane = false, busy = false, timer;

function sync() {
  const full = native();
  if (full) pane = false;
  page.classList.toggle('game-pane', pane);
  const label = full ? 'Exit full screen' : pane ? 'Exit full window' : 'Enter full screen';
  const path = full || pane ? 'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5' : 'M4 9V4h5m6 0h5v5M9 20H4v-5m16 0v5h-5';
  for (const btn of document.querySelectorAll('[data-game-display]')) {
    btn.title = label + ' (F)';
    btn.setAttribute('aria-label', label);
    btn.setAttribute('aria-pressed', String(full || pane));
    btn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="${path}"/></svg>`;
    if (btn.hasAttribute('data-caption')) btn.append(full || pane ? label : 'Full screen');
  }
  document.querySelectorAll('.game-display-tip').forEach(tip => tip.hidden = true);
}
function message(text) {
  const tip = document.querySelector('.ob[open] .game-display-tip') || document.querySelector('.game-display-tip');
  if (!tip) return;
  clearTimeout(timer);
  tip.textContent = text;
  tip.hidden = false;
  timer = setTimeout(() => { tip.hidden = true; }, 3300);
}
export function exitPane() {
  if (!pane) return false;
  pane = false;
  sync();
  return true;
}
export async function toggleDisplay() {
  if (busy || exitPane()) return;
  busy = true;
  const exiting = native();
  try {
    if (exiting) await leave.call(document);
    else if (enter && leave) {
      // Run directly inside the click or key gesture, before any network work.
      const request = enter.call(page);
      if (request) await request;
      else await new Promise(resolve => setTimeout(resolve, 350)); // older WebKit
    }
  } catch {
    // Embedded browsers may expose the API but deny the request.
  } finally {
    busy = false;
    pane = !exiting && !native();
    sync();
    if (pane) message('Using the full window. This browser blocked full screen.');
    if (exiting && native()) message('Press Esc to leave full screen.');
  }
}
export function bindDisplay(button, canvas) {
  button.dataset.gameDisplay = '';
  button.setAttribute('aria-keyshortcuts', 'F');
  button.onclick = () => {
    toggleDisplay();
    canvas?.focus({preventScroll:true});
  };
  sync();
}
document.addEventListener('fullscreenchange', sync);
document.addEventListener('webkitfullscreenchange', sync);
