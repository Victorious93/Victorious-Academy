// Victorious Framework. Idealized series circuit for offline practice.
export function currentMilliAmps(resistance, closed) {
  if (![330, 1000].includes(resistance)) throw new RangeError('Unknown lab resistor');
  return closed ? (3.3 - 2.0) * 1000 / resistance : 0;
}

export function ledLabWidget() {
  return `<p>Predict the current, change the resistor, then open the return path. The model assumes an ideal 3.3 V supply and a red LED with a 2.0 V forward drop while conducting.</p>
      <p>Series loop: positive supply → resistor → LED anode → LED cathode → switch → supply return.</p>
      <div class="field-row">
        <label>Series resistor <select class="field" id="led-resistor"><option value="330">330 Ω</option><option value="1000">1 kΩ</option></select></label>
        <label><input type="checkbox" id="led-closed" checked> Return path connected</label>
      </div>
      <div class="led-diagram" aria-hidden="true"></div>
      <p id="led-result" role="status"></p>
      <details><summary>Explain the result</summary>
        <p>With the switch closed, the resistor drops 1.3 V. Divide that voltage by the resistance to find the current. A larger resistance reduces current. An open switch breaks the loop, so the current falls to zero even though the supply is still on.</p>
        <p>This exercise uses a simplified LED model. Actual current and brightness depend on the part and operating conditions.</p>
      </details>`;
}

export function ledLabView() {
  return `<article class="reader">
    <a class="text-link" href="#labs">Practice lab library</a>
    <div class="page-head"><h1>Diagnose a status LED</h1></div>
    <div class="reader-body">
      ${ledLabWidget()}
      <p><a class="text-link" href="#track/electronics">Continue in the Electronics Starter track →</a></p>
    </div>
  </article>`;
}

export function bindLedLab(root) {
  const resistor = root.querySelector('#led-resistor');
  const closed = root.querySelector('#led-closed');
  const result = root.querySelector('#led-result');
  const diagram = root.querySelector('.led-diagram');
  let stage;
  let paint = () => {};
  let observer;
  const update = () => {
    const resistance = Number(resistor.value);
    const current = currentMilliAmps(resistance, closed.checked);
    result.textContent = closed.checked
      ? `Closed loop · ${current.toFixed(1)} mA · LED on`
      : 'Open return · 0.0 mA · LED off';
    paint(resistance, closed.checked);
  };
  resistor.addEventListener('change', update);
  closed.addEventListener('change', update);
  update();

  // The text and controls also work if canvas or the bundled library is unavailable.
  import('./vendor/konva/konva.min.js').then(() => {
    if (!diagram.isConnected) return;
    const {Stage, Layer, Line, Circle, Text} = globalThis.Konva;
    const layer = new Layer({listening: false});
    stage = new Stage({container: diagram, width: 360, height: 150});
    stage.add(layer);
    paint = (resistance, connected) => {
      const width = Math.min(520, diagram.clientWidth);
      if (!width) return;
      const scale = width / 360;
      stage.size({width, height: 150 * scale});
      stage.scale({x: scale, y: scale});
      layer.destroyChildren();
      const ink = getComputedStyle(root).color;
      const wire = (...points) => layer.add(new Line({points, stroke: ink, strokeWidth: 2, lineJoin: 'round'}));
      const label = (x, y, text) => layer.add(new Text({x, y, text, fill: ink, fontSize: 14}));
      wire(32, 55, 100, 55, 106, 46, 115, 64, 124, 46, 133, 64, 142, 46, 148, 55, 235, 55);
      layer.add(new Circle({x: 247, y: 55, radius: 12, fill: connected ? '#f65054' : '#666', stroke: ink, strokeWidth: 2}));
      wire(259, 55, 328, 55, 328, 114, 219, 114);
      wire(182, 114, 32, 114, 32, 55);
      wire(182, 114, connected ? 219 : 213, connected ? 114 : 96);
      label(25, 20, '3.3 V');
      label(101, 20, `${resistance} Ω`);
      label(233, 20, 'LED');
      label(170, 129, 'Return switch');
      layer.draw();
    };
    observer = new ResizeObserver(update);
    observer.observe(diagram);
    update();
  }).catch(() => {});
  return () => {
    observer?.disconnect();
    stage?.destroy();
  };
}
