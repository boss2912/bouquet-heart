/* แปลงภาพสี -> ตัวอักษร ASCII แล้ววาดลงจอ (รวมเอฟเฟกต์ "กำลังเขียน" และการสลาย) */
'use strict';

/* =====================================================================
   แปลงสี -> ตัวอักษร แล้ววาดลงจอจริง
   dissolve = 0 คือปกติ, 0..1.1 คือกำลังสลาย (ช่องที่ thr < dissolve หายไปแล้ว)
   ===================================================================== */
const LOVE_TAG = ["i", "love", "you"];
function drawAscii(frame, dissolve, flicker, now) {
  const d = frame.data;
  ctx.font = asciiFont; ctx.textBaseline = 'top';
  let count = 0;
  // ตำแหน่งตัวอักษร "i love you" บนด้ามช่อ (เรียงลงแนวตั้ง)
  const tagCol = Math.round(B.cx);
  const tagRow0 = Math.round((B.cy + 1.35 * B.R) * ASP);

  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const idx = j * cols + i, o = idx * 4, a = d[o + 3];
      if (a < 10) continue;
      const x = gx + i * cellW, y = gy + j * cellH;

      if (dissolve > 0) {
        const th = thr[idx];
        if (th < dissolve) continue;                       // หายไปแล้ว
        if (th < dissolve + 0.1) {                         // กำลังจะหาย -> กลายเป็นโค้ดสีเขียว/ฟ้า
          ctx.fillStyle = Math.random() < 0.5 ? '#5fc796' : '#62a9cc';
          ctx.fillText(GLITCH[(Math.random() * GLITCH.length) | 0], x, y);
          count++; continue;
        }
      }

      const r = d[o], g = d[o + 1], b = d[o + 2];
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (mx < 60) continue;                               // ขอบกลีบมืด -> เว้นว่าง ให้เห็นเป็นกลีบๆ
      // ความหนาตัวอักษร = มากกว่าระหว่าง "ความสว่าง" กับ "ความสดของสี"
      // (ไม่งั้นสีแดง/ม่วงที่สดแต่มืด จะได้ตัวอักษรบางๆ จนสีไม่ออก)
      const lum = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
      const vivid = mx ? (mx - mn) / mx * (mx / 255) : 0;
      const dens = Math.max(lum * 1.7, vivid * 1.5);
      let ch = RAMP[Math.min(RAMP.length - 1, (dens * (RAMP.length - 1)) | 0)];
      if (flicker && Math.random() < 0.004) ch = RAMP[(Math.random() * RAMP.length) | 0];

      // "กำลังเขียน": ช่องที่เพิ่งมีตัวอักษรครั้งแรก เริ่มจากจุดหมึกจางๆ แล้วค่อยๆ ชัดเป็นตัวจริง
      if (seen[idx] < 0) seen[idx] = now;
      const ink = smooth(0, WRITE_TIME, now - seen[idx]);
      if (ink < 0.35) ch = ink < 0.15 ? '.' : ':';
      const fade = 0.15 + 0.85 * ink;

      // ข้อความ "i / love / you" บนด้ามช่อ เว้นขอบ 1 ช่องให้อ่านออก
      const k = j - tagRow0;
      if (k >= 0 && k < LOVE_TAG.length * 2 && k % 2 === 0) {
        const word = LOVE_TAG[k / 2], c0 = tagCol - (word.length >> 1);
        if (i >= c0 - 1 && i <= c0 + word.length) {
          if (i === c0 - 1 || i === c0 + word.length) continue;   // ช่องว่างกั้นซ้ายขวา
          ctx.fillStyle = `rgba(243,230,224,${fade.toFixed(2)})`;
          ctx.fillText(word[i - c0], x, y);
          count++; continue;
        }
      }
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
  return count;
}
