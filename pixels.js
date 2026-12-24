// 目錄頁的像素圖：書卷、櫃子的木板、兩扇櫃門
export const PARCHMENT = ['#7c5630', '#b48c50', '#e0c488', '#f8e8bc', '#ecd49c', '#c8a468', '#94683a'];
export const IN_SHADE = ['#38241a', '#543a28', '#6a4c34', '#785840', '#6c4e38', '#523826', '#3a261c'];
const WOOD = ['#2c1810', '#5c3a22', '#8c6038', '#c0905a'];
const GOLD = ['#5c3412', '#a86a24', '#d99a38', '#ffcf7a', '#fff0c4'];

const speckle = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// 立著的書卷：上下露出木軸，中間是捲起來的羊皮，下面繫一條帶子
export function drawScroll(canvas, width, height, { ramp, ribbon, seed, share = 0 }) {
  canvas.width = width; canvas.height = height; const pen = canvas.getContext('2d'), random = speckle(seed + 7), dot = (x, y, w, h, colour) => { pen.fillStyle = colour; pen.fillRect(x, y, w, h); }, middle = Math.floor(width / 2), top = 8, bottom = height - 8;
  for (const [y, tip] of [[0, 1], [height - 8, -1]]) { dot(middle - 2, y, 5, 8, WOOD[1]); dot(middle - 1, y, 1, 8, WOOD[3]); const knob = tip > 0 ? y : y + 4; dot(middle - 4, knob, 9, 4, WOOD[0]); dot(middle - 3, knob, 7, 3, WOOD[2]); dot(middle - 2, knob, 2, 1, WOOD[3]); }
  for (let x = 1; x < width - 1; x++) { const across = (x - 1) / (width - 3), tone = ramp[Math.min(6, Math.floor(across * 7))], start = top + (x < 3 || x > width - 4 ? 1 : 0); dot(x, start, 1, bottom - top - (start - top) * 2, tone); }
  for (let count = width * 4; count > 0; count--) { const x = 1 + Math.floor(random() * (width - 2)), tone = Math.min(6, Math.floor((x - 1) / (width - 3) * 7)); dot(x, top + 2 + Math.floor(random() * (bottom - top - 4)), 1, 1 + Math.floor(random() * 2), ramp[Math.max(0, Math.min(6, tone + (random() < 0.5 ? -1 : 1)))]); }
  for (let x = 2; x < width - 2; x += 2) dot(x, top, 1, 1, ramp[0]); dot(1, bottom - 1, width - 2, 1, ramp[0]);
  const band = bottom - 11; dot(0, band, width, 5, ribbon); dot(0, band, width, 1, 'rgba(255,255,255,.28)'); dot(0, band + 4, width, 1, 'rgba(0,0,0,.35)'); dot(middle - 1, band - 1, 3, 7, ribbon); dot(middle - 2, band + 6, 2, 4, ribbon); dot(middle + 1, band + 6, 2, 3, ribbon);
  if (share > 0) { const length = 6 + Math.round(share * (bottom - top - 24)); dot(width - 7, top - 4, 4, length + 4, '#b8301e'); dot(width - 7, top - 4, 1, length + 4, '#e8603c'); dot(width - 6, top + length - 1, 2, 1, ramp[3]); } // 書籤：走過越多，垂得越長
}
// 書櫃：背板、層板和板子的影子
export function woodTile(height, plank) {
  const canvas = document.createElement('canvas'); canvas.width = 128; canvas.height = height; const pen = canvas.getContext('2d'), random = speckle(height * 31 + 5), dot = (x, y, w, h, colour) => { pen.fillStyle = colour; pen.fillRect(x, y, w, h); }, board = height - plank;
  dot(0, 0, 128, board, '#2c1710'); for (let x = 0; x < 128; x += 32) { dot(x, 0, 1, board, '#180b07'); dot(x + 1, 0, 1, board, '#3a2016'); } for (let line = 0; line < 60 && board > 0; line++) dot(Math.floor(random() * 128), Math.floor(random() * board), 1, 3 + Math.floor(random() * 12), random() < 0.5 ? '#331c13' : '#25120c');
  for (let y = 0; y < Math.min(12, board); y++) dot(0, y, 128, 1, `rgba(0,0,0,${0.5 * (1 - y / 12)})`);
  dot(0, board, 128, plank, '#5b3320'); dot(0, board, 128, 1, '#c08a54'); dot(0, board + 1, 128, 1, '#8c5834'); dot(0, height - 1, 128, 1, '#22100a'); for (let line = 0; line < plank * 5; line++) dot(Math.floor(random() * 128), board + 2 + Math.floor(random() * Math.max(1, plank - 4)), 4 + Math.floor(random() * 16), 1, random() < 0.5 ? '#6a3e26' : '#4c2919');
  return `url(${canvas.toDataURL()})`;
}

