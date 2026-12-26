// Links the lines an agent reads to their places on the screenshot, both ways.
const shot = document.getElementById('shot'), box = document.getElementById('box');
const lines = [...document.querySelectorAll('#lines li')].map(li => ({ li, b: li.dataset.b.split(' ').map(Number) }));
function show(l) {
  for (const o of lines) o.li.classList.toggle('on', o === l);
  const [x, y, w, h] = l.b;
  Object.assign(box.style, { left: x / 7.48 + '%', top: y / 8.56 + '%', width: w / 7.48 + '%', height: h / 8.56 + '%' });
  box.hidden = false;
}
for (const l of lines) {
  l.li.tabIndex = 0;
  for (const e of ['pointerenter', 'focus', 'click']) l.li.addEventListener(e, () => show(l));
}
for (const e of ['pointermove', 'click']) shot.addEventListener(e, ev => {
  const r = shot.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * 748, y = (ev.clientY - r.top) / r.height * 856;
  const hit = lines.find(({ b }) => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3]);
  if (hit) show(hit);
});
show(lines[8]);

const copy = document.getElementById('copy');
copy.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(document.getElementById('cmds').innerText); copy.textContent = 'Copied'; }
  catch { getSelection().selectAllChildren(document.getElementById('cmds')); copy.textContent = 'Selected'; }
  setTimeout(() => copy.textContent = 'Copy', 2000);
});
