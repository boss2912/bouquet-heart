# 💐 Bouquet → ❤️ — ASCII bouquet that turns into a heart

เว็บหน้าเดียว: ช่อดอกไม้กุหลาบที่ "ถูกเขียน" ขึ้นมาด้วยตัวอักษร ASCII ทีละดอก
ค้างไว้ 3 วินาที แล้วสลายเป็นโค้ด ก่อนจะกลายเป็นรูปหัวใจที่เขียนด้วยคำว่า
"ฉันรักเธอ" กว่า 100 ภาษา และกระเพื่อมเหมือนหยดน้ำตกลงน้ำนิ่ง

*A single-page animation: an ASCII rose bouquet is written in, holds for 3 seconds,
dissolves into code, and becomes a heart made of "I love you" in 100+ languages
that ripples like a water drop.*

---

## 🙏 แรงบันดาลใจ / Credits

โปรเจกต์นี้ทำขึ้นเพราะเห็นผลงานของครีเอเตอร์สองท่านนี้แล้วชอบมาก
**ไอเดียและแนวคิดเป็นของพวกเขา** โค้ดในนี้เขียนขึ้นใหม่ทั้งหมดเพื่อการเรียนรู้
ไม่ได้ใช้โค้ดต้นฉบับ และ **ไม่ได้ทำเพื่อหากำไร** แจกให้ใช้ฟรี

*This project exists because of the work of two creators. **The idea and concept are
theirs.** All code here was written from scratch for learning — none of their source code
is used — and it is **non-commercial**, shared for free.*

| ส่วน / Part | ครีเอเตอร์ / Creator | ผลงานต้นฉบับ / Original |
|---|---|---|
| ช่อดอกไม้ ASCII / ASCII bouquet | **@dwcminh.ascii** — *"i make ascii art for fun"* · [Instagram](https://www.instagram.com/dwcminh.ascii/) · [Ko-fi (support them)](https://ko-fi.com/dwcminhascii) | [reel](https://www.instagram.com/reel/DgWw1oHh_5T/) |
| หัวใจ "I love you" หลายภาษา / Multilingual "I love you" heart | **irem — @buildmeri** · [Instagram](https://www.instagram.com/buildmeri/) | [reel 1](https://www.instagram.com/reel/DeadpvNIb9W/) · [reel 2](https://www.instagram.com/reel/DeQDwXioXRP/) |

ถ้าชอบงานนี้ ไปกดติดตามและสนับสนุนต้นฉบับได้เลย 💛
*If you like this, please go follow and support the original creators.*

---

## ▶️ เปิดดู / Run

ไม่ต้องติดตั้งอะไร — **ดับเบิลคลิก `index.html`** เปิดในเบราว์เซอร์ได้เลย
(ดับเบิลคลิกบนหน้าเว็บ = เล่นใหม่) หรือโหลดไฟล์เดียวจาก [Release v1.0](https://github.com/boss2912/bouquet-heart/releases/tag/v1.0)

**วิธีติดตั้งแบบละเอียด (Windows / macOS / Conda): [`docs/INSTALL.md`](docs/INSTALL.md)**

*No install needed — just open `index.html` in a browser. Double-click the page to replay.*

อยากได้ไฟล์เดียวไว้ส่งต่อ / *Want one self-contained file to share?*

```bash
python scripts/build.py          # -> dist/bouquet-heart.html
```

## ✏️ อยากแก้อะไร แก้ที่ไหน / Where to change things

| อยากเปลี่ยน | ไฟล์ |
|---|---|
| ความเร็ว จังหวะ สี กลุ่มสีดอกไม้ ระลอกน้ำ | [`src/config.js`](src/config.js) — **ค่าที่ปรับได้รวมอยู่ที่นี่ที่เดียว** |
| เพิ่ม/ลบคำ "ฉันรักเธอ" | [`src/data/love-phrases.js`](src/data/love-phrases.js) |
| รูปทรงดอกกุหลาบ กระดาษห่อ ริบบิ้น | [`src/bouquet/render.js`](src/bouquet/render.js) |
| ตำแหน่ง/จำนวนดอก ใบ กลีบร่วง | [`src/bouquet/scene.js`](src/bouquet/scene.js) |
| โค้ด Python ที่โชว์ในแผงข้าง | [`src/data/code-snippets.js`](src/data/code-snippets.js) |

อธิบายการทำงานทั้งระบบ: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)

## 🧪 ทดสอบ / Test

```bash
pip install playwright && python -m playwright install chromium
python tests/smoke_test.py            # จอคอม
python tests/smoke_test.py --mobile   # จอมือถือ
```

เปิดหน้าเว็บจริง ถ่ายภาพทุกช่วงไว้ที่ `tests/output/` และตรวจว่าไม่มี error,
ทุกช่วงมีภาพขึ้นจอ และคำในหัวใจไม่ซ้ำกัน

## 📁 โครงสร้าง / Structure

```
bouquet-heart/
├─ index.html              หน้าเว็บ — โหลด CSS และ JS ตามลำดับ
├─ css/style.css           หน้าตาแผงโค้ด
├─ src/
│  ├─ config.js            ค่าที่ปรับได้ทั้งหมด (ไทม์ไลน์ สี ความเร็ว)
│  ├─ utils.js             ฟังก์ชันช่วย: สุ่มแบบ seed, easing, สี
│  ├─ data/                ข้อมูล: วลี "ฉันรักเธอ", ข้อความโค้ดที่โชว์
│  ├─ bouquet/             ช่อดอกไม้: scene.js (จัดฉาก) + render.js (วาดภาพสี)
│  ├─ layout.js            แบ่งจอ + ขนาดตาราง ASCII
│  ├─ stars.js             ดาวพื้นหลัง
│  ├─ ascii.js             แปลงภาพสี -> ตัวอักษร
│  ├─ heart.js             หัวใจ: จัดคำ พิมพ์ทีละตัว ระลอกน้ำ
│  ├─ code-panel.js        แผงโค้ดสีๆ
│  └─ main.js              ลูปหลัก / ไทม์ไลน์
├─ scripts/build.py        รวมเป็นไฟล์เดียว
├─ tests/smoke_test.py     ทดสอบเปิดใช้งานจริง
└─ docs/ARCHITECTURE.md    อธิบายการทำงาน
```

## 📜 License

โค้ดใช้สัญญาอนุญาต [MIT](LICENSE) — ใช้ แก้ แจกต่อได้ฟรี
ส่วนไอเดียและแนวคิดตั้งต้นเป็นของครีเอเตอร์ข้างบน กรุณาให้เครดิตพวกเขาด้วยถ้านำไปใช้

*Code is MIT-licensed. The original idea belongs to the creators credited above —
please credit them if you reuse this.*
