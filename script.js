const stickers = ['🌸','🌼','⭐','🌙','🎀','🍀','🦋','🌈','🍓','🍰','☁️','🌺','🐱','🐰','🦄','💖','✨','🎵','🌻','🍄'];
const moods = ['😊 기분','😢 슬픔','😍 설렘','😤 화남','😴 피곤','🥰 행복'];

let moodIdx = 0;
let selectedDate = null;
let diaryEntries = {};
let currentYear, currentMonth;

const today = new Date();
currentYear = today.getFullYear();
currentMonth = today.getMonth();

function renderCalendar() {
  const title = document.getElementById('month-title');
  title.textContent = `${currentYear}년 ${currentMonth + 1}월`;
  const grid = document.getElementById('dates-grid');
  grid.innerHTML = '';
  const first = new Date(currentYear, currentMonth, 1).getDay();
  const days = new Date(currentYear, currentMonth + 1, 0).getDate();
  for (let i = 0; i < first; i++) {
    const e = document.createElement('div');
    e.className = 'date-cell empty';
    grid.appendChild(e);
  }
  for (let d = 1; d <= days; d++) {
    const cell = document.createElement('div');
    const dow = (first + d - 1) % 7;
    let cls = 'date-cell';
    if (dow === 0) cls += ' sunday';
    if (dow === 6) cls += ' saturday';
    if (d === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear()) cls += ' today';
    const key = `${currentYear}-${currentMonth+1}-${d}`;
    if (diaryEntries[key]) cls += ' has-diary';
    cell.className = cls;
    cell.textContent = d;
    cell.onclick = () => openDate(d);
    grid.appendChild(cell);
  }
}

function changeMonth(dir) {
  currentMonth += dir;
  if (currentMonth > 11) { currentMonth = 0; currentYear++; }
  if (currentMonth < 0) { currentMonth = 11; currentYear--; }
  renderCalendar();
}

// 날짜 클릭 — 일기 있으면 완성본, 없으면 작성 화면
function openDate(d) {
  selectedDate = { y: currentYear, m: currentMonth + 1, d };
  const key = `${selectedDate.y}-${selectedDate.m}-${selectedDate.d}`;
  if (diaryEntries[key]) {
    showDone(key);
  } else {
    openDiaryWrite();
  }
}

function showDone(key) {
  const entry = diaryEntries[key];
  const dayNames = ['일','월','화','수','목','금','토'];
  const dow = new Date(selectedDate.y, selectedDate.m - 1, selectedDate.d).getDay();
  document.getElementById('done-date').textContent =
    `${selectedDate.y}년 ${selectedDate.m}월 ${selectedDate.d}일 (${dayNames[dow]}) · ${moods[entry.moodIdx]}`;
  document.getElementById('done-text').textContent = entry.text || '(그림 일기)';
  document.getElementById('done-stickers').textContent =
    (entry.items || []).filter(i => i.type === 'sticker').map(i => i.content).join(' ');

  // 수정 버튼 보이기
  document.getElementById('edit-btn').style.display = 'inline-block';
  showScreen('done');
}

function openDiaryWrite() {
  const dayNames = ['일','월','화','수','목','금','토'];
  const dow = new Date(selectedDate.y, selectedDate.m - 1, selectedDate.d).getDay();
  document.getElementById('diary-date-title').textContent =
    `${selectedDate.y}.${String(selectedDate.m).padStart(2,'0')}.${String(selectedDate.d).padStart(2,'0')} (${dayNames[dow]})`;

  const canvas = document.getElementById('diary-canvas');
  canvas.querySelectorAll('.placed-item').forEach(e => e.remove());
  closeAllPanels();
  moodIdx = 0;
  document.getElementById('mood-btn').textContent = moods[0];

  const key = `${selectedDate.y}-${selectedDate.m}-${selectedDate.d}`;
  const entry = diaryEntries[key];
  if (entry) {
    document.getElementById('diary-textarea').value = entry.text || '';
    moodIdx = entry.moodIdx || 0;
    document.getElementById('mood-btn').textContent = moods[moodIdx];
    (entry.items || []).forEach(item => restoreItem(item));
  } else {
    document.getElementById('diary-textarea').value = '';
  }
  showScreen('diary');
}

function editDiary() {
  openDiaryWrite();
}

function restoreItem(data) {
  const canvas = document.getElementById('diary-canvas');
  const el = document.createElement('div');
  el.className = 'placed-item';
  el.style.left = data.x + 'px';
  el.style.top = data.y + 'px';
  el.dataset.type = data.type;

  if (data.type === 'sticker') {
    el.textContent = data.content;
    el.style.fontSize = '36px';
  } else {
    const img = document.createElement('img');
    img.src = data.content;
    img.style.width = (data.w || 120) + 'px';
    img.style.height = 'auto';
    img.style.borderRadius = '12px';
    img.style.border = '2px solid #f7c8d8';
    img.draggable = false;
    el.appendChild(img);
    makeResizable(el, img);
  }

  addDeleteBtn(el);
  makeDraggable(el);
  canvas.appendChild(el);
}

