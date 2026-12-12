/* ลูปหลัก: เดินตามไทม์ไลน์ ช่อดอกไม้ -> ค้าง -> สลาย -> หัวใจ */
'use strict';

/* =====================================================================
   ลูปหลัก
   ===================================================================== */
let tStart, last, phase, fpsAvg = 30;

function reset() {
  tStart = performance.now(); last = tStart; phase = 0;
  seen.fill(-1);
  smoothBuf = null;
  linesEl.innerHTML = ''; code.lineNo = 0; code.cur = null;
  codeStart(BOUQUET_SRC, HOLD_END - 0.3, 'flower_bouquet.py');
}

function status(lines, tText) {
  ctx.font = '11px Consolas, monospace'; ctx.textBaseline = 'top';
  ctx.fillStyle = '#5c6370';
  const lh = 15, y0 = art.y + art.h - 14 - lh * lines.length;
  lines.forEach((s, i) => ctx.fillText(s, art.x + 14, y0 + i * lh));
  ctx.fillStyle = '#e06c75';
  ctx.textAlign = 'right'; ctx.fillText(tText, art.x + art.w - 14, art.y + 12); ctx.textAlign = 'left';
}

function frame(now) {
  const t = (now - tStart) / 1000;
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (dt > 0) fpsAvg = fpsAvg * 0.95 + (1 / dt) * 0.05;
  // ปรับคุณภาพอัตโนมัติ: เครื่องที่ช้า (fps < 45) จะวาดละเอียดน้อยลง ภาพยังลื่นแทนที่จะกระตุก
  if (ssNow > 1 && t > 3 && t < BUILD_END && fpsAvg < 45) {
    ssNow = 1; off.width = cols; off.height = rows;
  }

  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  drawStars(t);

  if (t < BUILD_END) {                                     // ช่วงที่ 1: ช่อดอกไม้ประกอบตัว
    const f = renderBouquet(t);
    const n = drawAscii(f, 0, t);
    status([`flowers open ${f.open}/${scene.flowers.length}    petals falling ${f.falling}`,
            `letters ${n.toLocaleString()}`], `t ${t.toFixed(2)}`);
  } else if (t < DIS_END) {                                // ช่วงที่ 2-3: ค้าง 3 วิ แล้วสลาย
    const f = renderBouquet(t);                            // ยังวาดสด เพื่อให้ช่อขยับเบาๆ ระหว่างค้าง
    const p = t < HOLD_END ? 0 : (t - HOLD_END) / DISSOLVE * 1.1;
    const n = drawAscii(f, p, t);
    status(t < HOLD_END
      ? [`flowers open ${f.open}/${scene.flowers.length}    hold ${(HOLD_END - t).toFixed(1)}s`, `letters ${n.toLocaleString()}`]
      : [`dissolving ${Math.min(100, p / 1.1 * 100).toFixed(0)}%`, `letters ${n.toLocaleString()}`],
      `t ${t.toFixed(2)}`);
  } else if (t >= HEART_START) {                           // ช่วงที่ 4: หัวใจ
    const ht = t - HEART_START;
    let shown = heart.words.length;
    if (t < HEART_DONE) {
      shown = drawHeartWords(ht);
    } else {
      drawHeartRipple(t - HEART_DONE);
    }
    status([`words ${shown}/${heart.words.length}    languages ${heart.words.length}`,
            t < HEART_DONE ? 'drawing heart...' : 'ripple ♥'], `t ${t.toFixed(2)}`);
  }

  if (phase === 0 && t >= HOLD_END) {                      // เปลี่ยนโค้ดเป็น heart.py ตอนเริ่มสลาย
    phase = 1;
    codeStart(HEART_SRC, HEART_DONE - HOLD_END, 'heart.py');
  }
  codeTick(dt);
  document.getElementById('fps').textContent = Math.round(fpsAvg);
  requestAnimationFrame(frame);
}

addEventListener('resize', resize);
addEventListener('dblclick', reset);                       // ดับเบิลคลิก = เล่นใหม่ (ไม่มีปุ่มบนจอ)
resize();
reset();
requestAnimationFrame(frame);
