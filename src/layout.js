/* จัดหน้าจอ: แบ่งพื้นที่ภาพกับแผงโค้ด คำนวณขนาดตาราง ASCII ใหม่ทุกครั้งที่ขนาดจอเปลี่ยน */
'use strict';

/* =====================================================================
   จัดหน้าจอ: พื้นที่ภาพ (art) + แผงโค้ด
   ===================================================================== */
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
let ssNow = SUPERSAMPLE;                               // ความละเอียดที่ใช้จริง (ลดลงเองถ้าเครื่องช้า ดู main.js)
const off = document.createElement('canvas');          // ผืนวาดละเอียด ssNow เท่า
const octx = off.getContext('2d');
const small = document.createElement('canvas');        // ผืนภาพเล็ก: 1 พิกเซล = 1 ตัวอักษร (ย่อจาก off)
const sctx = small.getContext('2d', { willReadFrequently: true });
const codeEl = document.getElementById('code');
const linesEl = document.getElementById('lines');

let W, H, DPR, art, cellW, cellH, cols, rows, gx, gy, ASP, asciiFont, B, thr;
let stars = [], sparkles = [];
const heart = { words: [] };

let seen;                                              // เวลาที่แต่ละช่องมีตัวอักษรครั้งแรก (-1 = ยังไม่เคย)

function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = innerWidth; H = innerHeight;
  cv.width = W * DPR; cv.height = H * DPR;

  if (W > H * 1.15) {                                    // จอแนวนอน: โค้ดอยู่ซ้าย
    const cw = Math.round(Math.min(W * 0.36, 560));
    art = { x: cw, y: 0, w: W - cw, h: H };
    Object.assign(codeEl.style, { left: '0px', top: '0px', width: cw + 'px', height: H + 'px' });
    codeEl.className = 'side';
  } else {                                               // จอแนวตั้ง: โค้ดอยู่ล่าง
    const ah = Math.round(H * 0.64);
    art = { x: 0, y: 0, w: W, h: ah };
    Object.assign(codeEl.style, { left: '0px', top: ah + 'px', width: W + 'px', height: (H - ah) + 'px' });
    codeEl.className = 'bottom';
  }
  codeEl.style.fontSize = (W < 520 ? 10 : 12) + 'px';

  // ขนาดตัวอักษร ASCII: กว้างสุดราว 140 ตัวต่อแถว
  const fp = clamp(art.w / (140 * 0.55), 6, 16);
  asciiFont = `bold ${fp}px Consolas, "Courier New", monospace`;
  ctx.font = asciiFont;
  cellW = ctx.measureText('M').width;
  cellH = fp * 1.02;
  cols = Math.floor(art.w * 0.96 / cellW);
  rows = Math.floor(art.h * 0.92 / cellH);
  gx = art.x + (art.w - cols * cellW) / 2;
  gy = art.y + (art.h - rows * cellH) / 2;
  ASP = cellW / cellH;                                   // ช่องตัวอักษรสูงกว่ากว้าง -> ต้องบีบแกน y
  off.width = cols * ssNow; off.height = rows * ssNow;
  small.width = cols; small.height = rows;
  smoothBuf = null;

  const sqH = rows / ASP;                                // ความสูงในหน่วย "ช่องสี่เหลี่ยมจัตุรัส"
  const R = Math.min(cols / 3.9, sqH / 4.05);              // สูงตั้งแต่ปลายกระดาษ -1.7 ถึงปลายก้าน 2.15
  B = { R, cx: cols / 2, cy: sqH / 2 - 0.225 * R };

  const r = seeded(99);
  thr = new Float32Array(cols * rows);                   // ลำดับการหายของแต่ละช่อง (สุ่ม)
  for (let i = 0; i < thr.length; i++) thr[i] = r();
  seen = new Float32Array(cols * rows).fill(-1);

  makeStars();
  layoutHeart();
}
