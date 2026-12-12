/* แปลงภาพสี -> ตัวอักษร ASCII แล้ววาดลงจอ (รวมเอฟเฟกต์ "กำลังเขียน" และการสลาย) */
'use strict';

/* =====================================================================
   แปลงสี -> ตัวอักษร แล้ววาดลงจอจริง
   dissolve = 0 คือปกติ, 0..1.1 คือกำลังสลาย (ช่องที่ thr < dissolve หายไปแล้ว)
   ===================================================================== */
// สุ่มแบบกำหนดได้จาก (ช่อง, จังหวะ) -> ได้ค่า 0..1 เดิมทุกครั้งที่ถามซ้ำ ไม่ต้องเก็บสถานะ
function hash2(i, s) {
  let x = (Math.imul(i, 374761393) + Math.imul(s, 668265263)) | 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

let smoothBuf = null, lastNow = 0;   // สีที่ผสมข้ามเฟรมแล้ว (ทำให้ตัวอักษรเปลี่ยนนุ่มๆ ไม่กระพริบ)

// ---- ของที่ใช้ซ้ำเพื่อความเร็ว (วัดแล้ว: เดิมสร้างสตริงสี ~5,000 ตัว/เฟรม) ----
const styleCache = new Map();                         // สตริงสีที่เคยสร้างแล้ว (ปัดสีให้ซ้ำกันได้)
function rgbaStyle(r, g, b, a) {
  const ai = Math.round(a * 20);                      // ความทึบ 21 ระดับ ตาแยกไม่ออก
  const key = ((r >> 2) << 18) | ((g >> 2) << 12) | ((b >> 2) << 6) | ai;
  let st = styleCache.get(key);
  if (!st) {
    if (styleCache.size > 20000) styleCache.clear();
    st = `rgba(${r & ~3},${g & ~3},${b & ~3},${ai / 20})`;
    styleCache.set(key, st);
  }
  return st;
}
const jobX = [], jobY = [], jobCh = [], jobSt = [];  // รายการตัวอักษรที่จะวาดในเฟรมนี้

function drawAscii(frame, dissolve, now) {
  // ผสมสีเฟรมนี้เข้ากับเฟรมก่อนๆ: ค่าใหม่ค่อยๆ ไหลเข้าแทนค่าเก่าภายในราว SMOOTH_TAU วินาที
  if (!smoothBuf || smoothBuf.length !== frame.data.length || now < lastNow) {
    smoothBuf = Float32Array.from(frame.data);
  } else {
    const k = 1 - Math.exp(-(now - lastNow) / SMOOTH_TAU);
    const src = frame.data;
    for (let i = 0; i < src.length; i++) smoothBuf[i] += (src[i] - smoothBuf[i]) * k;
  }
  lastNow = now;
  const d = smoothBuf;
  let count = 0;

  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const idx = j * cols + i, o = idx * 4, a = d[o + 3];
      if (a < 10) continue;
      const x = gx + i * cellW, y = gy + j * cellH;

      if (dissolve > 0) {
        const th = thr[idx];
        if (th < dissolve) continue;                       // หายไปแล้ว
        if (th < dissolve + 0.1) {                         // กำลังจะหาย -> กลายเป็นโค้ดสีเขียว/ฟ้า
          const step = (now * 6) | 0;                      // เปลี่ยนตัวอักษร 6 ครั้ง/วินาที ไม่ใช่ทุกเฟรม
          jobX[count] = x; jobY[count] = y;
          jobCh[count] = GLITCH[(idx * 7 + step) % GLITCH.length];
          jobSt[count] = (idx + step) % 2 ? '#5fc796' : '#62a9cc';
          count++; continue;
        }
      }

      const r = d[o] | 0, g = d[o + 1] | 0, b = d[o + 2] | 0;
      const mx = Math.max(r, g, b);
      if (mx < 25) continue;                               // ดำสนิท (ขอบกลีบ/วงแยกดอก) -> เว้นว่าง ให้เห็นเป็นกลีบๆ
      // ความหนาตัวอักษร = ความแรงของสี (ช่องสีที่สว่างที่สุด) ไม่ใช่ความสว่างรวม
      // ไม่งั้นกุหลาบสีไวน์/เบอร์กันดีที่มืดแต่สีแน่น จะได้ตัวบางๆ - = จนดูไม่ออกว่าเป็นดอก
      const dens = Math.min(1, (mx - 25) / 150);
      // ตัวรหัสวิ้งๆ เปลี่ยนไปเรื่อยๆ: แต่ละช่องสุ่มเปลี่ยนเป็นตัวข้างเคียง (±2 ระดับ ความหนาใกล้เดิม รูปดอกไม่เสีย)
      // ด้วยจังหวะของตัวเอง 2–5.6 ครั้ง/วินาที -> ไม่กระพริบพร้อมกันทั้งจอ
      const tick = Math.floor(now * (2 + (idx % 7) * 0.6) + (idx % 13) * 0.37);
      const base = Math.min(RAMP.length - 1, (dens * (RAMP.length - 1)) | 0);
      const kk = Math.max(0, Math.min(RAMP.length - 1, base + Math.round((hash2(idx, tick) - 0.5) * 4.4)));
      let ch = RAMP[kk];

      // "กำลังเขียน": ช่องที่เพิ่งมีตัวอักษรครั้งแรก เริ่มจากจุดหมึกจางๆ แล้วค่อยๆ ชัดเป็นตัวจริง
      if (seen[idx] < 0) seen[idx] = now;
      const ink = smooth(0, WRITE_TIME, now - seen[idx]);
      if (ink < 0.35) ch = ink < 0.15 ? '.' : ':';
      const fade = (0.15 + 0.85 * ink) * (0.8 + 0.2 * hash2(idx, tick + 977));   // ความสว่างวิ้งเบาๆ ด้วย

      // สีจริงของจุดนั้น เร่งให้สดขึ้น
      const boost = 1.3;
      const R8 = Math.min(255, r * boost) | 0, G8 = Math.min(255, g * boost) | 0, B8 = Math.min(255, b * boost) | 0;
      // พื้นจางๆ สีเดียวกันหลังตัวอักษร -> ดอกมีเนื้อสี มองออกเป็นรูปดอก (ขอบกลีบยังดำอยู่)
      jobX[count] = x; jobY[count] = y; jobCh[count] = ch;
      jobSt[count] = rgbaStyle(R8, G8, B8, fade * a / 255);
      count++;
    }
  }
  // วาดเฉพาะตัวอักษรบนพื้นดำ (ไม่มีสี่เหลี่ยมสีรองพื้น — ดูเป็น ASCII จริงๆ แบบในคลิปต้นฉบับ)
  ctx.font = asciiFont; ctx.textBaseline = 'top';
  let last = '';
  for (let n = 0; n < count; n++) {
    if (jobSt[n] !== last) { ctx.fillStyle = jobSt[n]; last = jobSt[n]; }
    ctx.fillText(jobCh[n], jobX[n], jobY[n]);
  }
  if (frame.tag) drawTag(frame.tag, dissolve, now);
  return count;
}