// ── 櫃門 ──
const painter = canvas => { const pen = canvas.getContext('2d'); return (x, y, w, h, colour) => { pen.fillStyle = colour; pen.fillRect(Math.round(x), Math.round(y), w, h); }; };
// 舊約：會幕裡的七燈臺（出埃及記 25 章）。圖寬 72、高 72，畫在 (left, top)
function carveLampstand(dot, left, top) {
  const at = (x, y, w, h, tone) => dot(left + x, top + y, w, h, GOLD[tone]), centre = 36, lampRow = 26;
  for (let y = 0; y < 30; y++) for (let x = -30; x <= 30; x++) for (const radius of [9, 18, 27]) { const away = Math.hypot(x, y) - radius; if (Math.abs(away) <= 1.3) at(centre + x, lampRow + y, 1, 1, away < -0.4 ? 3 : away < 0.6 ? 2 : 1); }
  at(centre - 1, 24, 3, 40, 2); at(centre - 1, 24, 1, 40, 3); at(centre + 1, 24, 1, 40, 1);
  for (const knop of [35, 44, 53]) { at(centre - 3, knop - 1, 7, 3, 2); at(centre - 3, knop - 1, 6, 1, 4); at(centre - 2, knop + 2, 5, 1, 1); }
  [7, 9, 13, 19, 23].forEach((width, step) => { at(centre - (width - 1) / 2, 62 + step * 2, width, 2, 2); at(centre - (width - 1) / 2, 62 + step * 2, width - 1, 1, step % 2 ? 3 : 4); });
  for (const offset of [-27, -18, -9, 0, 9, 18, 27]) { const x = centre + offset; at(x - 3, 21, 7, 2, 3); at(x - 3, 21, 6, 1, 4); at(x - 2, 23, 5, 2, 2); at(x - 1, 25, 3, 1, 1); [1, 1, 3, 3, 5, 5, 5, 3].forEach((width, step) => { dot(left + x - (width - 1) / 2, top + 13 + step, width, 1, '#f08a30'); if (step > 1) dot(left + x - (width > 3 ? 1 : 0), top + 13 + step, width > 3 ? 3 : 1, 1, step > 3 ? '#fff6d8' : '#ffd878'); }); }
}
// 新約：清晨山上空著的十字架
function carveCross(dot, left, top) {
  const centre = 36, horizon = 56, hill = x => horizon + ((x - centre) ** 2) / 110;
  for (let y = 4; y < 72; y++) for (let x = -8; x < 81; x++) { if (y > hill(x)) continue; const away = Math.hypot(x - centre, y - 50), ray = Math.floor((Math.atan2(y - 50, x - centre) + Math.PI) / (Math.PI / 14)) % 2; if (away < 15) dot(left + x, top + y, 1, 1, away < 12 ? '#f0a840' : '#c87828'); else if (away < 46 && ray && (away < 36 || (x + y) % 2)) dot(left + x, top + y, 1, 1, away < 26 ? '#7a4418' : away < 36 ? '#5a3214' : '#46260f'); }
  dot(left + centre - 2, top + 8, 5, 52, '#ffe6ac'); dot(left + centre + 2, top + 8, 1, 52, '#b87c34'); dot(left + centre - 2, top + 8, 1, 52, '#fff8e0'); dot(left + centre - 16, top + 19, 33, 5, '#ffe6ac'); dot(left + centre - 16, top + 19, 33, 1, '#fff8e0'); dot(left + centre - 16, top + 23, 33, 1, '#b87c34'); dot(left + centre + 16, top + 19, 1, 5, '#b87c34');
  for (let x = -8; x < 81; x++) { const ridge = Math.round(hill(x)); dot(left + x, top + ridge, 1, 72 - ridge, '#4a2a12'); dot(left + x, top + ridge, 1, 1, '#e09a44'); dot(left + x, top + ridge + 1, 1, 1, '#8c5624'); }
}
const CARVINGS = { old: carveLampstand, new: carveCross };
// 一扇門：直的香柏木板、雕著圖的壁龕、外側的鉸鍊、內側的銅環。niche 是壁龕在門上的位置
export function drawDoor(canvas, width, height, { testament, hingeOnLeft, niche }) {
  canvas.width = width; canvas.height = height; const dot = painter(canvas), random = speckle(testament.length * 977 + width), planks = Math.max(3, Math.round(width / 26));
  dot(0, 0, width, height, '#5b3320');
  for (let line = 0; line < width * height / 26; line++) dot(random() * width, random() * height, 1, 3 + Math.floor(random() * 14), random() < 0.5 ? '#643a25' : '#51301d');
  for (let plank = 1; plank < planks; plank++) { const x = Math.round(plank * width / planks); dot(x, 0, 1, height, '#381d12'); dot(x + 1, 0, 1, height, '#754631'); }
  for (const y of [0, height - 9]) { dot(0, y, width, 9, '#6b3f27'); dot(0, y, width, 1, '#c08a54'); dot(0, y + 8, width, 1, '#2c1710'); for (let line = 0; line < width / 3; line++) dot(random() * width, y + 2 + random() * 5, 4 + Math.floor(random() * 12), 1, random() < 0.5 ? '#784830' : '#5a3320'); }
  dot(0, 0, 1, height, '#c08a54'); dot(width - 1, 0, 1, height, '#22100a');
  const plate = width < 88 ? 11 : 15, hinge = hingeOnLeft ? 0 : width - plate; for (const y of [15, height - 24]) { dot(hinge, y, plate, 8, '#22100a'); dot(hinge + 1, y + 1, plate - 2, 6, GOLD[1]); dot(hinge + 1, y + 1, plate - 2, 1, GOLD[3]); for (const nail of [2, plate - 4]) dot(hinge + nail, y + 3, 2, 2, GOLD[0]); }
  const ringX = hingeOnLeft ? width - 11 : 10, ringY = niche.ring; for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) { const away = Math.hypot(x, y); if (away > 3.6 && away < 6.2) dot(ringX + x, ringY + y, 1, 1, away > 5.4 ? GOLD[0] : x + y < 0 ? GOLD[3] : GOLD[1]); } dot(ringX - 2, ringY - 8, 5, 4, GOLD[2]); dot(ringX - 2, ringY - 8, 5, 1, GOLD[4]);
  const arch = niche.width / 2, inside = (x, y, inset) => { const across = x + 0.5 - arch, reach = arch - inset; return Math.abs(across) < reach && y < niche.height - inset && (y >= arch || Math.hypot(across, y + 0.5 - arch) < reach); };
  for (let y = 0; y < niche.height; y++) for (let x = 0; x < niche.width; x++) { if (!inside(x, y, 0)) continue; const glow = 1 - Math.hypot(x - arch, y - niche.height * 0.5) / (niche.height * 0.62), tone = !inside(x, y, 1) ? (x < arch && y < niche.height - 2 ? '#2c1710' : '#c08a54') : !inside(x, y, 3) ? '#80502f' : !inside(x, y, 4) ? '#120805' : glow > 0.62 ? '#3c2012' : glow > 0.36 && (glow > 0.46 || (x + y) % 2) ? '#301a10' : '#23120b'; dot(niche.left + x, niche.top + y, 1, 1, tone); }
  const pen = canvas.getContext('2d'); pen.save(); pen.beginPath(); pen.rect(niche.left + 4, niche.top, niche.width - 8, niche.height - 4); pen.clip(); CARVINGS[testament](dot, niche.left + Math.round((niche.width - 72) / 2), niche.top + niche.height - 76); pen.restore(); // 圖立在壁龕的底上，窄的門就裁掉兩邊
}
