/* หัวใจจากคำว่า "ฉันรักเธอ": จัดคำลงรูปหัวใจ พิมพ์ทีละตัว และระลอกน้ำ */
'use strict';

/* =====================================================================
   หัวใจจากคำว่า "ฉันรักเธอ" หลายภาษา
   สมการหัวใจ: (x² + y² − 1)³ − x²·y³ ≤ 0  คือจุดที่อยู่ข้างใน
   ===================================================================== */
function heartInside(X, Y) { const a = X * X + Y * Y - 1; return a * a * a - X * X * Y * Y * Y <= 0; }

const HEART_FONT = '"Segoe UI", "Leelawadee UI", "Nirmala UI", "Ebrima", "Khmer UI", "Myanmar Text", "Sylfaen", Tahoma, sans-serif';

// วางคำลงในหัวใจที่ขนาดตัวอักษร fs — แต่ละคำใช้ได้ครั้งเดียว คืนค่าคำที่วางได้ + จำนวนคำที่ยังเหลือ
function placeWords(fs, list, ins, top, bot, left, right) {
  const rowH = fs * 1.75, gap = fs * 0.9, half = fs * 0.42;          // เว้นที่ให้หายใจ ไม่อัดแน่น
  const rest = list.slice();
  const words = [];
  for (let y = top + rowH * 0.6; y < bot && rest.length; y += rowH) {
    // หาช่วง [ซ้าย, ขวา] ที่อยู่ในหัวใจของแถวนี้ (แถวบนๆ มี 2 ช่วง = 2 พูหัวใจ)
    const segs = [];
    let start = null;
    for (let x = left; x <= right + 1; x += 1) {
      const inside = x <= right && ins(x, y);
      if (inside && start === null) start = x;
      if (!inside && start !== null) { segs.push([start, x - 1]); start = null; }
    }
    for (const [xl, xr] of segs) {
      const seg = [];
      let x = xl;
      while (x < xr && rest.length) {
        let placed = false;
        for (let tries = 0; tries < Math.min(8, rest.length) && !placed; tries++) {  // ลองคำถัดๆ ไป เผื่อคำสั้นใส่ช่องแคบได้
          const text = rest[tries];
          const size = text === "I love you" || text === "ฉันรักเธอ" ? fs * 1.15 : fs;
          const font = `700 ${size.toFixed(1)}px ${HEART_FONT}`;
          ctx.font = font;
          const w = ctx.measureText(text).width;
          if (x + w <= xr && ins(x, y - half) && ins(x, y + half) && ins(x + w, y - half) && ins(x + w, y + half)) {
            seg.push({ text, x, y, w, font });
            rest.splice(tries, 1);                                    // ใช้แล้วตัดทิ้ง -> ไม่ซ้ำ
            x += w + gap; placed = true;
          }
        }
        if (!placed) x += fs * 0.35;
      }
      if (!seg.length) continue;
      // เลื่อนทั้งช่วงไปตรงกลาง -> ช่องว่างซ้ายขวาเท่ากัน ขอบหัวใจคมทั้งสองข้าง
      const last = seg[seg.length - 1];
      const shift = (xr - (last.x + last.w) - (seg[0].x - xl)) / 2;
      seg.forEach((w, i) => { w.x += shift; w.rowEnd = i === 0 || i === seg.length - 1; });
      words.push(...seg);
    }
  }
  return { words, left: rest.length };
}

