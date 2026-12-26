'use strict';
/* ---------- ค่าที่ปรับได้ ----------
   ทั้ง 3 แอปไม่มี API ค่าส่งสาธารณะ จึงใช้ช่วงราคาประมาณที่ระยะ 3 กม.
   at3 อ้างอิง chiangmaiambassador.com/food/food-delivery-apps-chiang-mai (ไม่ใช่ข้อมูลทางการ)
   PER_KM เป็นสมมติฐานของแอปนี้ */
const PER_KM = 5;
const APPS = [
  { id: 'lineman', name: 'LINE MAN', color: '#08783a', at3: [20, 40],
    url: 'https://lineman.lmwn.com/app/browse',
    hosts: ['lineman.line.me', 'lineman.lmwn.com', 'lineman.onelink.me', 'wongnai.com', 'lin.ee'] },
  { id: 'grab', name: 'GrabFood', color: '#00694a', at3: [35, 55],
    url: 'https://grab.onelink.me/2695613898?' + new URLSearchParams({
      pid: 'organic_web', is_retargeting: 'true', af_dp: 'grab://open?screenType=GRABFOOD',
      af_force_deeplink: 'true', af_web_dp: 'https://food.grab.com/th/' }),
    hosts: ['grab.com', 'grab.onelink.me'] },
  { id: 'shopee', name: 'ShopeeFood', color: '#c73a1b', at3: [25, 45],
    url: 'https://shopee.co.th/universal-link/now-food/home',
    hosts: ['shopee.co.th', 'shp.ee'] },
];
const RADII = [[500, '500 ม.'], [1000, '1 กม.'], [2000, '2 กม.'], [3000, '3 กม.']];
/* หมวดและตัวกรองย่อย ร้านหนึ่งอยู่ได้หลายหมวด เช่น คาเฟ่ที่ขายเค้ก */
const COFFEE = /coffee|กาแฟ|คาเฟ่|cafe|café/i;
const TEA = /bubble_tea|milk_tea|juice|smoothie|\btea\b|ชานม|ชาไทย|ชาไข่มุก|น้ำผลไม้|น้ำปั่น/i;
const BAKERY = /bakery|pastry|cake|donut|doughnut|croissant|waffle|เบเกอ|เค้ก|โดนัท|ครัวซอง/i;
const ICE = /ice[_ ]?cream|gelato|frozen_yogurt|bingsu|บิงซู|ไอศ|ไอติม|น้ำแข็งไส/i;
const SWEET = /dessert|confectionery|chocolate|ของหวาน|ขนมหวาน|ขนมไทย/i;
const text = p => `${p.kind} ${p.cuisine} ${p.name}`;
const isDrink = p => p.kind === 'cafe' || p.kind === 'coffee' || p.kind === 'tea' || TEA.test(p.cuisine) || /coffee/.test(p.cuisine);
const isDessert = p => [BAKERY, ICE, SWEET].some(x => x.test(text(p)));
const isMeal = p => ['restaurant', 'fast_food', 'food_court'].includes(p.kind)
  && !(p.cuisine && p.cuisine.split(/[;,]/).every(c => [COFFEE, TEA, BAKERY, ICE, SWEET].some(x => x.test(c))));
