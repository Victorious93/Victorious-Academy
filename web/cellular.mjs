// Operating ranges in MHz, 3GPP TS 36.101 and 38.101-1/2, section 5.
// Paired entries list uplink first. Single ranges use time division.
const ranges = {
  2: ['1850–1910', '1930–1990'],
  5: ['824–849', '869–894'],
  12: ['699–716', '729–746'],
  25: ['1850–1915', '1930–1995'],
  41: ['2496–2690'],
  48: ['3550–3700'],
  66: ['1710–1780', '2110–2200'],
  71: ['663–698', '617–652'],
  77: ['3300–4200'],
  260: ['37000–40000'],
  261: ['27500–28350'],
};
export const bands = Object.keys(ranges).flatMap(n => Number(n) <= 71 ? ['B'+n, 'n'+n] : ['n'+n]);

export function describeBand(code) {
  if (!bands.includes(code)) return null;
  const [up, down] = ranges[code.slice(1)];
  const radio = code.startsWith('B') ? 'LTE' : '5G NR';
  const low = Number(up.split('–')[0]);
  const group = low < 1000 ? 'Low-band' : low < 24000 ? 'Mid-band' : 'High-band mmWave';
  return radio + ' · ' + group + (down
    ? ' · FDD. Phone transmits on ' + up + ' MHz and receives on ' + down + ' MHz.'
    : ' · TDD. Upload and download take turns on a channel within ' + up + ' MHz.');
}

const cases = [
  ['Download starts', 'LTE B66 anchor and active NR n41 secondary connection.', 'NSA', 'LTE is controlling the connection while NR is active.'],
  ['Registration', 'Registered on a 5G core through NR n41 without an LTE anchor.', 'SA', 'Registration through NR without an LTE anchor identifies standalone service.'],
  ['Idle phone', '5G icon, LTE data type. No secondary connection details available.', 'Unknown', 'The icon can indicate availability. We need serving connection details.'],
  ['Neighbor scan', 'An n71 neighbor appears. Serving radio and core are unavailable.', 'Unknown', 'Detecting a neighbor tells us nothing conclusive about the serving architecture.'],
];

function picker(label, values, initial) {
  const select = document.createElement('select');
  select.className = 'field';
  select.setAttribute('aria-label', label);
  for (const value of values) select.add(new Option(value, value));
  select.value = initial;
  return select;
}

export function mountCellular(el, id) {
  const panel = document.createElement('div');
  panel.className = 'vb-widget';
  const add = (tag, text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    panel.append(node);
    return node;
  };
  if (id === 'radio-bands') {
    add('h3', 'Compare two bands');
    add('p', 'Full operating ranges in MHz. Your carrier may use only part of a range.');
    const selectors = [];
    const outputs = [];
    for (const [name, initial] of [['First band', 'B41'], ['Second band', 'n41']]) {
      const label = add('label', name);
      const select = picker(name, bands, initial);
      label.append(select);
      selectors.push(select);
      outputs.push(add('p', ''));
    }
    const result = add('p', '');
    result.setAttribute('role', 'status');
    function update() {
      const [a,b] = selectors.map(s => s.value);
      outputs.forEach((p,i) => { p.textContent = describeBand(selectors[i].value); });
      result.textContent = a === b ? 'Choose a different band to compare.'
        : a.slice(1) === b.slice(1) ? 'Same frequency range, different radio technologies.'
        : 'Different band numbers. The ranges can overlap. Neither label predicts speed.';
    }
    panel.addEventListener('change', update);
    update();
  } else if (id === 'radio-mode') {
    add('h3', 'Identify the connection');
    const select = picker('Simulated report', cases.map(c => c[0]), cases[0][0]);
    add('label', 'Simulated report').append(select);
    const prompt = add('p', '');
    prompt.setAttribute('aria-live', 'polite');
    const answers = ['NSA', 'SA', 'Unknown'].map(value => {
      const button = add('button', value);
      button.type = 'button';
      button.className = 'vb-choice';
      return button;
    });
    const result = add('p', '');
    result.setAttribute('role', 'status');
    function reset() {
      prompt.textContent = cases[select.selectedIndex][1] + ' Which mode can you confirm?';
      result.textContent = '';
    }
    select.addEventListener('change', reset);
    answers.forEach(button => button.addEventListener('click', () => {
      const [, , answer, why] = cases[select.selectedIndex];
      result.textContent = (button.textContent === answer ? 'Correct. ' : 'Answer is ' + answer + '. ') + why;
    }));
    reset();
  } else return;
  el.append(panel);
}
