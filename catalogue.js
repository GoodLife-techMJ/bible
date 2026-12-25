// 聖經六十六卷的目錄：先選舊約或新約，再從書櫃上挑一卷。
// 網址：沒有井號是兩扇門，#old、#new 是打開的書櫃，#genesis 這類是直接選好那一卷（遊戲裡的「目錄」就連到這裡）
import { SITE, SECTIONS } from './books.js';
import { PARCHMENT, IN_SHADE, drawScroll, woodTile, drawDoor } from './pixels.js';

const $ = id => document.getElementById(id), element = (tag, properties = {}) => Object.assign(document.createElement(tag), properties);
const BOOKS = SECTIONS.flatMap(({ books }) => books), MEMORY = 'bible-catalogue';
const TESTAMENTS = [['old', '舊約'], ['new', '新約']].map(([id, name]) => { const books = SECTIONS.filter(({ testament }) => testament === name).flatMap(section => section.books); return { id, name, books, open: books.filter(({ open }) => open) }; });
const testamentOf = book => TESTAMENTS.find(({ books }) => books.includes(book));
// 每一類書卷繫的帶子顏色
const RIBBONS = ['#b8402c', '#c8842c', '#2f8f8a', '#7a56a8', '#a84c74', '#3c78c0', '#5c8c3c', '#c0a030'], ribbonOf = book => RIBBONS[SECTIONS.findIndex(({ books }) => books.includes(book))];
const lookOf = book => ({ ramp: book.open ? PARCHMENT : IN_SHADE, ribbon: book.open ? ribbonOf(book) : '#5c3c2c', seed: BOOKS.indexOf(book) + 1, share: journeyOf(book).share });

// ── 讀書：每一卷遊戲把進度存在同一個網站的瀏覽器裡，目錄直接讀 ──
const stored = key => { try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch { return {}; } };
function journeyOf({ saveKey, chapters, unit = '章' }) {
  const { at, read = {} } = saveKey ? stored(saveKey) : {}, walked = Object.keys(read).filter(chapter => read[chapter]?.length).length;
  return { walked, share: walked / chapters, text: at?.[0] ? `上次走到第 ${at[0]} ${unit}` : walked >= chapters ? '走完了' : walked ? `走過 ${walked} ${unit}` : '' };
}

// ── 兩扇門 ──
const readyText = ({ open }) => open.length ? `可以走 ${open.length} 卷` : '還沒開放';
function buildDoors() {
  $('doors').replaceChildren(...TESTAMENTS.map(testament => {
    const bay = element('div', { className: 'bay' }), door = element('a', { className: 'door', href: '#' + testament.id }), label = element('span', { className: 'label' }); label.append(element('b', { textContent: testament.name }), element('span', { textContent: `${testament.books.length} 卷` }), element('span', { textContent: readyText(testament) }));
    door.append(element('canvas'), element('span', { className: 'niche' }), label); door.onclick = event => { if (event.metaKey || event.ctrlKey || event.shiftKey) return; event.preventDefault(); openDoor(bay, testament); }; bay.append(element('canvas'), door); return bay;
  }));
}
// 門的大小跟著畫面，圖也跟著重畫；像素的大小整扇門一致
function drawDoors() {
  if (document.body.dataset.view !== 'doors') return;
  [...$('doors').children].forEach((bay, index) => {
    const [behind, door] = bay.children, [canvas, space, label] = door.children, unit = Math.max(2, Math.floor(Math.min(space.offsetWidth / 86, space.offsetHeight / 100))); door.style.setProperty('--unit', unit + 'px'); const width = Math.round(bay.offsetWidth / unit), height = Math.round(bay.offsetHeight / unit), room = Math.floor(space.offsetHeight / unit);
    const niche = { width: Math.min(82, Math.floor(space.offsetWidth / unit) - 8), height: Math.min(108, room - 20) }; niche.left = Math.round((space.offsetLeft + space.offsetWidth / 2) / unit - niche.width / 2); niche.top = Math.round((space.offsetTop + space.offsetHeight / 2) / unit - niche.height / 2) + 1; niche.ring = Math.round((label.offsetTop + label.offsetHeight / 2) / unit) - 4;
    drawDoor(canvas, width, height, { testament: TESTAMENTS[index].id, hingeOnLeft: !index, niche }); drawInside(behind, width, height, TESTAMENTS[index]);
  });
}
// 門後面看得見的書卷
function drawInside(canvas, width, height, { books }) {
  canvas.width = width; canvas.height = height; const pen = canvas.getContext('2d'), tall = 62, roll = document.createElement('canvas'); let x = 5, floor = Math.min(height, tall + 14);
  for (const book of books) { const wide = thickness(book.chapters) / 2; if (x + wide > width - 4) { x = 5; floor += tall + 20; if (floor > height) return; } drawScroll(roll, wide, tall, lookOf(book)); if (x === 5) { pen.fillStyle = '#5b3320'; pen.fillRect(0, floor, width, 8); pen.fillStyle = '#c08a54'; pen.fillRect(0, floor, width, 1); } pen.drawImage(roll, x, floor - tall); x += wide + 3; }
}
function openDoor(bay, { id }) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { location.hash = id; return; }
  bay.classList.add('opening'); setTimeout(() => { location.hash = id; }, 620);
}

