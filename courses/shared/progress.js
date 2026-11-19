// Stars, settings and any extra course data, kept in this browser. Every access is guarded so a
// course still works when storage is blocked (private windows, previews). When a learner signs in,
// account.js mirrors the stars and course data to their account (settings stay on this device).
export function createProgress(key) {
  const state = { stars: {}, teacher: false, sound: true, seenTip: false, extra: {} };
  let onChange = null, onReset = null;

  try {
    Object.assign(state, JSON.parse(localStorage.getItem(key) || '{}'));
  } catch {
    /* storage unavailable: start fresh */
  }
  state.extra ||= {};

  // learning progress changed → notify (so a signed-in account can save it); settings don't
  function save(learning = true) {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      /* ignore */
    }
    if (learning) onChange?.();
  }

  return {
    stars: (id) => state.stars[id] || 0,
    setStars(id, n) {
      if (n > (state.stars[id] || 0)) {
        state.stars[id] = n;
        save();
      }
    },
    total: () => Object.values(state.stars).reduce((a, b) => a + b, 0),
    get teacher() { return state.teacher; },
    set teacher(v) { state.teacher = v; save(false); },
    get sound() { return state.sound; },
    set sound(v) { state.sound = v; save(false); },
    get seenTip() { return state.seenTip; },
    set seenTip(v) { state.seenTip = v; save(false); },
    // course-specific data, such as certificates or a project submission
    get: (k) => state.extra[k],
    set(k, v) {
      state.extra[k] = v;
      save();
    },
    reset() {
      state.stars = {};
      state.extra = {};
      save(false);
      onReset?.();
    },
    // ---- for account sync
    snapshot: () => ({ stars: { ...state.stars }, extra: JSON.parse(JSON.stringify(state.extra)) }),
    // merge saved data in: stars only go up; course data merges key by key, this device winning ties
    absorb(remote) {
      if (!remote) return;
      for (const [id, n] of Object.entries(remote.stars || {})) state.stars[id] = Math.max(state.stars[id] || 0, n | 0);
      state.extra = mergeExtra(remote.extra || {}, state.extra);
      save(false);
    },
    watch(change, reset) {
      onChange = change;
      onReset = reset;
    },
  };
}

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
function mergeExtra(base, mine) {
  if (isObj(base) && isObj(mine)) {
    const out = { ...base };
    for (const [k, v] of Object.entries(mine)) out[k] = k in out ? mergeExtra(out[k], v) : v;
    return out;
  }
  return mine ?? base;
}