function layoutHeart() {
  const k = Math.min(art.w * 0.94 / 2.28, art.h * 0.88 / 2.24);   // พิกเซลต่อ 1 หน่วยสมการ
  heart.k = k; heart.cx = art.x + art.w / 2; heart.cy = art.y + art.h / 2;
  const rnd = seeded(11);
  const toN = (x, y) => [(x - heart.cx) / k, -(y - heart.cy) / k + 0.118];
  const ins = (x, y) => { const [X, Y] = toN(x, y); return heartInside(X, Y); };
  const list = shuffle(LOVE, rnd);
  const top = heart.cy - (1.236 - 0.118) * k, bot = heart.cy + (1 + 0.118) * k;
  const left = heart.cx - 1.14 * k, right = heart.cx + 1.14 * k;

  // หาขนาดตัวอักษรใหญ่ที่สุดที่ยังใส่ครบทุกคำ -> หัวใจเต็มพอดี และไม่มีคำซ้ำ
  const fitFs = lst => {
    let lo = 4, hi = Math.max(8, k * 2.28 / 14);
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2;
      if (placeWords(mid, lst, ins, top, bot, left, right).left > 0) hi = mid; else lo = mid;
    }
    return lo;
  };
  // เลือก n คำแรกจากรายการที่สลับแล้ว แต่ "I love you" กับ "ฉันรักเธอ" ต้องอยู่เสมอ
  const KEEP = ["I love you", "ฉันรักเธอ"];
  const pick = n => {
    const chosen = new Set([...KEEP, ...list.filter(w => !KEEP.includes(w)).slice(0, n - KEEP.length)]);
    return list.filter(w => chosen.has(w));
  };
  let use = list, fs = fitFs(list);
  if (fs < MIN_FS) {
    // จอเล็ก (มือถือ): ลดจำนวนภาษาลงจนตัวอักษรไม่เล็กกว่า MIN_FS — ยังไม่ซ้ำกันเหมือนเดิม
    let lo = 12, hi = list.length;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (fitFs(pick(mid)) >= MIN_FS) lo = mid; else hi = mid; }
    use = pick(lo); fs = fitFs(use);
  }
  heart.fs = fs;
  const rowH = fs * 1.75;
  const words = placeWords(fs, use, ins, top, bot, left, right).words;

  // แยกคำที่อยู่ "ขอบ" ออกมาวาดก่อน เรียงตามเข็มนาฬิกาจากรอยเว้าด้านบน
  const edge = [], inner = [];
  for (const w of words) {
    const mx = w.x + w.w / 2;
    const isEdge = w.rowEnd || !ins(mx, w.y - rowH) || !ins(mx, w.y + rowH);
    const [X, Y] = toN(mx, w.y);
    w.ang = (Math.atan2(X, Y - 0.25) + Math.PI * 2) % (Math.PI * 2);  // 0 = ด้านบน, หมุนตามเข็ม
    const hue = (345 + rnd() * 13) % 360;                      // แดงกุหลาบนุ่มๆ ไม่ใช่แดงนีออน
    w.color = rnd() < 0.08 ? `hsl(30,45%,74%)`                 // แซมสีแชมเปญทองบางคำ
                           : `hsl(${hue.toFixed(0)},${(62 + rnd() * 12).toFixed(0)}%,${(48 + rnd() * 12).toFixed(0)}%)`;
    (isEdge ? edge : inner).push(w);
  }
  edge.sort((a, b) => a.ang - b.ang);
  const innerMixed = shuffle(inner, rnd);
  edge.forEach((w, i) => { w.t0 = i / edge.length * HEART_EDGE; });
  innerMixed.forEach((w, i) => { w.t0 = HEART_EDGE + i / innerMixed.length * HEART_FILL; });
  heart.words = edge.concat(innerMixed);
}
// วาดหัวใจตอนกำลังเขียน: แต่ละคำถูกพิมพ์ทีละตัวอักษร ใช้เวลา TYPE_TIME วินาที (ตั้งใน config.js)
function drawHeartWords(ht) {
  ctx.textBaseline = 'middle';
  let shown = 0;
  for (const w of heart.words) {
    const age = ht - w.t0;
    if (age < 0) continue;
    shown++;
    ctx.font = w.font;
    // ตัดตามตัวอักษรที่ตาเห็น (สระ/วรรณยุกต์ไทย ฮินดี เขมร ไม่แยกจากพยัญชนะตอนพิมพ์)
    if (!w.chars) w.chars = graphemes(w.text);
    const n = Math.floor(w.chars.length * smooth(0, TYPE_TIME, age));
    ctx.fillStyle = w.color;
    if (n < w.chars.length) {
      const typed = w.chars.slice(0, n).join('');
      ctx.globalAlpha = 0.75;
      ctx.fillText(typed, w.x, w.y);
      // ตัวที่กำลังพิมพ์: อักษรจางๆ สีอ่อน ตรงตำแหน่งถัดไป
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = '#e8c4c8';
      ctx.fillText(GLITCH[(age * 14 | 0) % GLITCH.length], w.x + ctx.measureText(typed).width, w.y);
    } else {
      ctx.globalAlpha = 0.75 + 0.25 * smooth(TYPE_TIME, TYPE_TIME + 0.6, age);  // พิมพ์ครบแล้วค่อยๆ เต็มสี
      ctx.fillText(w.text, w.x, w.y);
    }
  }
  ctx.globalAlpha = 1;
  return shown;
}
const segmenter = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
function graphemes(s) {
  return segmenter ? Array.from(segmenter.segment(s), g => g.segment) : Array.from(s);
}

