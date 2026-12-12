/* สร้างฉากช่อดอกไม้: ตำแหน่ง สี เวลาโผล่ของดอก ใบ ยิปโซ กลีบร่วง และกระดาษห่อ */
'use strict';

/* =====================================================================
   ฉากช่อดอกไม้ — หน่วยเป็น "รัศมีช่อ" (R = 1), แกน y ชี้ลง, z ชี้เข้าหาคนดู
   ===================================================================== */
function buildScene() {
  const rnd = seeded(7);
  const flowers = [];
  const N = 15, golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {                // จุดบนโดมแบบ fibonacci -> ดอกกระจายสวย ไม่ซ้อนกัน
    const u = i / (N - 1), z = 1 - u * 0.85, rr = Math.sqrt(1 - z * z), a = i * golden;
    const g = i === 0 ? 0 : ORDER[i % ORDER.length];       // ดอกกลางเป็นสีแดงเสมอ
    const shades = GROUPS[g];
    const appear = GROUP_START + g * GROUP_GAP + rnd() * 0.5;  // แต่ละดอกในกลุ่มต่างกันเล็กน้อย
    flowers.push({
      p: [Math.cos(a) * rr * 1.3, Math.sin(a) * rr * 0.9 - 0.3, z],
      r: i === 0 ? 0.5 : 0.36 + rnd() * 0.08,       // ดอกน้อยลงแต่ใหญ่ขึ้น -> เห็นกลีบซ้อนชัด
      c: shades[(rnd() * shades.length) | 0],
      group: g,
      t0: appear,                                 // เริ่มลอยขึ้น
      b0: appear + 0.4 + rnd() * 0.4,             // เริ่มบาน (หลังลอยขึ้นมาได้หน่อย)
      bloom: 4.0 + rnd() * 0.8,                   // บานช้าๆ ทีละชั้น และช้าเร็วต่างกัน -> ไม่ดูเป็นหุ่นยนต์
      spin: rnd() * 6.28
    });
  }
  const leaves = [];
  const greens = [[95, 135, 105], [110, 150, 140], [70, 115, 80]];   // เขียวเสจ/ยูคาลิปตัส
  for (let k = 0; k < 18; k++) {
    const a = k / 18 * Math.PI * 2 + (rnd() - 0.5) * 0.3;
    leaves.push({ p: [Math.cos(a) * 1.35, Math.sin(a) * 0.95 - 0.3, 0.05], len: 0.38 + rnd() * 0.14,
                  c: greens[k % 3], t0: 3.0 + rnd() * 6 });
  }
  const breath = [];                           // ดอกยิปโซ: 28 กระจุก กระจุกละ 4 ดอกเล็กสีขาว
  for (let k = 0; k < 28; k++) {
    const rad = Math.sqrt(rnd()), a = rnd() * Math.PI * 2;
    const ex = Math.cos(a) * rad, ey = Math.sin(a) * rad;
    const z = Math.sqrt(Math.max(0.02, 1.12 - ex * ex - ey * ey)), t0 = 9 + rnd() * 3.5;
    for (let j = 0; j < 4; j++) {
      const ja = j * 1.57 + rnd(), jr = 0.04 + rnd() * 0.03;
      breath.push({ p: [ex * 1.3 + Math.cos(ja) * jr, ey * 0.95 - 0.3 + Math.sin(ja) * jr, z + 0.01],
                    r: 0.03 + rnd() * 0.02, t0: t0 + j * 0.25 });
    }
  }
  const petals = [];                           // กลีบที่ร่วงลงมา: 3 รอบ แต่ละกลีบเริ่มร่วงเวลาสุ่มในช่วงของรอบนั้น
  const fall = [PAL.red, PAL.pink, PAL.blush, PAL.deep, PAL.cream, PAL.lilac];
  for (const [from, to] of PETAL_WAVES) {
    for (let k = 0; k < 6; k++) {
      const f = flowers[(rnd() * flowers.length) | 0];        // หลุดจากดอกจริงๆ สีเดียวกับดอกนั้น
      petals.push({ x: f.p[0] + (rnd() - 0.5) * f.r, y: f.p[1] + (rnd() - 0.2) * f.r * 0.6,
                    t0: from + rnd() * (to - from), speed: 0.16 + rnd() * 0.08, sway: rnd() * 6.28, c: f.c });
    }
  }
  // กระดาษห่อด้านหลัง: 7 แผ่นปลายแหลม บานออกจากคอช่อเป็นรูปพัด
  const sheets = [];
  for (let s = 0; s < 7; s++) {
    const off = s - 3;
    sheets.push({ off, L: 2.75 - Math.abs(off) * 0.12,
                  c: s % 2 ? [205, 135, 158] : [212, 186, 168], order: -Math.abs(off) });
  }
  sheets.sort((p, q) => p.order - q.order);    // แผ่นริมวาดก่อน แผ่นกลางทับข้างบน
  return { flowers, leaves, breath, petals, sheets };
}
const scene = buildScene();