// ── 書櫃 ──
const readSize = name => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)), thickness = chapters => 2 * Math.round((27 + 4 * Math.sqrt(chapters)) / 2); // 章數越多，書卷越厚
function buildCabinet(testament) {
  const cabinet = $('cabinet'), scrollHeight = readSize('--scroll') / 2, other = TESTAMENTS.find(({ id }) => id !== testament.id); cabinet.replaceChildren(); document.documentElement.style.setProperty('--row-image', woodTile(readSize('--row') / 2, 10)); document.documentElement.style.setProperty('--board', woodTile(19, 19));
  SECTIONS.filter(section => section.testament === testament.name).forEach(section => {
    const heading = element('h3', { textContent: section.name }); heading.append(element('span', { textContent: `${section.books.length} 卷` })); const shelf = element('ul', { className: 'shelf' });
    section.books.forEach(book => { const button = element('button', { type: 'button', className: 'scroll' + (book.open ? ' open' : '') }), canvas = element('canvas'), item = element('li'); button.dataset.id = book.id; button.style.setProperty('--wide', thickness(book.chapters) + 'px'); button.setAttribute('aria-label', `${book.name}，${book.chapters}章${book.open ? '' : '，還沒開放'}`); drawScroll(canvas, thickness(book.chapters) / 2, scrollHeight, lookOf(book)); button.append(canvas, element('span', { textContent: book.name, className: book.name.length > 6 ? 'long' : '' })); button.onclick = () => select(book); item.append(button); shelf.append(item); }); cabinet.append(heading, shelf);
  });
  cabinet.append(element('a', { className: 'other', href: '#' + other.id, textContent: `看${other.name}　${other.books.length} 卷` }));
}

// ── 選一卷 ──
let chosen;
function select(book, { remember = true } = {}) {
  chosen = book; document.querySelectorAll('.scroll').forEach(button => button.setAttribute('aria-pressed', button.dataset.id === book.id)); const cover = $('cover'), enter = $('enter');
  $('name').textContent = book.name; $('chapters').textContent = `${book.chapters} ${book.unit ?? '章'}`; $('progress').textContent = journeyOf(book).text; cover.classList.remove('ready'); $('rolled').hidden = !!book.open; $('rolledName').textContent = book.name;
  if (book.open) { enter.href = SITE + book.id + '/'; enter.textContent = '走進去'; enter.setAttribute('aria-label', `走進${book.name}`); cover.alt = `${book.name}的封面`; cover.onload = () => cover.classList.add('ready'); cover.src = coverOf(book); if (cover.complete && cover.naturalWidth) cover.classList.add('ready'); } else { enter.removeAttribute('href'); enter.removeAttribute('aria-label'); enter.textContent = '還沒開放'; cover.alt = ''; }
  if (remember) { try { localStorage.setItem(MEMORY, book.id); } catch { /* 不能存就算了 */ } history.replaceState(null, '', '#' + book.id); }
}
const coverOf = ({ id }) => `${SITE}${id}/cover.jpg`;

// ── 看哪一個畫面，由網址決定 ──
const find = id => BOOKS.find(book => book.id === id), rememberedIn = ({ books }) => { try { return books.find(({ id }) => id === localStorage.getItem(MEMORY)); } catch { return null; } };
let shown;
function show() {
  const wanted = location.hash.slice(1), book = find(wanted), testament = book ? testamentOf(book) : TESTAMENTS.find(({ id }) => id === wanted); document.body.dataset.view = testament ? 'shelf' : 'doors';
  if (!testament) { shown = null; const open = BOOKS.filter(book => book.open); $('title').textContent = '聖經六十六卷'; $('count').textContent = `已經可以走 ${open.length} 卷，一共 ${open.reduce((sum, { chapters }) => sum + chapters, 0)} 章。`; document.title = '聖經六十六卷：目錄'; buildDoors(); drawDoors(); return; }
  if (testament !== shown) { shown = testament; $('title').textContent = testament.name; $('count').textContent = `${testament.books.length} 卷，${readyText(testament)}。`; document.title = `${testament.name}：聖經六十六卷`; buildCabinet(testament); scrollTo({ top: 0, behavior: 'instant' }); }
  select(book || rememberedIn(testament) || testament.open[0] || testament.books[0], { remember: false });
}
const redraw = () => { if (!shown) drawDoors(); else { buildCabinet(shown); select(chosen, { remember: false }); } };

{ const big = $('big'), upright = document.createElement('canvas'); drawScroll(upright, 46, 150, { ramp: ['#3c2618', '#5c402a', '#7c5a3a', '#8c6844', '#7c5a3a', '#5c402a', '#3c2618'], ribbon: '#8c3424', seed: 3 }); const pen = big.getContext('2d'); pen.imageSmoothingEnabled = false; pen.translate(150, 0); pen.rotate(Math.PI / 2); pen.drawImage(upright, 0, 0); }
show(); addEventListener('hashchange', show); addEventListener('resize', drawDoors); document.fonts?.ready.then(drawDoors);
matchMedia('(min-width:1200px)').onchange = redraw;
addEventListener('pageshow', event => { if (event.persisted) redraw(); }); // 從遊戲按上一頁回來，進度要更新
