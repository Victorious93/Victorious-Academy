import { escapeHtml as e } from './core.mjs';
import { CHANGE_LABELS, MAX_REPORT_BYTES, compareNmapReports, readNmapReport } from './nmap-report.mjs';

const SIDES = { baseline: 'Baseline', followUp: 'Follow-up' };
const READ_ERRORS = {
  'too-large': 'Use an XML report of 2 MiB or less.',
  'picker-unavailable': 'The file picker is unavailable. Paste the report XML instead.',
  'read-failed': 'Could not read the file as UTF-8 XML.',
};
const PAGE_SIZE = 40;
let readSequence = 0;

function sampleReport(followUp) {
  const rows = [[443, 'open'], [8080, followUp ? 'filtered' : 'closed'], [followUp ? 9443 : 8443, 'open']];
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE nmaprun>
<?xml-stylesheet href="nmap.xsl" type="text/xsl"?>
<nmaprun scanner="nmap">
  <scaninfo type="connect" protocol="tcp" numservices="6" services="22,80,443,8080,8443,9443"/>
  <host>
    <status state="up"/>
    <address addr="192.0.2.25" addrtype="ipv4"/>
    <ports>
      <extraports state="closed" count="3"/>
${rows.map(([port, state]) => `      <port protocol="tcp" portid="${port}"><state state="${state}"/></port>`).join('\n')}
    </ports>
  </host>
</nmaprun>`;
}

function reportField(side, label, native) {
  const picker = native
    ? typeof window.AndroidCourse.importInventoryReport === 'function'
      ? `<button class="button secondary" type="button" data-report-pick="${side}">Choose ${label.toLowerCase()} XML</button>`
      : ''
    : `<label class="field-label" for="inventory-file-${side}">Choose ${label.toLowerCase()} XML</label>
       <input class="field" id="inventory-file-${side}" type="file" accept=".xml,text/xml,application/xml" data-report-file="${side}">`;
  return `<section class="card">
    <label class="field-label" for="inventory-${side}">${label} XML</label>
    <textarea class="field" id="inventory-${side}" rows="5" spellcheck="false" autocomplete="off" wrap="off"
      placeholder="Paste Nmap XML here"></textarea>
    ${picker}
  </section>`;
}

export function inventoryView(native) {
  return `<div class="page-head">
    <a class="text-link" href="#track/nmap/3">Nmap XML lesson</a>
    <h1>Compare Nmap inventories</h1>
    <p class="lead">Compare saved TCP, UDP, and SCTP results. Use reports from the same targets and observation point.</p>
  </div>
  <form class="inventory-form" id="inventory-form">
    <p class="muted small">Use UTF-8 XML up to 2 MiB per report. Reports stay in this page during the comparison.</p>
    <div class="grid two">${Object.entries(SIDES).map(([side, label]) => reportField(side, label, native)).join('')}</div>
    <div class="button-row">
      <button class="button" type="submit">Compare reports</button>
      <button class="button secondary" type="button" data-report-samples>Load sample reports</button>
      <button class="button subtle" type="reset">Clear reports</button>
    </div>
    <p id="inventory-status" class="inventory-status" role="status"></p>
  </form>
  <section class="inventory-results" id="inventory-results" aria-labelledby="inventory-heading" hidden>
    <h2 id="inventory-heading">Port observations</h2>
    <div class="stats" id="inventory-counts"></div>
    <p class="muted small" id="inventory-grouped"></p>
    <p class="alert" id="inventory-scope" hidden></p>
    <label class="field-label" for="inventory-filter">Show rows</label>
    <select class="field" id="inventory-filter">
      <option value="differences">Differences</option>
      <option value="all">All rows</option>
      ${Object.entries(CHANGE_LABELS).map(([key, label]) => `<option value="${key}">${label}</option>`).join('')}
    </select>
    <p class="small muted" id="inventory-range" role="status"></p>
    <div class="table-wrap" id="inventory-table" tabindex="0" role="region" aria-label="Nmap port comparison">
      <table>
        <thead><tr><th scope="col">Address</th><th scope="col">Port</th><th scope="col">Baseline</th>
          <th scope="col">Follow-up</th><th scope="col">Result</th></tr></thead>
        <tbody></tbody>
      </table>
    </div>
    <div class="button-row" id="inventory-paging" hidden>
      <button class="button secondary" type="button" id="inventory-previous">Previous page</button>
      <button class="button secondary" type="button" id="inventory-next">Next page</button>
    </div>
  </section>`;
}

export function receiveInventoryReport(id, text, error) {
  document.querySelector('#inventory-form')?.dispatchEvent(
    new CustomEvent('inventory-report', { detail: { id, text, error } }),
  );
}

function readSide(side, field) {
  try {
    return readNmapReport(field.value);
  } catch (error) {
    throw new Error(`${SIDES[side]} XML. ${error.message}`);
  }
}

function groupedStates(report) {
  return Array.from(report.grouped, ([state, count]) => `${count.toLocaleString()} ${state}`).join(', ') || 'none';
}

export function bindInventory(root) {
  const form = root.querySelector('#inventory-form');
  const baselineField = form.querySelector('#inventory-baseline');
  const followUpField = form.querySelector('#inventory-followUp');
  const fields = { baseline: baselineField, followUp: followUpField };
  const status = form.querySelector('#inventory-status');
  const busyControls = form.querySelectorAll('button, input[type=file]');
  const results = root.querySelector('#inventory-results');
  const totals = results.querySelector('#inventory-counts');
  const grouped = results.querySelector('#inventory-grouped');
  const scope = results.querySelector('#inventory-scope');
  const filter = results.querySelector('#inventory-filter');
  const range = results.querySelector('#inventory-range');
  const table = results.querySelector('#inventory-table');
  const body = table.querySelector('tbody');
  const paging = results.querySelector('#inventory-paging');
  const previous = paging.querySelector('#inventory-previous');
  const next = paging.querySelector('#inventory-next');
  let comparison = null;
  let page = 0;
  let pendingRead = null;

  function discardResults() {
    comparison = null;
    results.hidden = true;
    body.replaceChildren();
    totals.replaceChildren();
    grouped.textContent = '';
    scope.textContent = '';
    range.textContent = '';
    status.textContent = '';
  }

  function showRows() {
    const selected = filter.value;
    const rows = comparison.rows.filter(row => selected === 'all' ||
      (selected === 'differences' ? row.change !== 'unchanged' : row.change === selected));
    const start = page * PAGE_SIZE;
    const visible = rows.slice(start, start + PAGE_SIZE);
    range.textContent = rows.length
      ? `Showing ${start + 1}–${start + visible.length} of ${rows.length.toLocaleString()}`
      : 'No rows match this view.';
    table.hidden = rows.length === 0;
    body.innerHTML = visible.map(row => `<tr>
      <td><code>${e(row.address)}</code></td><td>${row.port}/${e(row.protocol)}</td>
      <td>${row.before ? e(row.before) : '<span class="muted">No explicit row</span>'}</td>
      <td>${row.after ? e(row.after) : '<span class="muted">No explicit row</span>'}</td>
      <td>${CHANGE_LABELS[row.change]}</td>
    </tr>`).join('');
    paging.hidden = rows.length <= PAGE_SIZE;
    previous.disabled = page === 0;
    next.disabled = start + PAGE_SIZE >= rows.length;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (pendingRead) return;
    discardResults();
    try {
      const baseline = readSide('baseline', baselineField);
      const followUp = readSide('followUp', followUpField);
      comparison = compareNmapReports(baseline, followUp);
      totals.innerHTML = Object.entries(CHANGE_LABELS).map(([key, label]) =>
        `<div class="stat" data-count="${key}"><strong>${comparison.counts[key].toLocaleString()}</strong><span>${label}</span></div>`,
      ).join('');
      grouped.textContent = `Grouped XML counts. Baseline ${groupedStates(baseline)}. Follow-up ${groupedStates(followUp)}.`;
      scope.textContent = !baseline.scope || !followUp.scope
        ? 'Scope metadata is missing. Check the original run details before interpreting differences.'
        : baseline.scope !== followUp.scope
          ? 'Declared scan methods, protocols, or port lists differ. Check scope before interpreting differences.'
          : '';
      scope.hidden = !scope.textContent;
      page = 0;
      filter.value = 'differences';
      showRows();
      results.hidden = false;
      status.textContent = `Compared ${comparison.rows.length.toLocaleString()} explicit endpoints.`;
    } catch (error) {
      status.textContent = error.message;
    }
  });

  filter.addEventListener('change', () => {
    page = 0;
    showRows();
  });
  previous.addEventListener('click', () => {
    page--;
    showRows();
  });
  next.addEventListener('click', () => {
    page++;
    showRows();
  });

  form.querySelector('[data-report-samples]').addEventListener('click', () => {
    baselineField.value = sampleReport(false);
    followUpField.value = sampleReport(true);
    discardResults();
    status.textContent = 'Sample reports loaded.';
  });
  form.addEventListener('reset', discardResults);
  for (const field of Object.values(fields)) field.addEventListener('input', discardResults);

  function startRead(side) {
    const id = ++readSequence;
    pendingRead = { id, side };
    for (const control of busyControls) control.disabled = true;
    fields[side].readOnly = true;
    status.textContent = `Reading ${SIDES[side].toLowerCase()} XML…`;
    return id;
  }

  function finishRead(id, text, error) {
    if (!form.isConnected || pendingRead?.id !== id) return;
    const { side } = pendingRead;
    pendingRead = null;
    for (const control of busyControls) control.disabled = false;
    fields[side].readOnly = false;
    if (error) {
      status.textContent = error === 'cancelled' ? '' : `${SIDES[side]} XML. ${READ_ERRORS[error]}`;
      return;
    }
    fields[side].value = text;
    discardResults();
    status.textContent = `${SIDES[side]} XML loaded.`;
  }

  for (const fileInput of form.querySelectorAll('[data-report-file]')) {
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files[0];
      fileInput.value = '';
      if (!file || pendingRead) return;
      const id = startRead(fileInput.dataset.reportFile);
      if (file.size > MAX_REPORT_BYTES) {
        finishRead(id, '', 'too-large');
        return;
      }
      let text;
      try {
        text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer());
      } catch {
        finishRead(id, '', 'read-failed');
        return;
      }
      finishRead(id, text, null);
    });
  }

  for (const picker of form.querySelectorAll('[data-report-pick]')) {
    picker.addEventListener('click', () => {
      if (pendingRead) return;
      const id = startRead(picker.dataset.reportPick);
      window.AndroidCourse.importInventoryReport(id);
    });
  }
  form.addEventListener('inventory-report', event => {
    const { id, text, error } = event.detail;
    finishRead(id, text, error);
  });
}
