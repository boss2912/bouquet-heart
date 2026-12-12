"""รวมทุกไฟล์ให้เป็นไฟล์ HTML ไฟล์เดียว -> dist/bouquet-heart.html

ทำไมต้องมี: ตอนพัฒนาเราแยกโค้ดหลายไฟล์ให้แก้ง่าย
แต่เวลาจะส่งให้คนอื่นเปิด (แชต, อีเมล, แฟลชไดรฟ์) ไฟล์เดียวสะดวกกว่า

วิธีใช้ (รันจากโฟลเดอร์ไหนก็ได้):
    python scripts/build.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent      # โฟลเดอร์โปรเจกต์
OUT = ROOT / "dist" / "bouquet-heart.html"


def read(rel_path):
    return (ROOT / rel_path).read_text(encoding="utf-8")


def inline_css(match):
    # <link rel="stylesheet" href="css/style.css">  ->  <style> ...เนื้อไฟล์... </style>
    return "<style>\n" + read(match.group(1)) + "</style>"


def inline_js(match):
    # <script src="src/x.js"></script>  ->  <script> ...เนื้อไฟล์... </script>
    return "<script>\n" + read(match.group(1)) + "</script>"


def main():
    html = read("index.html")
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', inline_css, html)
    html = re.sub(r'<script src="([^"]+)"></script>', inline_js, html)

    leftover = re.findall(r'(?:src|href)="(?!http)([^"]+\.(?:js|css))"', html)
    if leftover:                                   # กันลืม: ถ้ายังมีไฟล์ที่ไม่ได้ถูกรวม ให้หยุดเลย
        raise SystemExit(f"ยังมีไฟล์ที่ไม่ได้รวม: {leftover}")

    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(html, encoding="utf-8", newline="\n")
    print(f"สร้างแล้ว: {OUT.relative_to(ROOT)} ({len(html) / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