const CATS = {
  food: { name: 'อาหาร', test: isMeal, kinds: [['all', 'อะไรก็ได้'], ['restaurant', 'ร้านอาหาร', p => p.kind === 'restaurant'], ['fast_food', 'ฟาสต์ฟู้ด', p => p.kind === 'fast_food'], ['food_court', 'ศูนย์อาหาร', p => p.kind === 'food_court']] },
  drink: { name: 'เครื่องดื่ม', test: isDrink, kinds: [['all', 'อะไรก็ได้'], ['coffee', 'กาแฟ', p => COFFEE.test(text(p))], ['tea', 'ชาและน้ำผลไม้', p => p.kind === 'tea' || TEA.test(text(p))]] },
  dessert: { name: 'ของหวาน', test: isDessert, kinds: [['all', 'อะไรก็ได้'], ['bakery', 'เบเกอรี่', p => BAKERY.test(text(p))], ['ice', 'ไอศกรีม', p => ICE.test(text(p))]] },
};
const KIND_TH = { restaurant: 'ร้านอาหาร', fast_food: 'ฟาสต์ฟู้ด', cafe: 'คาเฟ่', food_court: 'ศูนย์อาหาร', ice_cream: 'ไอศกรีม', bakery: 'เบเกอรี่', pastry: 'ขนมอบ', confectionery: 'ร้านขนม', chocolate: 'ช็อกโกแลต', coffee: 'กาแฟ', tea: 'ชา' };
const CUISINE_TH = { thai: 'ไทย', japanese: 'ญี่ปุ่น', chinese: 'จีน', korean: 'เกาหลี', italian: 'อิตาเลียน', indian: 'อินเดีย', pizza: 'พิซซ่า', burger: 'เบอร์เกอร์', noodle: 'ก๋วยเตี๋ยว', noodles: 'ก๋วยเตี๋ยว', seafood: 'อาหารทะเล', coffee_shop: 'กาแฟ', chicken: 'ไก่', sushi: 'ซูชิ', ramen: 'ราเมง', vietnamese: 'เวียดนาม', isan: 'อีสาน', steak_house: 'สเต๊ก', dessert: 'ของหวาน', ice_cream: 'ไอศกรีม', cake: 'เค้ก', bubble_tea: 'ชานมไข่มุก', tea: 'ชา', juice: 'น้ำผลไม้', donut: 'โดนัท', bakery: 'เบเกอรี่', vegetarian: 'มังสวิรัติ', international: 'นานาชาติ', asian: 'เอเชีย', barbecue: 'ปิ้งย่าง' };
const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
const DAY = 864e5;

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem('kinraidee:' + k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem('kinraidee:' + k, JSON.stringify(v)); } catch { /* โหมดส่วนตัว/พื้นที่เต็ม */ } };

let pos = load('pos', null);          // {lat, lon, label, t}
if (pos?.manual) pos = null;          // ย่านที่เคยพิมพ์ไว้ในเวอร์ชันเก่า
let pool = load('pool2', null);       // {lat, lon, r, t, list}
let opts = { r: load('radius', 3000), kind: 'all' };
let cat = null;                       // food | drink | dessert, null = หน้าแรก
let fees = load('fees', {});          // {placeId: {appId: {fee, km}}}
let links = load('links', {});        // {placeId: {appId: url}}
let recent = [];
let current = null;
let busy = false;
let others = [], shown = 0;            // ร้านอื่นในรอบสุ่มเดียวกัน เรียงใกล้ไปไกล

/* ---------- คำนวณ ---------- */
function meters(a, b) {
  const rad = Math.PI / 180, dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(h));
}
const distText = m => m < 1000 ? `${Math.round(m / 10) * 10} ม.` : `${(m / 1000).toFixed(1)} กม.`;

function estimate(app, km) {
  // ค่าส่งจริงที่ผู้ใช้เคยกรอก ใช้เลื่อนช่วงประมาณให้ตรงกับพื้นที่ของเขา (ค่ามัธยฐานของส่วนต่าง)
  const mid = d => (app.at3[0] + app.at3[1]) / 2 + PER_KM * (d - 3);
  const diffs = Object.values(fees).map(f => f[app.id]).filter(Boolean).map(f => f.fee - mid(f.km)).sort((a, b) => a - b);
  const n = diffs.length, half = n >> 1;
  const shift = n ? (n % 2 ? diffs[half] : (diffs[half - 1] + diffs[half]) / 2) : 0;
  const [lo, hi] = app.at3.map(v => Math.max(0, Math.round(v + PER_KM * (km - 3) + shift)));
  return { lo, hi, n };
}

function safeLink(app, text) {
  const m = String(text).match(/https:\/\/\S+/);
  if (!m) return null;
  try {
    const u = new URL(m[0]);
    return app.hosts.some(h => u.hostname === h || u.hostname.endsWith('.' + h)) ? u.href : null;
  } catch { return null; }
}

