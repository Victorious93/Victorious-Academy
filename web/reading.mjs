// Victorious Framework: reading comfort settings (text size and line spacing), saved on this device.
// theme-init.js applies the saved values before first paint; these buttons cycle and persist them.
export const READING_KEY = 'victorious-reading';
export const TEXT_SIZES = [['normal', 'Normal'], ['large', 'Large'], ['larger', 'Larger'], ['largest', 'Largest']];
export const SPACINGS = [['normal', 'Normal'], ['relaxed', 'Relaxed'], ['loose', 'Loose']];

export function sanitizeReading(value) {
  const v = value && typeof value === 'object' ? value : {};
  return { text: TEXT_SIZES.some(([k]) => k === v.text) ? v.text : 'normal', spacing: SPACINGS.some(([k]) => k === v.spacing) ? v.spacing : 'normal' };
}

export function nextValue(list, current) {
  const i = list.findIndex(([k]) => k === current);
  return list[(i + 1) % list.length][0];
}

export function loadReading(storage = globalThis.localStorage) {
  try { return sanitizeReading(JSON.parse(storage.getItem(READING_KEY) || 'null')); } catch { return sanitizeReading(null); }
}

export function applyReading(root, r) { root.dataset.text = r.text; root.dataset.spacing = r.spacing; }

export function initReadingControls(textBtn, spacingBtn, root = document.documentElement) {
  let r = loadReading();
  const label = (list, k) => list.find(([x]) => x === k)[1];
  const paint = () => {
    applyReading(root, r);
    textBtn.textContent = 'Text size: ' + label(TEXT_SIZES, r.text);
    textBtn.setAttribute('aria-label', 'Text size: ' + label(TEXT_SIZES, r.text) + '. Activate to change.');
    spacingBtn.textContent = 'Line spacing: ' + label(SPACINGS, r.spacing);
    spacingBtn.setAttribute('aria-label', 'Line spacing: ' + label(SPACINGS, r.spacing) + '. Activate to change.');
  };
  const save = () => { try { localStorage.setItem(READING_KEY, JSON.stringify(r)); } catch { /* still applied for this session */ } paint(); };
  textBtn.addEventListener('click', () => { r = { ...r, text: nextValue(TEXT_SIZES, r.text) }; save(); });
  spacingBtn.addEventListener('click', () => { r = { ...r, spacing: nextValue(SPACINGS, r.spacing) }; save(); });
  paint();
}
