/* ดาวกะพริบพื้นหลัง */
'use strict';

/* =====================================================================
   ดาวพื้นหลัง
   ===================================================================== */
function makeStars() {
  const rnd = seeded(3);
  stars = []; sparkles = [];
  const n = Math.round(W * H / 4500);
  for (let i = 0; i < n; i++)
    stars.push({ x: rnd() * W, y: rnd() * H, s: rnd() * 1.3 + 0.4, ph: rnd() * 6.28, sp: 0.5 + rnd() * 2 });
  for (let i = 0; i < 14; i++)
    sparkles.push({ x: rnd() * W, y: rnd() * H, len: 5 + rnd() * 9, ph: rnd() * 6.28, sp: 0.4 + rnd() * 0.9 });
}
function drawStars(t) {
  for (const s of stars) {
    const a = 0.15 + 0.6 * (0.5 + 0.5 * Math.sin(t * s.sp + s.ph));
    ctx.fillStyle = `rgba(220,230,255,${a.toFixed(3)})`;
    ctx.fillRect(s.x, s.y, s.s, s.s);
  }
  ctx.lineWidth = 1;
  for (const s of sparkles) {                            // ประกายรูปกากบาท
    const a = Math.sin(t * s.sp + s.ph);
    if (a <= 0) continue;
    const L = s.len * a;
    ctx.strokeStyle = `rgba(255,255,255,${(a * 0.8).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(s.x - L, s.y); ctx.lineTo(s.x + L, s.y);
    ctx.moveTo(s.x, s.y - L); ctx.lineTo(s.x, s.y + L);
    ctx.stroke();
  }
}