// ระลอกน้ำ: ทุก DROP_EVERY วินาที มี "หยดน้ำ" ตกลงกลางหัวใจ คลื่นค่อยๆ วิ่งออกไปรอบๆ
// คำที่คลื่นวิ่งผ่านจะถูกดันออกนิดหนึ่ง ขยายขึ้นเล็กน้อย และเรืองแสงขึ้น แล้วกลับที่เดิม
function drawHeartRipple(tt) {
  const speed = heart.k * 0.5;                       // ความเร็วคลื่น (พิกเซล/วินาที) — ช้าๆ
  const width = heart.k * 0.2;                       // ความกว้างของสันคลื่น
  const ramp = smooth(0, 6, tt);                     // หยดแรกๆ เบา แล้วค่อยๆ แรงขึ้น
  const drops = [];                                  // อายุของหยดที่ยังมีผลอยู่ (ล่าสุด 3 หยด)
  for (let n = Math.floor((tt - 0.6) / DROP_EVERY); n >= 0 && drops.length < 3; n--) drops.push(tt - 0.6 - n * DROP_EVERY);

  // วงน้ำจางๆ 3 วงตามกัน
  ctx.lineWidth = 1.2;
  for (const age of drops) {
    for (const lag of [0, 0.4, 0.8]) {
      const a2 = age - lag;
      if (a2 <= 0) continue;
      const alpha = 0.2 * Math.exp(-a2 / 1.8) * ramp * (1 - lag * 0.6);
      if (alpha < 0.004) continue;
      const R = a2 * speed;
      ctx.strokeStyle = `rgba(225,150,165,${alpha.toFixed(3)})`;
      ctx.beginPath(); ctx.ellipse(heart.cx, heart.cy, R, R * 0.9, 0, 0, 6.2832); ctx.stroke();
    }
  }

  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(190,40,70,0.55)';
  const glowIn = smooth(0, 1.5, tt);
  for (const w of heart.words) {
    const mx = w.x + w.w / 2, dx = mx - heart.cx, dy = w.y - heart.cy;
    const d = Math.hypot(dx, dy) || 1;
    let wave = 0;
    for (const age of drops) {
      if (age <= 0) continue;
      wave += Math.exp(-(((d - age * speed) / width) ** 2)) * Math.exp(-age / 2.6);
    }
    wave *= ramp;
    const push = wave * heart.fs * 0.55, s = 1 + 0.07 * wave;
    ctx.save();
    ctx.translate(mx + dx / d * push, w.y + dy / d * push);
    ctx.scale(s, s);
    ctx.font = w.font; ctx.fillStyle = w.color;
    ctx.shadowBlur = heart.fs * (0.5 + 0.9 * wave) * glowIn;
    ctx.fillText(w.text, -w.w / 2, 0);
    ctx.restore();
  }
  ctx.shadowBlur = 0;
}
