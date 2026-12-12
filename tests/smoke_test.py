"""ทดสอบแบบเปิดใช้งานจริง: เปิดหน้าเว็บในเบราว์เซอร์ แล้วถ่ายภาพตามจังหวะสำคัญ

ตรวจ 3 อย่าง
  1. ไม่มี error ใน console ตลอดทั้งเรื่อง
  2. แต่ละช่วงมีของบนจอจริง (ภาพไม่ดำทั้งจอ)
  3. หัวใจใส่คำได้ครบ และไม่มีคำซ้ำ

ต้องมี Playwright ก่อน:
    pip install playwright
    python -m playwright install chromium

วิธีใช้:
    python tests/smoke_test.py                  # ทดสอบ index.html (หลายไฟล์)
    python tests/smoke_test.py --dist           # ทดสอบ dist/bouquet-heart.html (หลังรัน build.py)
    python tests/smoke_test.py --mobile         # จอขนาดมือถือ 390x844

ภาพจะอยู่ที่ tests/output/ (ไม่ได้เก็บขึ้น git)
"""
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "tests" / "output"

# จังหวะที่ถ่ายภาพ (วินาที) -> ชื่อช่วง  (ต้องตรงกับไทม์ไลน์ใน src/config.js)
CHECKPOINTS = {
    6: "flowers-blooming",
    17: "wrapping",
    23: "bouquet-hold",
    26.5: "dissolve",
    35: "heart-typing",
    50: "heart-ripple",
}


def main():
    use_dist = "--dist" in sys.argv
    mobile = "--mobile" in sys.argv
    page_file = ROOT / ("dist/bouquet-heart.html" if use_dist else "index.html")
    size = {"width": 390, "height": 844} if mobile else {"width": 1280, "height": 720}
    tag = ("dist-" if use_dist else "") + ("mobile" if mobile else "desktop")
    OUTPUT.mkdir(parents=True, exist_ok=True)

    errors, problems = [], []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport=size)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.goto(page_file.as_uri())
        start = time.time()

        for t, name in CHECKPOINTS.items():
            time.sleep(max(0, t - (time.time() - start)))
            shot = OUTPUT / f"{tag}_{t:05.1f}s_{name}.png"
            page.screenshot(path=str(shot))
            # นับพิกเซลที่ไม่ดำในพื้นที่ภาพ: ถ้าน้อยมาก แปลว่าช่วงนั้นไม่มีอะไรขึ้นจอ
            lit = page.evaluate("""() => {
                const c = document.getElementById('c'), g = c.getContext('2d');
                const d = g.getImageData(0, 0, c.width, c.height).data;
                let n = 0;
                for (let i = 0; i < d.length; i += 16) if (d[i] + d[i + 1] + d[i + 2] > 120) n++;
                return n;
            }""")
            print(f"  {t:5.1f}s  {name:16} สว่าง {lit:7d} จุด  -> {shot.name}")
            if lit < 500:
                problems.append(f"{name}: จอแทบไม่มีอะไร ({lit} จุด)")

        words = page.evaluate("heart.words.map(w => w.text)")
        if len(words) != len(set(words)):
            problems.append("หัวใจมีคำซ้ำ")
        print(f"  หัวใจ: {len(words)} คำ (ไม่ซ้ำ {len(set(words))})")
        browser.close()

    problems += [f"console error: {e}" for e in errors]
    if problems:
        print("ไม่ผ่าน:")
        for item in problems:
            print("  -", item)
        sys.exit(1)
    print(f"ผ่าน ({tag})")


if __name__ == "__main__":
    main()