// ป้ายห้อยแบบ ASCII art: เชือกจากปมโบว์ -> กรอบ .-. | | '-' มีตัวหนังสือแนวตั้งข้างใน -> พู่
//        \
//         \
//         .-.
//         |i|
//         | |
//         |l|  ...
//         '-'
//          |
//          :
// ลมพัด: รวมคลื่นช้า + เร็ว + สั่นเล็กๆ ให้ดูเป็นลมจริง ไม่ใช่ลูกตุ้มเครื่องจักร (คืนค่าเป็นมุม เรเดียน)
function wind(t) {
  return 0.05 * Math.sin(t * 1.1) + 0.025 * Math.sin(t * 2.7 + 1.3) + 0.01 * Math.sin(t * 5.3);   // เบาๆ ไม่แย่งความเด่นจากช่อ
}

function drawTag(tag, dissolve, now) {
  const kc = Math.floor(B.cx), kr = Math.floor((B.cy + (NECK + 0.05) * B.R) * ASP);   // ปมโบว์
  const n = 6;                                               // ความยาวเชือก (ช่อง)
  // จุดแขวน = ขอบขวาของปมโบว์ เป็นพิกเซลจริง ไม่ต้องตรงช่องตาราง -> ป้ายแกว่งได้นุ่ม ไม่กระโดดทีละช่อง
  const px = gx + (kc + 2.5) * cellW, py = gy + (kr + 0.5) * cellH;
  const a1 = wind(now);                                      // มุมเชือก
  const a2 = wind(now - 0.3) * 1.3;                          // ป้ายแกว่งตามหลังเชือก และกว้างกว่านิดหน่อย
  const rot = (ox, oy, a) => [ox * Math.cos(a) - oy * Math.sin(a), ox * Math.sin(a) + oy * Math.cos(a)];

  ctx.font = asciiFont; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  // วาด 1 ตัวอักษรที่จุด (wx, wy) เอียงตามมุม a — ถ้าช่องตารางตรงนั้นสลายไปแล้วก็ไม่วาด
  const glyph = (wx, wy, a, ch, st, bg) => {
    const c = Math.floor((wx - gx) / cellW), r = Math.floor((wy - gy) / cellH);
    if (c < 0 || c >= cols || r < 0 || r >= rows) return;
    if (dissolve > 0 && thr[r * cols + c] < dissolve) return;
    ctx.save(); ctx.translate(wx, wy); ctx.rotate(a);
    if (bg) { ctx.fillStyle = '#000'; ctx.fillRect(-cellW / 2, -cellH / 2, cellW + 0.5, cellH + 0.5); }   // ลบของข้างใต้
    if (ch !== ' ') { ctx.fillStyle = st; ctx.fillText(ch, 0, 0); }
    ctx.restore();
  };

  // เชือก: \ เฉียงลงขวา ทั้งเส้นเอียงตามลม
  const strSt = `rgba(215,200,185,${(0.9 * Math.max(tag.a, 0.6)).toFixed(2)})`;
  const shown = Math.ceil(n * tag.string);
  let ex = px, ey = py;
  for (let s = 1; s <= n; s++) {
    const [ox, oy] = rot(s * cellW, s * cellH, a1);
    if (s <= shown) glyph(px + ox, py + oy, a1, '\\', strSt, false);
    if (s === n) { ex = px + ox; ey = py + oy; }               // ปลายเชือก = จุดแขวนป้าย
  }

  if (tag.a > 0) {
    //  .-.        <- แถว 0
    //  |i|        <- แถว 1.. ตัวหนังสือแนวตั้ง
    //  '-'
    //   |  :      <- พู่
    const frame = 'rgba(205,140,152,1)', ink = 'rgba(245,235,225,1)', tassel = 'rgba(170,60,80,1)';
    const totalRows = TAG_TEXT.length + 4;                       // กรอบบน + ข้อความ + กรอบล่าง + พู่ 2 แถว
    const showRows = Math.ceil(totalRows * tag.a);               // การ์ดค่อยๆ ปรากฏจากบนลงล่าง เหมือนถูกเขียน
    const cell = (col, row, ch, st, bg) => {
      if (row >= showRows) return;
      const [ox, oy] = rot(cellW + col * cellW, (row + 1) * cellH, a2);
      glyph(ex + ox, ey + oy, a2, ch, st, bg);
    };
    cell(-1, 0, '.', frame, true); cell(0, 0, '-', frame, true); cell(1, 0, '.', frame, true);
    for (let k = 0; k < TAG_TEXT.length; k++) {
      cell(-1, 1 + k, '|', frame, true); cell(0, 1 + k, TAG_TEXT[k], ink, true); cell(1, 1 + k, '|', frame, true);
    }
    const rb = 1 + TAG_TEXT.length;
    cell(-1, rb, "'", frame, true); cell(0, rb, '-', frame, true); cell(1, rb, "'", frame, true);
    cell(0, rb + 1, '|', tassel, false); cell(0, rb + 2, ':', tassel, false);
  }
  ctx.textAlign = 'left'; ctx.textBaseline = 'top';
}
