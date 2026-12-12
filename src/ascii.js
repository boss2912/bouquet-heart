/* แปลงภาพสี -> ตัวอักษร ASCII แล้ววาดลงจอ (รวมเอฟเฟกต์ "กำลังเขียน" และการสลาย) */
'use strict';

/* =====================================================================
   แปลงสี -> ตัวอักษร แล้ววาดลงจอจริง
   dissolve = 0 คือปกติ, 0..1.1 คือกำลังสลาย (ช่องที่ thr < dissolve หายไปแล้ว)
   ===================================================================== */
let smoothBuf = null, lastNow = 0;   // สีที่ผสมข้ามเฟรมแล้ว (ทำให้ตัวอักษรเปลี่ยนนุ่มๆ ไม่กระพริบ)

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
  ctx.font = asciiFont; ctx.textBaseline = 'top';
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
          ctx.fillStyle = (idx + step) % 2 ? '#5fc796' : '#62a9cc';
          ctx.fillText(GLITCH[(idx * 7 + step) % GLITCH.length], x, y);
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
      ctx.fillStyle = `rgba(${R8},${G8},${B8},${(0.26 * fade * a / 255).toFixed(3)})`;
      ctx.fillRect(x, y, cellW + 0.5, cellH + 0.5);
      ctx.fillStyle = `rgba(${R8},${G8},${B8},${(fade * a / 255).toFixed(2)})`;
      ctx.fillText(ch, x, y);
      count++;
    }
  }
  if (frame.tag) drawTagCard(frame.tag, dissolve);
  return count;
}

// การ์ดป้าย "i love you" ปลายเชือก: วาดเป็นรูปจริง (ไม่ใช่ ASCII) ตัวหนังสือจะได้อ่านชัด
function drawTagCard(tag, dissolve) {
  const alpha = tag.a * (1 - clamp(dissolve / 1.1, 0, 1));
  if (alpha <= 0.01) return;
  const unit = B.R * cellW;                                  // 1 หน่วยรัศมีช่อ = กี่พิกเซลบนจอ
  const hx = gx + (B.cx + tag.x * B.R) * cellW;              // ตำแหน่งรูเจาะบนจอ
  const hy = gy + (B.cy + tag.y * B.R) * ASP * cellH;
  const w = 0.8 * unit, h = 0.27 * unit, r = h * 0.18;
  ctx.save();
  ctx.translate(hx, hy); ctx.rotate(tag.rot);
  ctx.globalAlpha = alpha;
  ctx.beginPath();                                           // การ์ดมุมมน: รูเจาะอยู่ที่ (0, 0)
  ctx.roundRect ? ctx.roundRect(-h * 0.35, -h / 2, w, h, r) : ctx.rect(-h * 0.35, -h / 2, w, h);
  ctx.fillStyle = 'rgb(232,218,198)'; ctx.fill();
  ctx.strokeStyle = 'rgb(150,112,100)'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.arc(0, 0, h * 0.09, 0, 6.2832); ctx.fill();
  ctx.fillStyle = 'rgb(125,30,52)';
  ctx.font = `600 ${Math.max(9, Math.min(h * 0.5, w / 6.5)).toFixed(1)}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('i love you', -h * 0.35 + w / 2 + h * 0.12, h * 0.04);
  ctx.restore();
  ctx.textAlign = 'left';
}
