/* ฟังก์ชันช่วยเล็กๆ ที่ใช้ทั้งโปรเจกต์: สุ่มแบบกำหนด seed, clamp, การไล่ค่าแบบนุ่ม, แปลงสี */
'use strict';

/* =====================================================================
   ตัวช่วยเล็กๆ
   ===================================================================== */
// สุ่มแบบกำหนด seed ได้ — ทำให้ช่อดอกไม้หน้าตาเหมือนเดิมทุกครั้งที่เปิด
function seeded(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const clamp  = (v, a, b) => v < a ? a : v > b ? b : v;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const col = (c, k) => `rgb(${Math.min(255, c[0] * k) | 0},${Math.min(255, c[1] * k) | 0},${Math.min(255, c[2] * k) | 0})`;
function shuffle(arr, rnd) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
