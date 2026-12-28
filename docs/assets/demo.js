/*! AceMagic S1 Display · Browser demo with synthetic metrics.
 * Copyright (c) 2026 Merlin Lietz and contributors
 * SPDX-License-Identifier: GPL-3.0-only
 */
import { metricsKit, otherScreens, instrumentScreen, screens } from './s1-renderers.js';

const root = document.getElementById('ml-s1-preview');
const find = (key) => root.querySelector('#ml-s1-' + key);
const canvas = root.querySelector('canvas'),
  ctx = canvas.getContext('2d');
const optionsBox = find('design'),
  loadInput = find('load'),
  actions = Array.from(root.querySelectorAll('button[data-situation]'));
for (const screen of screens) optionsBox.add(new Option(screen.name, screen.id));
const scenarios = {
  normal: {
    label: 'ONLINE',
    text: 'Eine VM und alle drei Container laufen. Das letzte Backup ist zwei Stunden alt.'
  },
  container: {
    label: 'WARNING',
    text: 'Zwei von drei Containern laufen. Der Host selbst ist weiterhin erreichbar.'
  },
  backup: {
    label: 'WARNING',
    text: 'Das letzte Backup ist 42 Stunden alt. Die Warnschwelle liegt bei 36 Stunden.'
  },
  offline: {
    label: 'OFFLINE',
    text: 'Der Host ist nicht erreichbar. Die letzten bekannten Messwerte bleiben stehen.'
  }
};
const current = { design: 'instrument', situation: 'normal', cpu: 26, previous: 'normal' };
function draw() {
  const { design, situation, cpu, previous } = current;
  const data = scenarios[situation],
    offline = situation === 'offline';
  // A lost connection preserves the previous sample until the host returns.
  const last = offline ? previous : situation;
  const container = last === 'container',
    stale = last === 'backup';
  const metrics = metricsKit.normalizeMetrics({
    hostConnected: !offline,
    healthLevel: offline ? 'critical' : container || stale ? 'warning' : 'ok',
    healthMessage: offline
      ? 'HOST OFFLINE'
      : container
        ? 'CT OFFLINE'
        : stale
          ? 'BACKUP AGING'
          : 'ALL SYSTEMS HEALTHY',
    cpuPercent: cpu,
    cpuTempC: 51,
    memoryPercent: 43,
    memoryUsedGb: 6.9,
    memoryMeasured: true,
    storagePercent: 32,
    vmCount: 1,
    vmTotal: 1,
    ctCount: container ? 2 : 3,
    ctTotal: 3,
    uptimeDays: 4,
    uptimeHours: 15,
    backupState: stale ? 'warning' : 'ok',
    backupAgeHours: stale ? 42 : 2,
    backupMessage: stale ? 'BACKUP AGING' : 'BACKUP OK'
  });
  const sample = (values) => values.map((value, i) => ({ time: i * 15000, value }));
  const history = {
    cpu: sample([9, 14, 28, 21, 24, 17, 12, 16, 24, 35, 28, 42, 29, 25, 31, 54, 31, 34, 22, cpu]),
    memory: sample([26, 23, 25, 30, 31, 32, 28, 29, 30, 37, 43, 38, 33, 40, 52, 48, 42, 44, 40, 43])
  };
  ctx.save();
  ctx.setTransform(3, 0, 0, 3, 0, 0);
  ctx.clearRect(0, 0, 170, 320);
  if (design === 'instrument') instrumentScreen.render(ctx, metrics, history);
  else otherScreens.render(ctx, design, metrics, history);
  ctx.restore();
  const index = screens.findIndex((d) => d.id === design);
  optionsBox.value = design;
  find('count').textContent = index + 1 + ' von ' + screens.length;
  for (const action of actions)
    action.setAttribute('aria-pressed', String(action.dataset.situation === situation));
  if (loadInput.valueAsNumber !== cpu) loadInput.valueAsNumber = cpu;
  loadInput.disabled = offline;
  find('value').textContent = cpu + ' %';
  const message = data.text;
  if (find('note').textContent !== message) find('note').textContent = message;
  canvas.setAttribute(
    'aria-label',
    screens[index].name +
      ', ' +
      data.label +
      '. ' +
      message +
      ' CPU ' +
      cpu +
      ' Prozent, RAM 43 Prozent, Speicherbelegung 32 Prozent.'
  );
}
function change(delta) {
  const i = screens.findIndex((d) => d.id === current.design);
  current.design = screens[(i + delta + screens.length) % screens.length].id;
  draw();
}
find('prev').addEventListener('click', () => change(-1));
find('next').addEventListener('click', () => change(1));
optionsBox.addEventListener('change', () => {
  current.design = optionsBox.value;
  draw();
});
actions.forEach((action) =>
  action.addEventListener('click', () => {
    current.situation = action.dataset.situation;
    if (current.situation !== 'offline') current.previous = current.situation;
    draw();
  })
);
loadInput.addEventListener('input', () => {
  if (!loadInput.disabled) {
    current.cpu = loadInput.valueAsNumber;
    draw();
  }
});

draw();