/* ---------- เครือข่าย ---------- */
async function getJSON(url, init = {}, ms = 15000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try {
    const r = await fetch(url, { ...init, signal: c.signal });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}

function parsePlaces(elements) {
  const out = [], seen = new Map();
  for (const e of elements) {
    const t = e.tags || {}, name = t['name:th'] || t.name, lat = e.lat ?? e.center?.lat, lon = e.lon ?? e.center?.lon;
    if (!name || lat == null) continue;
    const p = { id: e.type[0] + e.id, name, lat, lon, kind: t.amenity || t.shop, cuisine: t.cuisine || '', hours: t.opening_hours || '', addr: tagAddress(t) };
    const twins = seen.get(name) || [];
    if (twins.some(q => meters(p, q) < 60)) continue;   // จุดกับอาคารของร้านเดียวกัน
    twins.push(p); seen.set(name, twins); out.push(p);
  }
  return out;
}
function tagAddress(t) {
  if (t['addr:full']) return t['addr:full'];
  if (!t['addr:street']) return '';
  return [t['addr:housenumber'], t['addr:street'], t['addr:subdistrict'], t['addr:district'], t['addr:city'] || t['addr:province'], t['addr:postcode']].filter(Boolean).join(' ');
}

async function findPlaces() {
  if (pool && pool.r === opts.r && Date.now() - pool.t < DAY && meters(pool, pos) < 150) return pool.list;
  const at = `(around:${opts.r},${pos.lat.toFixed(5)},${pos.lon.toFixed(5)})`;
  const q = `[out:json][timeout:25];(nwr${at}[amenity~"^(restaurant|fast_food|cafe|food_court|ice_cream)$"][name];nwr${at}[shop~"^(bakery|pastry|confectionery|chocolate|coffee|tea)$"][name];);out center tags;`;
  let fail;
  for (const url of OVERPASS) {
    try {
      const d = await getJSON(url, { method: 'POST', body: new URLSearchParams({ data: q }) }, 20000);
      if (d.remark && /error/i.test(d.remark)) throw new Error(d.remark);
      pool = { lat: pos.lat, lon: pos.lon, r: opts.r, t: Date.now(), list: parsePlaces(d.elements) };
      save('pool2', pool);
      return pool.list;
    } catch (e) { fail = e; }
  }
  console.warn(fail);
  throw new Error(navigator.onLine ? 'บริการข้อมูลร้านไม่ตอบ รอสักครู่แล้วเขย่าใหม่' : 'ตอนนี้ออฟไลน์อยู่ ต่ออินเทอร์เน็ตแล้วเขย่าใหม่');
}

function locate() {
  return new Promise((ok, no) => {
    if (!navigator.geolocation) return no(new Error('เบราว์เซอร์นี้หาตำแหน่งไม่ได้ ลองเปิดด้วย Safari หรือ Chrome'));
    navigator.geolocation.getCurrentPosition(
      g => ok({ lat: g.coords.latitude, lon: g.coords.longitude, label: `ใกล้ตำแหน่งของคุณ (คลาดเคลื่อนราว ${distText(g.coords.accuracy)})` }),
      e => no(new Error(e.code === 1 ? 'ยังไม่ได้อนุญาตให้ใช้ตำแหน่ง เปิดสิทธิ์ตำแหน่งให้เว็บนี้ในการตั้งค่า แล้วเขย่าใหม่' : 'หาตำแหน่งไม่เจอ เช็กว่าเปิด GPS อยู่ แล้วเขย่าใหม่')),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  });
}

/* เติมที่อยู่และระยะตามถนนเฉพาะร้านที่สุ่มได้ */
async function enrich(p) {
  const [geo, road] = await Promise.allSettled([
    p.addr ? null : getJSON(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=th&zoom=18&lat=${p.lat}&lon=${p.lon}`, {}, 8000),
    getJSON(`https://router.project-osrm.org/route/v1/driving/${p.lon},${p.lat};${p.from.lon},${p.from.lat}?overview=false`, {}, 8000),
  ]);
  const a = geo.value?.address;
  if (a) {
    p.addr = [a.house_number, a.road, a.quarter || a.neighbourhood, a.suburb || a.city_district || a.town || a.village, a.city || a.state || a.province, a.postcode]
      .filter((v, i, l) => v && l.indexOf(v) === i).join(' ');
  }
  const m = road.value?.routes?.[0]?.distance;
  if (m > 0) { p.road = m; p.roadReal = true; }
  p.ready = true;
  if (current === p && !document.querySelector('#fix[open]')) render();
}

/* ---------- หน้าจอ ---------- */
function toast(t) {
  $('toast').textContent = t; $('toast').classList.add('on');
  clearTimeout(toast.t); toast.t = setTimeout(() => $('toast').classList.remove('on'), 4500);
}
function showError(msg) {
  current = null; $('others').hidden = true;
  $('slip').innerHTML = `<h2>ยังสุ่มไม่ได้</h2><p class="err">${esc(msg)}</p>`;
  $('slip').scrollIntoView({ block: 'nearest' });
}
function matching() {
  if (!cat) return [];
  const sub = CATS[cat].kinds.find(k => k[0] === opts.kind)?.[2];
  return (pool?.list || []).filter(p => CATS[cat].test(p) && (!sub || sub(p)));
}
function showStatus() {
  if (pos) $('where').textContent = pos.label;
  const fits = pool && pos && pool.r === opts.r && meters(pool, pos) < 150;
  $('count').textContent = fits ? `${matching().length.toLocaleString()} ร้าน` : 'หิวยัง';
}

const describe = p => [KIND_TH[p.kind], ...p.cuisine.split(/[;,]/).map(c => CUISINE_TH[c.trim()] || c.trim().replace(/_/g, ' '))].filter(Boolean).join(' · ');

/* แสดงร้านที่สุ่มได้หรือที่ผู้ใช้เลือกเองจากรายชื่อ */
const roadGuess = p => meters(pos, p) * 1.3;
function show(p) {
  if (!recent.includes(p.id)) recent.push(p.id);
  current = { ...p, from: { lat: pos.lat, lon: pos.lon }, road: roadGuess(p) };
  render(); renderOthers();
  $('slip').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: innerWidth < 820 ? 'start' : 'nearest' });
  enrich(current);
}
function listOthers(all) {
  const names = new Set();                 // ร้านหลายสาขาแสดงเฉพาะสาขาที่ใกล้สุด
  others = all.map(p => ({ p, m: roadGuess(p) })).sort((a, b) => a.m - b.m).filter(({ p }) => !names.has(p.name) && names.add(p.name));
  shown = 5;
}
function renderOthers() {
  const list = others.filter(o => o.p.id !== current.id);
  $('others').hidden = !list.length;
  $('othersnote').textContent = `${CATS[cat].name}ใกล้คุณอีก ${list.length.toLocaleString()} ร้าน เรียงจากใกล้ที่สุด ระยะทางโดยประมาณ`;
  $('otherlist').innerHTML = list.slice(0, shown).map(({ p, m }) => `<li><button data-id="${esc(p.id)}"><span>${esc(p.name)}<small>${esc(describe(p))}</small></span><b>${distText(m)}</b></button></li>`).join('');
  const left = list.length - shown;
  $('more').hidden = left <= 0;
  $('more').textContent = `ดูอีก ${Math.min(10, left)} ร้าน`;
}
$('otherlist').addEventListener('click', e => {
  const o = others.find(x => x.p.id === e.target.closest('button')?.dataset.id);
  if (!o || busy) return;
  show(o.p); $('slip').focus({ preventScroll: true });
});
$('more').addEventListener('click', () => {
  const from = shown; shown += 10; renderOthers();
  $('otherlist').querySelectorAll('button')[from]?.focus({ preventScroll: true });
});

function render() {
  const p = current, km = p.road / 1000, mine = fees[p.id] || {}, own = links[p.id] || {};
  const rows = APPS.map(a => {
    const real = mine[a.id]?.fee, e = estimate(a, km);
    return { a, real, n: e.n, lo: real ?? e.lo, hi: real ?? e.hi };
  });
  const max = Math.max(60, ...rows.map(r => r.hi));
  // ป้ายถูกสุดขึ้นเมื่อมีราคาจริงครบทั้ง 3 แอปเท่านั้น เพราะช่วงประมาณตัดสินไม่ได้
  const best = rows.every(r => r.real != null) ? Math.min(...rows.map(r => r.real)) : null;
  const what = describe(p);
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.lat + ',' + p.lon)}`;
  $('slip').innerHTML = `
    <h2>${esc(p.name)}</h2><p>${esc(what)}</p>
    <dl>
      <dt>ที่ตั้ง</dt><dd>${p.addr ? esc(p.addr) : p.ready ? 'ไม่มีที่อยู่ในแผนที่' : 'กำลังหาที่อยู่'} <a href="${map}" target="_blank" rel="noopener">ดูแผนที่</a></dd>
      <dt>ระยะทาง</dt><dd><b>${distText(p.road)}</b> ${p.roadReal ? 'ตามถนน' : 'โดยประมาณ'}</dd>
      ${p.hours ? `<dt>เวลาเปิด</dt><dd>${esc(p.hours)}</dd>` : ''}
    </dl>
    <h3>เทียบค่าส่ง</h3>
    <p class="note">ช่วงราคาเป็นค่าประมาณตามระยะทาง ราคาจริงดูในแอป และร้านนี้อาจไม่ได้อยู่ครบทั้ง 3 แอป</p>
    ${rows.map(({ a, real, n, lo, hi }) => `
    <div class="app" style="--c:${a.color}">
      <strong>${a.name}${best != null && real === best ? '<span class="best">ถูกสุด</span>' : ''}</strong>
      <span class="fee">${lo === hi ? lo : `${lo}–${hi}`} บาท <small>${real != null ? 'ที่คุณกรอก' : n ? 'ประมาณ ปรับตามที่คุณเคยกรอก' : 'ประมาณ'}</small></span>
      <a class="go" data-app="${a.id}" href="${esc(own[a.id] || a.url)}" target="_blank" rel="noopener" aria-label="${own[a.id] ? 'เปิดร้านนี้ใน' : 'เปิด'} ${a.name}">${own[a.id] ? 'ไปที่ร้าน' : 'เปิดแอป'}</a>
      <div class="bar"><i style="left:${lo / max * 100}%;width:${(hi - lo) / max * 100}%;${lo === hi ? `left:0;width:${lo / max * 100}%` : ''}"></i></div>
    </div>`).join('')}
    <p class="note" style="margin-top:12px">กดเปิดแอปแล้วชื่อร้านจะถูกคัดลอกให้ วางในช่องค้นหาของแอปได้เลย</p>
    <button id="again" class="save">ไม่เอาร้านนี้ เขย่าใหม่</button>
    <details id="fix"><summary>บันทึกค่าส่งจริงและลิงก์ร้าน</summary>
      <p class="note">กดแชร์ร้านในแอป แล้ววางลิงก์ที่นี่ ครั้งต่อไปปุ่มจะไปที่ร้านโดยตรง</p>
      <form id="fixform">${APPS.map(a => `<div class="fix"><b>${a.name}</b>
        <label for="fee-${a.id}">ค่าส่ง (บาท)</label><label for="link-${a.id}">ลิงก์ร้าน</label>
        <input id="fee-${a.id}" type="number" inputmode="numeric" min="0" max="999" value="${mine[a.id]?.fee ?? ''}">
        <input id="link-${a.id}" value="${esc(own[a.id] || '')}" autocomplete="off"></div>`).join('')}
        <p id="fixerr" class="err" role="alert"></p><button class="save">บันทึก</button></form>
    </details>`;
}

$('slip').addEventListener('click', e => {
  if (e.target.id === 'again') return draw();
  const go = e.target.closest('.go');
  if (!go || !current || links[current.id]?.[go.dataset.app]) return;
  const name = current.name;
  if (!navigator.clipboard) return toast(`ค้นหา "${name}" ในแอป`);
  navigator.clipboard.writeText(name).then(() => toast(`คัดลอก "${name}" แล้ว`), () => toast(`ค้นหา "${name}" ในแอป`));
});

$('slip').addEventListener('submit', e => {
  e.preventDefault();
  const f = {}, l = {};
  for (const a of APPS) {
    const fee = $('fee-' + a.id).value, link = $('link-' + a.id).value.trim();
    if (fee !== '') f[a.id] = { fee: Number(fee), km: current.road / 1000 };
    if (link) {
      l[a.id] = safeLink(a, link);
      if (!l[a.id]) { $('fixerr').textContent = `ลิงก์นี้ไม่ใช่ลิงก์ของ ${a.name} กดแชร์จากหน้าร้านในแอปแล้ววางใหม่`; $('link-' + a.id).focus(); return; }
    }
  }
  if (Object.keys(f).length) fees[current.id] = f; else delete fees[current.id];
  if (Object.keys(l).length) links[current.id] = l; else delete links[current.id];
  save('fees', fees); save('links', links);
  render(); toast('บันทึกแล้ว');
});

function setBusy(on, label) {
  busy = on;
  $('cup').classList.toggle('busy', on);
  for (const b of [$('draw'), $('gps')]) b.disabled = on;
  $('draw').textContent = on ? label : current ? 'เขย่าใหม่' : 'เขย่าหาร้าน';
}
const wait = ms => new Promise(r => setTimeout(r, ms));

async function draw({ relocate = false, shaken = false } = {}) {
  if (busy || !cat) return;
  const started = cat;
  $('cup').classList.remove('picked');
  if (shaken) { scrollTo(0, 0); navigator.vibrate?.(40); }   // กลับไปเห็นกระบอกสั่นตามมือ
  try {
    if (relocate || !pos || Date.now() - (pos.t || 0) > 3e5) {
      setBusy(true, 'กำลังหาตำแหน่ง');
      try { pos = { ...await locate(), t: Date.now() }; }
      catch (e) { if (relocate || !pos) throw e; pos.label = 'ใช้ตำแหน่งล่าสุดที่บันทึกไว้'; }
      save('pos', pos); showStatus();
    }
    setBusy(true, 'กำลังเขย่า');
    await Promise.all([findPlaces(), wait(700)]);
    if (cat !== started) return;          // ผู้ใช้เปลี่ยนหมวดระหว่างรอ
    showStatus();
    const all = matching();
    if (!all.length) throw new Error('ไม่เจอร้านแบบนี้ในระยะที่เลือก ลองขยายระยะหรือเปลี่ยนประเภท');
    recent = recent.slice(-Math.min(20, Math.floor(all.length / 2)) || recent.length);
    const fresh = all.filter(p => !recent.includes(p.id)), from = fresh.length ? fresh : all;
    const pick = from[Math.floor(Math.random() * from.length)];
    listOthers(all);
    $('cup').classList.add('picked');
    show(pick);
    if (shaken) navigator.vibrate?.([30, 50, 70]);
  } catch (e) { if (cat === started) showError(e.message); }
  finally { setBusy(false); }
}

$('draw').addEventListener('click', () => draw());
$('gps').addEventListener('click', () => draw({ relocate: true }));

function chips(box, list, key) {
  box.insertAdjacentHTML('beforeend', list.map(([v, t]) => `<label><input type="radio" name="${key}" value="${v}" ${opts[key] === v ? 'checked' : ''}><span>${t}</span></label>`).join(''));
  box.addEventListener('change', e => { opts[key] = +e.target.value; save('radius', opts.r); showStatus(); });
}
chips($('radius'), RADII, 'r');
$('kinds').addEventListener('change', e => { opts.kind = e.target.value; showStatus(); });
$('sticks').innerHTML = [[104, 62, -9], [120, 40, -5], [137, 56, -3], [172, 48, 3], [155, 22, 0], [190, 60, 5], [207, 44, 9]]
  .map(([x, y, r], i) => { const h = i === 4 ? 165 : 95; return `<g id="s${i}"><g transform="rotate(${r} ${x} 200)"><path d="M${x - 6} ${y}h12v${h}h-12z" fill="#fbe3ab"/><path d="M${x + 2} ${y}h4v${h}h-4z" fill="#dba650"/><path d="M${x - 6} ${y}h12v20h-12z" fill="#7d120b"/></g></g>`; }).join('');
/* หน้าแรกกับหน้าสุ่มใช้ hash เพื่อให้ปุ่มย้อนกลับของเครื่องทำงาน */
const emptySlip = $('slip').innerHTML;
function route(focus) {
  const next = location.hash.slice(1);
  cat = Object.hasOwn(CATS, next) ? next : null;
  $('home').hidden = !!cat; $('app').hidden = !cat;
  if (cat) document.body.dataset.cat = cat; else delete document.body.dataset.cat;
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).backgroundColor;
  document.title = cat ? `สุ่ม${CATS[cat].name} กินไรดี` : 'กินไรดี สุ่มร้านใกล้ตัว';
  if (!cat) return;
  current = null; recent = []; opts.kind = 'all';
  $('title').textContent = CATS[cat].name;
  $('others').hidden = true; $('slip').innerHTML = emptySlip; $('cup').classList.remove('picked');
  $('kinds').querySelectorAll('label').forEach(l => l.remove());
  $('kinds').insertAdjacentHTML('beforeend', CATS[cat].kinds.map(([v, t]) => `<label><input type="radio" name="kind" value="${v}" ${v === 'all' ? 'checked' : ''}><span>${t}</span></label>`).join(''));
  if (!busy) $('draw').textContent = 'เขย่าหาร้าน';
  showStatus(); scrollTo(0, 0);
  if (focus) $('title').focus({ preventScroll: true });
}
addEventListener('hashchange', () => route(true));
route();

/* ---------- เขย่ามือถือเพื่อสุ่ม ----------
   นับเป็นการเขย่าเมื่อแรงเหวี่ยงกลับทิศ 3 ครั้งใน 1 วินาที เดินหรือวางเครื่องจึงไม่ทำให้สุ่มเอง
   หลังสุ่มต้องหยุดนิ่งก่อนครู่หนึ่งจึงเขย่ารอบใหม่ได้ */
const SHAKE = { force: 12, hits: 3, window: 1000, calm: 4, rest: 400 };   // เมตรต่อวินาที²
const calmMotion = matchMedia('(prefers-reduced-motion:reduce)');
let gravity = null, swings = [], lastSwing = null, armed = true, stillSince = 0;

function onMotion(e) {
  let a = e.acceleration;
  if (a?.x == null) {                       // เครื่องที่ไม่มีไจโร: หักแรงโน้มถ่วงออกเอง
    const g = e.accelerationIncludingGravity;
    if (g?.x == null) return;
    gravity = gravity ? { x: gravity.x * .8 + g.x * .2, y: gravity.y * .8 + g.y * .2, z: gravity.z * .8 + g.z * .2 } : { x: g.x, y: g.y, z: g.z };
    a = { x: g.x - gravity.x, y: g.y - gravity.y, z: g.z - gravity.z };
  }
  $('motion').hidden = true; $('motionhint').hidden = false;   // มีสัญญาณจริงแล้วจึงชวนให้เขย่า
  const now = performance.now(), force = Math.hypot(a.x, a.y, a.z);
  if (!busy && !calmMotion.matches) $('shake').style.transform = force > 2 ? `rotate(${Math.max(-12, Math.min(12, -a.x * .8)).toFixed(1)}deg)` : '';

  if (force > SHAKE.calm) stillSince = 0; else stillSince ||= now;
  if (busy) { armed = false; swings = []; lastSwing = null; return; }
  if (!armed) { armed = stillSince > 0 && now - stillSince > SHAKE.rest; return; }
  // ไม่สุ่มทับตอนอยู่หน้าแรก กำลังพิมพ์ หรือกำลังกรอกค่าส่ง
  if (!cat || document.hidden || document.activeElement?.matches('input:not([type=radio])') || document.querySelector('#fix[open]')) { swings = []; return; }

  swings = swings.filter(t => now - t < SHAKE.window);
  if (!swings.length) lastSwing = null;
  if (force > SHAKE.force && (!lastSwing || a.x * lastSwing.x + a.y * lastSwing.y + a.z * lastSwing.z < 0)) {
    swings.push(now); lastSwing = { x: a.x, y: a.y, z: a.z };
    if (swings.length >= SHAKE.hits) { swings = []; lastSwing = null; armed = false; $('shake').style.transform = ''; draw({ shaken: true }); }
  }
}
function listenMotion() { removeEventListener('devicemotion', onMotion); addEventListener('devicemotion', onMotion); }

if ('DeviceMotionEvent' in window && matchMedia('(pointer:coarse)').matches) {
  const ask = DeviceMotionEvent.requestPermission?.bind(DeviceMotionEvent);
  listenMotion();                           // Android ได้สัญญาณเลย iPhone จะเงียบจนกว่าจะอนุญาต
  if (ask) {
    ask().then(s => { if (s === 'granted') listenMotion(); }, () => {});   // เคยอนุญาตแล้วใช้ต่อได้เลย
    setTimeout(() => { if ($('motionhint').hidden) $('motion').hidden = false; }, 700);   // ไม่มีสัญญาณ ต้องให้ผู้ใช้แตะขอสิทธิ์
    $('motion').addEventListener('click', async () => {
      try {
        if (await ask() === 'granted') { listenMotion(); toast('พร้อมแล้ว เขย่ามือถือได้เลย'); }
        else toast('ยังไม่ได้อนุญาตเซนเซอร์ ปิดแอปแล้วเปิดใหม่เพื่อลองอีกครั้ง หรือกดปุ่มเขย่าแทน');
      } catch { toast('เปิดเซนเซอร์ไม่ได้ กดปุ่มเขย่าแทนได้เลย'); }
    });
  }
}

/* ---------- PWA ---------- */
let installEvent;
const installBtn = document.querySelector('.install');
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; installBtn.hidden = false; });
addEventListener('appinstalled', () => { installBtn.hidden = true; });
const iosTab = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone;
if (iosTab) installBtn.hidden = false;
installBtn.addEventListener('click', () => installEvent ? installEvent.prompt() : toast('กดปุ่มแชร์ของ Safari แล้วเลือก เพิ่มไปยังหน้าจอโฮม'));
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(console.warn);
