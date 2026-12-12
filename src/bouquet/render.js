/* วาดช่อดอกไม้เป็นภาพสีลงผืนภาพเล็ก (1 พิกเซล = 1 ตัวอักษร) ก่อนแปลงเป็น ASCII */
'use strict';

/* =====================================================================
   วาดช่อดอกไม้ลงผืนภาพเล็ก (ยังเป็นสี ไม่ใช่ตัวอักษร)
   เคล็ดลับ: กลีบสว่าง + ขอบกลีบมืด -> พอแปลงเป็นตัวอักษรแล้วยังเห็นเป็นกลีบๆ
   ===================================================================== */
const NECK = 1.05;                                       // ตำแหน่งคอช่อ (จุดที่กระดาษรวบ)
const STEM = [90, 132, 88];                              // สีก้าน: เขียวเสจหม่น เข้ากับใบ
const BOTTOM_STEMS = [[90, 132, 88], [105, 145, 98], [75, 115, 80]];

function petal(x, y, rx, ry, a, fill, edge, g = octx) {
  g.fillStyle = fill;
  g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 6.2832); g.fill();
  g.strokeStyle = edge; g.stroke();
}
const easeOut = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);   // เริ่มเร็วแล้วค่อยๆ ชะลอ ไม่มีเด้ง

