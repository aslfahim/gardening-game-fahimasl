// SUNROOT VALLEY — boot and frame loop. One canvas, one requestAnimationFrame
// loop, mouse + keyboard in. ?shot= stages a fixed scene for screenshots;
// ?seed= picks a deterministic start for repeatable renders.
import { newGame } from './state.js';
import { render, W, H } from './render.js';
import { handleClick, handleKey } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const state = newGame();
const ui = { mouse: { x: -100, y: -100 }, mouseInside: false };

// ?seed= lets a render be repeated exactly; ?shot= stages a fixed scene.
const params = new URLSearchParams(location.search);
const seedParam = params.get('seed');
if (seedParam !== null) {
  let s = Number(seedParam) >>> 0 || 1;
  Math.random = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const shot = params.get('shot');
if (shot) {
  stageShot(state, shot);
  // Park the cursor over a just-sown bed so the watering can shows in hand
  // on the cover shot (a static screenshot has no real mouse).
  ui.mouse = { x: 310, y: 480 };
  ui.mouseInside = true;
}

function toCanvas(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * W,
    y: ((e.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('mousemove', (e) => {
  const p = toCanvas(e);
  ui.mouse = p;
  ui.mouseInside = true;
});
canvas.addEventListener('mouseleave', () => { ui.mouseInside = false; });
canvas.addEventListener('click', (e) => {
  const p = toCanvas(e);
  handleClick(state, p.x, p.y);
});
window.addEventListener('keydown', (e) => {
  if ([' ', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.preventDefault();
  handleKey(state, e.key);
});

function frame() {
  render(ctx, state, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
