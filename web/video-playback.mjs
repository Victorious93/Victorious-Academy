export const PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 2];
const VIDEO_ID = /^\d{2,}-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SAVE_INTERVAL_MS = 3000;

export function sanitizeVideoState(value) {
  const state = {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return state;
  for (const [id, entry] of Object.entries(value)) {
    if (id.length > 64 || !VIDEO_ID.test(id) || !entry || typeof entry !== 'object') continue;
    const { time, rate, revision } = entry;
    if (!Number.isFinite(time) || time < 0 || !Number.isSafeInteger(revision) || revision < 1) continue;
    state[id] = { time, rate: PLAYBACK_RATES.includes(rate) ? rate : 1, revision };
  }
  return state;
}

export function videoResumeTime(saved, video) {
  const revision = video.mediaRevision ?? 1;
  const time = saved?.time;
  return saved?.revision === revision && Number.isFinite(time) && time >= 1 && time < video.durationSeconds - 2
    ? time
    : 0;
}

export function formatVideoTime(seconds) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export function bindVideoPlayback(card, video, state, persist) {
  const player = card.querySelector('video');
  const speed = card.querySelector('[data-playback-rate]');
  const resume = card.querySelector('[data-resume-video]');
  const revision = video.mediaRevision ?? 1;
  let lastSave = 0;

  player.defaultPlaybackRate = Number(speed.value);
  player.playbackRate = player.defaultPlaybackRate;
  const start = videoResumeTime(state[video.id], video);
  if (start) player.currentTime = start;

  function updateResume() {
    const time = videoResumeTime(state[video.id], video);
    resume.hidden = !player.paused || time === 0;
    if (!resume.hidden) resume.textContent = `Resume at ${formatVideoTime(time)}`;
  }

  function store(time, rate, mediaRevision) {
    const saved = state[video.id];
    if (saved?.time === time && saved.rate === rate && saved.revision === mediaRevision) return;
    state[video.id] = { time, rate, revision: mediaRevision };
    persist();
  }

  function savePosition() {
    if (!player.isConnected || !player.readyState || player.seeking) return;
    const time = player.ended ? 0 : Math.round(player.currentTime * 1000) / 1000;
    store(time, Number(speed.value), revision);
    updateResume();
  }

  function rememberRate(rate) {
    if (!PLAYBACK_RATES.includes(rate)) return;
    const saved = state[video.id];
    speed.value = String(rate);
    player.defaultPlaybackRate = rate;
    store(saved?.time ?? 0, rate, saved?.revision ?? revision);
  }

  speed.addEventListener('change', () => {
    const rate = Number(speed.value);
    rememberRate(rate);
    player.playbackRate = rate;
  });
  player.addEventListener('ratechange', () => {
    if (player.isConnected && player.playbackRate !== Number(speed.value)) rememberRate(player.playbackRate);
  });
  resume.addEventListener('click', () => {
    player.currentTime = videoResumeTime(state[video.id], video);
    player.focus();
    player.play().catch(() => {});
  });
  player.addEventListener('play', updateResume);
  player.addEventListener('pause', savePosition);
  player.addEventListener('seeked', savePosition);
  player.addEventListener('ended', savePosition);
  player.addEventListener('timeupdate', () => {
    const now = performance.now();
    if (now - lastSave < SAVE_INTERVAL_MS) return;
    lastSave = now;
    savePosition();
  });

  return {
    pause() {
      if (!player.paused) player.pause();
      savePosition();
    },
  };
}