function addDeleteBtn(el) {
  const del = document.createElement('div');
  del.className = 'item-delete';
  del.textContent = '✕';
  del.onclick = (e) => { e.stopPropagation(); el.remove(); };
  el.appendChild(del);
}

function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + name).classList.add('active');
}

function goBack() { showScreen('cal'); }

function goToCalendar() { showScreen('cal'); renderCalendar(); }

function togglePanel(name) {
  const sp = document.getElementById('sticker-panel');
  const pp = document.getElementById('photo-panel');
  if (name === 'sticker') {
    sp.classList.toggle('open');
    pp.classList.remove('open');
    if (sp.classList.contains('open') && document.getElementById('sticker-grid').innerHTML === '') {
      renderStickers();
    }
  } else {
    pp.classList.toggle('open');
    sp.classList.remove('open');
  }
}

function closeAllPanels() {
  document.getElementById('sticker-panel').classList.remove('open');
  document.getElementById('photo-panel').classList.remove('open');
}

function renderStickers() {
  const grid = document.getElementById('sticker-grid');
  grid.innerHTML = '';
  stickers.forEach(s => {
    const el = document.createElement('div');
    el.className = 'sticker-item';
    el.textContent = s;
    el.onclick = () => placeSticker(s);
    grid.appendChild(el);
  });
}

function placeSticker(s) {
  const canvas = document.getElementById('diary-canvas');
  const el = document.createElement('div');
  el.className = 'placed-item';
  el.dataset.type = 'sticker';
  el.textContent = s;
  el.style.fontSize = '36px';
  const x = 40 + Math.random() * (canvas.offsetWidth - 120);
  const y = 20 + Math.random() * (Math.max(canvas.offsetHeight, 300) - 80);
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  addDeleteBtn(el);
  makeDraggable(el);
  canvas.appendChild(el);
}

function placePhoto(src) {
  const canvas = document.getElementById('diary-canvas');
  const el = document.createElement('div');
  el.className = 'placed-item';
  el.dataset.type = 'photo';
  const img = document.createElement('img');
  img.src = src;
  img.style.width = '120px';
  img.style.height = 'auto';
  img.style.borderRadius = '12px';
  img.style.border = '2px solid #f7c8d8';
  img.draggable = false;
  el.appendChild(img);
  const x = 40 + Math.random() * (canvas.offsetWidth - 160);
  const y = 20 + Math.random() * (Math.max(canvas.offsetHeight, 300) - 140);
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  makeResizable(el, img);
  addDeleteBtn(el);
  makeDraggable(el);
  canvas.appendChild(el);
}

// 사진 크기 조절 핸들
function makeResizable(el, img) {
  const handle = document.createElement('div');
  handle.className = 'resize-handle';
  el.appendChild(handle);

  handle.addEventListener('mousedown', e => {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX;
    const startW = img.offsetWidth;
    const move = ev => {
      const newW = Math.max(60, startW + (ev.clientX - startX));
      img.style.width = newW + 'px';
    };
    const up = () => {
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  });
}

function makeDraggable(el) {
  let ox, oy, dragging = false;
  el.addEventListener('mousedown', e => {
    if (e.target.classList.contains('item-delete')) return;
    if (e.target.classList.contains('resize-handle')) return;
    ox = e.clientX - el.offsetLeft;
    oy = e.clientY - el.offsetTop;
    dragging = true;
    el.style.zIndex = 100;
    const move = ev => {
      if (!dragging) return;
      el.style.left = (ev.clientX - ox) + 'px';
      el.style.top = (ev.clientY - oy) + 'px';
    };
    const up = () => {
      dragging = false;
      el.style.zIndex = 10;
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
    };
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
    e.preventDefault();
  });
}

function cycleMood() {
  moodIdx = (moodIdx + 1) % moods.length;
  document.getElementById('mood-btn').textContent = moods[moodIdx];
}

function handlePhotos(e) {
  const files = Array.from(e.target.files);
  files.forEach(f => {
    const reader = new FileReader();
    reader.onload = ev => placePhoto(ev.target.result);
    reader.readAsDataURL(f);
  });
  e.target.value = '';
  closeAllPanels();
}

function collectItems() {
  const canvas = document.getElementById('diary-canvas');
  const items = [];
  canvas.querySelectorAll('.placed-item').forEach(el => {
    const type = el.dataset.type;
    const img = el.querySelector('img');
    items.push({
      type,
      content: type === 'sticker' ? el.childNodes[0].textContent : img.src,
      x: parseInt(el.style.left),
      y: parseInt(el.style.top),
      w: img ? img.offsetWidth : null
    });
  });
  return items;
}

function completeDiary() {
  const text = document.getElementById('diary-textarea').value.trim();
  const items = collectItems();
  if (!text && items.length === 0) {
    alert('일기를 먼저 써봐요! ✏️');
    return;
  }
  const key = `${selectedDate.y}-${selectedDate.m}-${selectedDate.d}`;
  diaryEntries[key] = { text, items, moodIdx };
  renderCalendar();
  showDone(key);
}

renderCalendar();