// กุหลาบ: ตูมก้นหอยตรงกลาง + กลีบ 5 ชั้น (3 / 4 / 5 / 6 / 7 กลีบ จากในออกนอก)
// open 0 -> 1: ชั้นในสุดคลี่ก่อน แล้วชั้นถัดไปค่อยๆ ออกมาทีละชั้น
const LAYERS = [
  // 4 ชั้น กลีบใหญ่ (ความละเอียดของ ASCII ไม่พอให้เห็นกลีบเล็กๆ 5 ชั้น — ลองแล้วเป็นจุดกระจาย)
  { n: 4, d: 0.13, rx: 0.30, ry: 0.24, k: 1.12 },
  { n: 5, d: 0.28, rx: 0.38, ry: 0.29, k: 1.02 },
  { n: 6, d: 0.44, rx: 0.45, ry: 0.34, k: 0.92 },
  { n: 7, d: 0.60, rx: 0.50, ry: 0.37, k: 0.82 }
];
const layerOpen = (open, i) => easeOut((open - i * 0.2) / 0.4);     // ชั้นที่ i เริ่มคลี่ที่ open = 0.2·i
function drawRose(x, y, r, c, sh, spin, open, g = octx) {   // g = ผืนที่จะวาดลง
  if (r <= 0.005) return;
  // วงมืดรอบดอก: กลายเป็นช่องว่างใน ASCII -> ดอกแยกจากดอกข้างๆ ชัด ไม่กลืนเป็นก้อนเดียว
  let extent = 0.2;
  LAYERS.forEach((L, i) => { extent = Math.max(extent, (L.d + L.rx) * layerOpen(open, i)); });
  g.fillStyle = 'rgb(6,6,6)';
  g.beginPath(); g.arc(x, y, r * (extent + 0.13), 0, 6.2832); g.fill();

  const edge = 'rgb(4,4,4)';                                  // ขอบกลีบดำสนิท -> เป็นช่องว่างใน ASCII ชัดๆ
  for (let i = LAYERS.length - 1; i >= 0; i--) {              // วาดชั้นนอกก่อน ชั้นในทับข้างบน
    const L = LAYERS[i], ro = layerOpen(open, i);
    if (ro < 0.05) continue;
    for (let k = 0; k < L.n; k++) {
      const a = spin + i * 0.55 + k * 2 * Math.PI / L.n;
      const d = r * L.d * ro, rx = r * L.rx * (0.45 + 0.55 * ro), ry = r * L.ry * (0.45 + 0.55 * ro);
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
      g.lineWidth = r * 0.07;                                  // ขอบบาง: พอแบ่งกลีบ แต่ไม่กินพื้นที่สีจนเป็นจุดๆ
      petal(px, py, rx, ry, a, col(c, L.k * sh), edge, g);
      // ขอบกลีบที่ม้วนออก สีอ่อนกว่า -> เห็นเป็นกลีบกุหลาบซ้อนกัน
      g.fillStyle = col(c, (L.k + 0.3) * sh);
      g.beginPath();
      g.ellipse(px + Math.cos(a) * rx * 0.45, py + Math.sin(a) * rx * 0.45, rx * 0.42, ry * 0.4, a, 0, 6.2832);
      g.fill();
    }
  }
  // ตูมกลางดอก + เส้นก้นหอย (ตอนยังไม่บานจะเห็นแค่ส่วนนี้)
  g.fillStyle = col(c, 0.95 * sh);
  g.beginPath(); g.arc(x, y, r * 0.15, 0, 6.2832); g.fill();
  g.strokeStyle = edge; g.lineWidth = r * 0.07;
  g.beginPath();
  for (let a = 0; a <= 4 * Math.PI; a += 0.3) {
    const rr = r * 0.15 * (1 - a / (4 * Math.PI));
    const px = x + Math.cos(a + spin) * rr, py = y + Math.sin(a + spin) * rr;
    if (a === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.stroke();
}
// ดอกที่บานครบแล้วหน้าตาไม่เปลี่ยน -> วาดครั้งเดียวเก็บเป็นรูป แล้วแปะรูปนั้นทุกเฟรม
// (วัดแล้ว: การวาดกลีบใหม่ทุกเฟรม ~75 ชิ้นต่อดอก x 25 ดอก กินเวลาราว 2 ใน 3 ของทั้งเฟรม)
function roseSprite(o, r, sh) {
  const key = `${B.R}|${ASP}|${ssNow}`;                      // ขนาดจอ/ความละเอียดเปลี่ยน = วาดรูปใหม่
  if (o.sprite && o.sprite.key === key) return o.sprite;
  const half = r * 1.3;                                      // ครอบวงมืดรอบดอกได้พอดี
  const sx = B.R * ssNow, sy = B.R * ASP * ssNow;            // พิกเซลต่อ 1 หน่วยรัศมีช่อ
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(half * 2 * sx); cv.height = Math.ceil(half * 2 * sy);
  const g = cv.getContext('2d');
  g.setTransform(sx, 0, 0, sy, cv.width / 2, cv.height / 2);
  drawRose(0, 0, r, o.c, sh, o.spin, 1, g);
  o.sprite = { key, cv, w: cv.width / sx, h: cv.height / sy };
  return o.sprite;
}
function drawLeaf(x, y, ang, len, c, sh) {
  if (len <= 0.005) return;
  octx.fillStyle = col(c, 0.9 * sh);
  octx.beginPath();
  octx.ellipse(x + Math.cos(ang) * len * 0.45, y + Math.sin(ang) * len * 0.45, len * 0.5, len * 0.2, ang, 0, 6.2832);
  octx.fill();
  octx.strokeStyle = col(c, 0.45 * sh); octx.lineWidth = len * 0.06;
  octx.beginPath(); octx.moveTo(x, y); octx.lineTo(x + Math.cos(ang) * len * 0.9, y + Math.sin(ang) * len * 0.9); octx.stroke();
}
function poly(pts) {
  octx.beginPath(); octx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) octx.lineTo(pts[i][0], pts[i][1]);
  octx.closePath(); octx.fill();
}
function line(x0, y0, x1, y1) { octx.beginPath(); octx.moveTo(x0, y0); octx.lineTo(x1, y1); octx.stroke(); }

// กระดาษหลัง: แต่ละแผ่นเป็นรูปว่าวปลายแหลม เริ่มที่คอช่อ
function drawBackPaper(alpha, unfold) {
  octx.globalAlpha = alpha;
  for (const s of scene.sheets) {
    const sa = -Math.PI / 2 + s.off * 0.3 * (0.6 + 0.4 * unfold);     // กางออกเล็กน้อยระหว่างยก
    const L = s.L * (0.1 + 0.9 * unfold);                              // ยกขึ้นจากคอช่อ (ห่อขึ้นมา)
    const at = (ang, len) => [Math.cos(ang) * len, NECK + Math.sin(ang) * len];
    const tip = at(sa, L), c1 = at(sa - 0.17, L * 0.9), c2 = at(sa + 0.17, L * 0.9);
    octx.fillStyle = col(s.c, 0.55);                                  // สว่างพอเห็นสี แต่ยังหรี่กว่าดอก
    poly([[-0.12, NECK], c1, tip, c2, [0.12, NECK]]);
    octx.strokeStyle = col(s.c, 0.9); octx.lineWidth = 0.03;          // ขอบกระดาษสว่าง
    line(c1[0], c1[1], tip[0], tip[1]); line(tip[0], tip[1], c2[0], c2[1]);
    octx.strokeStyle = col(s.c, 0.3); octx.lineWidth = 0.02;           // รอยพับกลางแผ่น
    line(0, NECK, tip[0] * 0.92, NECK + (tip[1] - NECK) * 0.92);
  }
  octx.globalAlpha = 1;
}
// กระดาษหน้า: 2 แผ่นห่อทับโคนดอก ซ้ายครีม ขวาชมพู
const FLAPS = [
  { c: [222, 190, 172], pts: [[-1.5, 0.02], [-0.85, 0.38], [0.18, 0.56], [0.13, NECK], [-0.14, NECK]] },
  { c: [215, 145, 165], pts: [[1.5, 0.0], [0.9, 0.4], [-0.12, 0.64], [-0.13, NECK], [0.14, NECK]] }
];
function drawFrontPaper() {
  for (const f of FLAPS) {
    octx.fillStyle = col(f.c, 0.64);
    poly(f.pts);
    octx.strokeStyle = col(f.c, 0.95); octx.lineWidth = 0.035;          // ขอบบนสว่าง = เห็นทรงกระดาษ
    octx.beginPath(); octx.moveTo(f.pts[0][0], f.pts[0][1]);
    octx.lineTo(f.pts[1][0], f.pts[1][1]); octx.lineTo(f.pts[2][0], f.pts[2][1]); octx.stroke();
    octx.strokeStyle = col(f.c, 0.3); octx.lineWidth = 0.02;           // รอยพับ
    line(f.pts[1][0], f.pts[1][1], f.pts[4][0] * 0.5, NECK - 0.05);
  }
}
// วาดของใน draw() เฉพาะส่วนที่อยู่ซ้ายของเส้น x = edge (ใช้ทำกระดาษที่กำลังห่อจากซ้ายไปขวา)
function leftOf(edge, draw) {
  octx.save();
  octx.beginPath(); octx.rect(-2.5, -3, edge + 2.5, 6); octx.clip();
  draw();
  octx.restore();
}

// คืนค่า: สีของทุกช่อง + ตัวเลขสำหรับแถบสถานะ
function renderBouquet(t) {
  const SS = ssNow;
  octx.setTransform(1, 0, 0, 1, 0, 0);
  octx.clearRect(0, 0, off.width, off.height);
  octx.setTransform(B.R * SS, 0, 0, B.R * ASP * SS, B.cx * SS, B.cy * ASP * SS);   // ต่อจากนี้วาดในหน่วยรัศมีช่อ

  // ช่อแกว่งช้าๆ แล้วค่อยๆ หยุดนิ่งตรงหน้าตอนจบ
  // แกว่งกว้างตอนประกอบ แล้วเหลือแกว่งเบาๆ ไม่หยุดนิ่งสนิท (บอสขอให้ช่อขยับนิดหน่อย)
  const theta = (0.25 * (1 - smooth(12, BUILD_END, t)) + 0.05) * Math.sin(t * 0.35);
  const cs = Math.cos(theta), sn = Math.sin(theta);

  // กระดาษหลัง: เริ่มกางหลังดอกกลุ่มแรกขึ้นมาแล้ว (กางช้าๆ 5 วิ)
  // ก้านใต้คอช่อ 11 ก้าน: งอกเป็นอย่างแรก (ก่อนดอก) แกว่งตามช่อ
  const stemLen = smooth(1.0, 2.6, t);
  if (stemLen > 0) {
    octx.lineCap = 'round'; octx.lineWidth = 0.04;
    for (let k = 0; k < 11; k++) {
      const off = (k - 5) / 5;
      const x0 = off * 0.06, y0 = NECK;
      const x1 = off * 0.3 + Math.sin(k * 1.7) * 0.02 + theta * 0.25 + Math.sin(t * 0.7 + k) * 0.012;
      const y1 = y0 + (1.07 + Math.cos(k * 2.3) * 0.06) * stemLen;
      octx.strokeStyle = col(BOTTOM_STEMS[k % 3], 1);
      octx.beginPath(); octx.moveTo(x0, y0); octx.lineTo(x1, y1); octx.stroke();
      if (stemLen > 0.95) {                                       // ปลายตัดสีอ่อน
        octx.fillStyle = col([160, 185, 140], 1);
        octx.beginPath(); octx.arc(x1, y1, 0.025, 0, 6.2832); octx.fill();
      }
    }
  }

  // ห่อกระดาษ (หลังดอกบานครบแล้ว): แผ่นหลังโผล่ออกมาทางซ้าย แล้วค่อยๆ ห่อไปทางขวา
  const wrapBack = smooth(WRAP_START, WRAP_START + 2.5, t);
  if (wrapBack > 0) leftOf(-2 + 4 * wrapBack, () => drawBackPaper(1, 1));

  // ดอก/ใบ/ยิปโซ: หมุนตามแกนตั้ง แล้วเรียงจากหลังไปหน้า
  const items = [];
  let open = 0;
  for (const o of scene.flowers) {
    if (t < o.t0 - 1.0) continue;                              // เข้ามาก่อน 1 วิ ให้ก้านงอกขึ้นไปรอ
    const reveal = smooth(0, DRAW_TIME, t - o.t0);             // วาดออกจากกลางดอกช้าๆ
    const op = smooth(o.b0, o.b0 + o.bloom, t);                // บานช้าๆ ของใครของมัน
    if (op >= 1) open++;
    items.push({ type: 0, o, reveal, op });
  }
  for (const o of scene.leaves) if (t >= o.t0) items.push({ type: 1, o, g: easeOut((t - o.t0) / 1.6) });
  for (const o of scene.breath) if (t >= o.t0) items.push({ type: 2, o, g: smooth(0, 1.2, t - o.t0) });
  for (const it of items) {
    const [x, y, z] = it.o.p;
    it.x = x * cs + z * sn; it.y = y; it.z = -x * sn + z * cs;
    if (it.type === 0) {                                         // ดอกแต่ละดอกโยกเบาๆ คนละจังหวะ
      it.x += Math.sin(t * 0.8 + it.o.spin) * 0.012;
      it.y += Math.cos(t * 0.65 + it.o.spin * 1.3) * 0.012;
    }
  }
  items.sort((a, b) => a.z - b.z);

  // ก้านดอก: งอกจากคอช่อขึ้นไปหาดอกแต่ละดอก แล้วดอกค่อยถูกวาดที่ปลายก้าน
  octx.lineCap = 'round';
  octx.lineWidth = 0.035;
  for (const it of items) {
    if (it.type !== 0 || it.z < -0.35) continue;
    const g = smooth(it.o.t0 - 1.0, it.o.t0 + 0.4, t);        // ความยาวก้าน 0 -> 1
    if (g <= 0) continue;
    const bx = it.x * 0.08, by = NECK;                         // โคนก้านรวมกันที่คอช่อ
    const qx = it.x * 0.55 + Math.sin(t * 0.9 + it.o.spin) * 0.05;   // จุดดัดให้ก้านโค้ง และไหวเบาๆ
    const qy = (it.y + NECK) / 2 + 0.15;
    octx.strokeStyle = col(STEM, 0.7 + 0.3 * clamp((it.z + 0.35) / 1.35, 0, 1));
    octx.beginPath(); octx.moveTo(bx, by);
    for (let k = 1; k <= 14; k++) {
      const u = g * k / 14, v = 1 - u;
      octx.lineTo(v * v * bx + 2 * v * u * qx + u * u * it.x, v * v * by + 2 * v * u * qy + u * u * it.y);
    }
    octx.stroke();
  }
  for (const it of items) {
    if (it.z < -0.35) continue;                                  // อยู่หลังช่อ มองไม่เห็น
    const sh = 0.7 + 0.3 * clamp((it.z + 0.35) / 1.35, 0, 1);    // ยิ่งอยู่หลังยิ่งมืด (ไม่มืดจนตัวอักษรบาง)
    const sc = 1 + 0.12 * it.z;                                  // ยิ่งอยู่หน้ายิ่งใหญ่
    const o = it.o;
    if (it.type === 0) {
      // วาดในวงกลมที่ค่อยๆ ขยายจากกลางดอก -> เหมือนปากกาเขียนออกมา ขนาดดอกจริงไม่เปลี่ยน
      const r = o.r * sc;
      if (it.op >= 1 && it.reveal >= 1) {                        // บานครบแล้ว: แปะรูปที่เก็บไว้
        const sp = roseSprite(o, r, sh);
        octx.drawImage(sp.cv, it.x - sp.w / 2, it.y - sp.h / 2, sp.w, sp.h);
      } else {                                                   // ยังบานอยู่: วาดสดทีละกลีบ
        octx.save();
        octx.beginPath(); octx.arc(it.x, it.y, r * 1.25 * it.reveal + 0.001, 0, 6.2832); octx.clip();
        drawRose(it.x, it.y, r, o.c, sh, o.spin, it.op);
        octx.restore();
      }
    } else if (it.type === 1) {
      drawLeaf(it.x, it.y, Math.atan2(it.y + 0.3, it.x / 1.3)
               + Math.sin(t * 1.3 + o.len * 40) * 0.05 + Math.sin(t * 3.1 + o.len * 70) * 0.015,   // ใบไหวตามลมเบาๆ
               o.len * it.g, o.c, sh);
    } else {
      octx.globalAlpha = it.g; octx.fillStyle = col([235, 230, 220], 0.85 * sh);
      octx.beginPath(); octx.arc(it.x, it.y, o.r, 0, 6.2832); octx.fill(); octx.globalAlpha = 1;
    }
  }

  // กระดาษหน้า: เลื่อนขึ้นมาห่อโคนช่อ
  // กระดาษหน้า: ตามมาจากซ้ายไปขวาเหมือนกัน ขอบที่กำลังห่อเป็นเส้นสว่าง (รอยพับของกระดาษ)
  const wrapFront = smooth(WRAP_START + 1, WRAP_START + 3.8, t);
  if (wrapFront > 0) {
    const edge = -1.6 + 3.2 * wrapFront;
    leftOf(edge, drawFrontPaper);
    if (wrapFront < 1) {
      octx.save();
      octx.beginPath();                                          // ให้เส้นพับอยู่แค่ในรูปกระดาษ
      for (const f of FLAPS) { octx.moveTo(f.pts[0][0], f.pts[0][1]); for (const q of f.pts) octx.lineTo(q[0], q[1]); octx.closePath(); }
      octx.clip();
      octx.strokeStyle = 'rgb(245,232,218)'; octx.lineWidth = 0.06;
      line(edge, -0.2, edge, NECK + 0.1);
      octx.restore();
    }
  }

  // ด้ามช่อพันริบบิ้นแดง: ค่อยๆ ยืดลงมาจากคอช่อ (มาหลังกระดาษหน้า ไม่โผล่มาโดดๆ ก่อนดอก)
  const hGrow = easeOut((t - (WRAP_START + 3)) / 2.0);
  if (hGrow > 0) {
    const bottom = NECK + 0.62 * hGrow;                         // ด้ามริบบิ้นสั้นลง ให้เห็นก้านข้างล่าง
    octx.fillStyle = 'rgb(120,20,38)';
    poly([[-0.17, NECK], [0.17, NECK], [0.17 - 0.03 * hGrow, bottom], [-0.17 + 0.03 * hGrow, bottom]]);
    octx.fillStyle = 'rgb(75,10,22)';                              // ลายพันเฉียง
    for (let k = 0; k < 5; k++) {
      const y0 = NECK + 0.08 + k * 0.16;
      if (y0 + 0.1 > bottom) break;
      poly([[-0.16, y0], [0.16, y0 + 0.07], [0.16, y0 + 0.1], [-0.16, y0 + 0.03]]);
    }
  }

  // โบว์: ผูกเป็นอย่างสุดท้าย ขยายนุ่มๆ ไม่เด้ง
  const gR = smooth(WRAP_START + 4, WRAP_START + 5.5, t);
  if (gR > 0) {
    octx.save(); octx.translate(0, NECK); octx.scale(1.3, 1.3);
    octx.beginPath(); octx.rect(-0.45 * gR, -0.3, 0.9 * gR, 0.3 + 0.75 * gR); octx.clip();   // เผยจากกลางออกข้าง+ลงล่าง
    const red = [190, 55, 75];
    octx.fillStyle = col(red, 0.8);
    // หางโบว์พริ้วตามลม: ยิ่งไกลจากปมยิ่งไหวมาก
    const fl = (y, k) => (Math.sin(t * 2.3 + y * 3 + k) * 0.035 + Math.sin(t * 4.1 + k) * 0.01) * (y / 0.6);
    poly([[-0.03, 0], [-0.3 + fl(0.55, 0), 0.55], [-0.2 + fl(0.5, 0), 0.5], [-0.15 + fl(0.6, 0), 0.6], [0, 0.05]]);
    poly([[0.03, 0], [0.3 + fl(0.55, 2), 0.55], [0.2 + fl(0.5, 2), 0.5], [0.15 + fl(0.6, 2), 0.6], [0, 0.05]]);
    for (const s of [-1, 1]) {
      octx.fillStyle = col(red, 1);
      octx.beginPath(); octx.ellipse(s * 0.22, -0.05, 0.23, 0.12, -s * 0.35, 0, 6.2832); octx.fill();
      octx.fillStyle = col(red, 0.45);
      octx.beginPath(); octx.ellipse(s * 0.21, -0.05, 0.12, 0.05, -s * 0.35, 0, 6.2832); octx.fill();
    }
    octx.fillStyle = col([215, 120, 125], 1);
    octx.beginPath(); octx.arc(0, 0, 0.07, 0, 6.2832); octx.fill();
    octx.restore();
  }

  // ป้ายห้อย: ทั้งชิ้น (เชือก กรอบ ตัวหนังสือ พู่) วาดเป็นตัวอักษรใน ascii.js — ที่นี่บอกแค่ว่าถึงขั้นไหนแล้ว
  let tag = null;
  // ลำดับ: โบว์ผูกเสร็จ (WRAP_START + 5.5) -> เชือกค่อยๆ ยื่นออกมา -> เชือกครบแล้วการ์ดค่อยโผล่
  const gT = smooth(WRAP_START + 5.6, WRAP_START + 6.5, t);
  if (gT > 0) tag = { string: gT, a: clamp((t - (WRAP_START + 6.5)) / 1.0, 0, 1) };

  // กลีบร่วง
  let falling = 0;
  for (const p of scene.petals) {
    const age = t - p.t0;
    if (age < 0) continue;
    const py = p.y + age * p.speed, px = p.x + Math.sin(age * 1.4 + p.sway) * 0.1;   // ร่วงช้าๆ โยกซ้ายขวา
    if (py > 2.3) continue;
    falling++;                                                    // นับเฉพาะกลีบที่ยังลอยอยู่
    octx.fillStyle = col(p.c, 0.9);
    octx.beginPath(); octx.ellipse(px, py, 0.05, 0.035, age * 2, 0, 6.2832); octx.fill();
  }

  // ย่อผืนละเอียดลงเหลือ 1 พิกเซลต่อ 1 ตัวอักษร (เฉลี่ยสีของจุดย่อยๆ ให้ขอบนุ่ม)
  sctx.clearRect(0, 0, cols, rows);
  sctx.imageSmoothingEnabled = true; sctx.imageSmoothingQuality = 'high';
  sctx.drawImage(off, 0, 0, cols, rows);
  const data = sctx.getImageData(0, 0, cols, rows).data;
  return { data, open, falling, tag };
}
