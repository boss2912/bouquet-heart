/* แปลงภาพสี -> ตัวอักษร ASCII แล้ววาดลงจอ (รวมเอฟเฟกต์ "กำลังเขียน" และการสลาย) */
'use strict';

/* =====================================================================
   แปลงสี -> ตัวอักษร แล้ววาดลงจอจริง
   dissolve = 0 คือปกติ, 0..1.1 คือกำลังสลาย (ช่องที่ thr < dissolve หายไปแล้ว)
   ===================================================================== */
let smoothBuf = null, lastNow = 0;   // สีที่ผสมข้ามเฟรมแล้ว (ทำให้ตัวอักษรเปลี่ยนนุ่มๆ ไม่กระพริบ)

// ---- ของที่ใช้ซ้ำเพื่อความเร็ว (วัดแล้ว: เดิมสร้างสตริงสี ~5,000 ตัว/เฟรม + วาดสี่เหลี่ยมทีละช่อง) ----
let tintCv = null, tintCtx = null, tintImg = null;   // พื้นสีจางหลังตัวอักษร: เขียนเป็นภาพเล็ก แล้วขยายวาดทีเดียว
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
  if (!tintCv || tintCv.width !== cols || tintCv.height !== rows) {
    tintCv = document.createElement('canvas'); tintCv.width = cols; tintCv.height = rows;
    tintCtx = tintCv.getContext('2d'); tintImg = tintCtx.createImageData(cols, rows);
  }
  const tint = tintImg.data;
  tint.fill(0);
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
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (mx < 60) continue;                               // ขอบกลีบมืด -> เว้นว่าง ให้เห็นเป็นกลีบๆ
      // ความหนาตัวอักษร = มากกว่าระหว่าง "ความสว่าง" กับ "ความสดของสี"
      // (ไม่งั้นสีแดง/ม่วงที่สดแต่มืด จะได้ตัวอักษรบางๆ จนสีไม่ออก)
      const lum = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
      const vivid = mx ? (mx - mn) / mx * (mx / 255) : 0;
      const dens = Math.max(lum * 1.7, vivid * 1.5);
      let ch = RAMP[Math.min(RAMP.length - 1, (dens * (RAMP.length - 1)) | 0)];

      // "กำลังเขียน": ช่องที่เพิ่งมีตัวอักษรครั้งแรก เริ่มจากจุดหมึกจางๆ แล้วค่อยๆ ชัดเป็นตัวจริง
      if (seen[idx] < 0) seen[idx] = now;
      const ink = smooth(0, WRITE_TIME, now - seen[idx]);
      if (ink < 0.35) ch = ink < 0.15 ? '.' : ':';
      const fade = 0.15 + 0.85 * ink;

      // สีจริงของจุดนั้น เร่งให้สดขึ้น
      const boost = 1.1;
      const R8 = Math.min(255, r * boost) | 0, G8 = Math.min(255, g * boost) | 0, B8 = Math.min(255, b * boost) | 0;
      // พื้นจางๆ สีเดียวกันหลังตัวอักษร -> ดอกมีเนื้อสี มองออกเป็นรูปดอก (ขอบกลีบยังดำอยู่)
      tint[o] = R8; tint[o + 1] = G8; tint[o + 2] = B8; tint[o + 3] = 0.26 * fade * a;
      jobX[count] = x; jobY[count] = y; jobCh[count] = ch;
      jobSt[count] = rgbaStyle(R8, G8, B8, fade * a / 255);
      count++;
    }
  }
  // วาดพื้นสีทั้งหมดในครั้งเดียว (ภาพเล็ก 1 พิกเซล/ช่อง ขยายแบบไม่เบลอ) แล้วค่อยวาดตัวอักษรทับ
  tintCtx.putImageData(tintImg, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(tintCv, gx, gy, cols * cellW, rows * cellH);
  ctx.imageSmoothingEnabled = true;
  ctx.font = asciiFont; ctx.textBaseline = 'top';
  let last = '';
  for (let n = 0; n < count; n++) {
    if (jobSt[n] !== last) { ctx.fillStyle = jobSt[n]; last = jobSt[n]; }
    ctx.fillText(jobCh[n], jobX[n], jobY[n]);
  }
  if (frame.tag) drawTagLetters(frame.tag, dissolve);
  return count;
}

// ตัวหนังสือบนป้ายห้อย: เขียนแนวตั้ง 1 ตัวต่อแถว ตรงคอลัมน์กลางของป้าย
function drawTagLetters(tag, dissolve) {
  const c = Math.floor(B.cx + tag.x * B.R);                  // ช่องที่มีจุดกึ่งกลางป้ายอยู่ = คอลัมน์กลาง
  const r0 = Math.floor((B.cy + tag.y * B.R) * ASP) + 1;     // แถวแรกของตัวหนังสือ (เว้นขอบบน 1 แถว)
  ctx.font = asciiFont; ctx.textBaseline = 'top';
  for (let k = 0; k < TAG_TEXT.length; k++) {
    const j = r0 + k;
    if (c < 0 || c >= cols || j < 0 || j >= rows) continue;
    if (dissolve > 0 && thr[j * cols + c] < dissolve) continue;   // สลายไปพร้อมช่อ
    const x = gx + c * cellW, y = gy + j * cellH;
    ctx.fillStyle = '#000'; ctx.fillRect(x, y, cellW + 0.5, cellH + 0.5);
    ctx.fillStyle = `rgba(196,138,148,${(0.35 * tag.a).toFixed(3)})`; ctx.fillRect(x, y, cellW + 0.5, cellH + 0.5);
    if (TAG_TEXT[k] === ' ') continue;
    ctx.fillStyle = `rgba(245,235,225,${tag.a.toFixed(2)})`;
    ctx.fillText(TAG_TEXT[k], x, y);
  }
}
