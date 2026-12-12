# วิธีติดตั้ง / Installation

มี 2 แบบ เลือกตามที่อยากทำ

| อยากทำอะไร | ต้องติดตั้ง | ไปที่ |
|---|---|---|
| แค่เปิดดู | ไม่ต้องติดตั้งอะไรเลย | [แบบที่ 1](#แบบที่-1-แค่เปิดดู) |
| แก้โค้ด รวมไฟล์ ทดสอบ | Git + Python (+ Playwright ถ้าจะรันเทส) | [Windows](#windows) · [macOS](#macos) · [Conda](#conda-ทุกระบบ) |

---

## แบบที่ 1: แค่เปิดดู

1. ไปที่หน้า [Release v1.0](https://github.com/boss2912/bouquet-heart/releases/tag/v1.0)
2. กดดาวน์โหลดไฟล์ `bouquet-heart.html`
3. ดับเบิลคลิกไฟล์ เปิดในเบราว์เซอร์ไหนก็ได้ (Chrome, Edge, Safari, Firefox)

ดับเบิลคลิกบนหน้าเว็บ = เล่นใหม่ ไฟล์นี้ใช้งานได้แบบออฟไลน์ ไม่ต้องต่อเน็ต

---

## แบบที่ 2: สำหรับแก้โค้ด

ทุกระบบใช้ขั้นตอนเหมือนกัน 4 ขั้น: **ติดตั้งเครื่องมือ → โหลดโปรเจกต์ → เปิดดู → รวมไฟล์/ทดสอบ**
ต่างกันแค่คำสั่ง

### Windows

เปิด **PowerShell** แล้วพิมพ์ทีละบรรทัด

**1) ติดตั้ง Git กับ Python** (ข้ามได้ถ้ามีแล้ว — เช็คด้วย `git --version` และ `python --version`)

```powershell
winget install --id Git.Git -e
winget install --id Python.Python.3.12 -e
```

ติดตั้งเสร็จแล้ว **ปิด PowerShell แล้วเปิดใหม่** ให้เครื่องรู้จักคำสั่งใหม่

**2) โหลดโปรเจกต์**

```powershell
git clone https://github.com/boss2912/bouquet-heart.git
cd bouquet-heart
```

**3) เปิดดู**

```powershell
start index.html
```

**4) รวมเป็นไฟล์เดียว และทดสอบ**

```powershell
python scripts\build.py
python -m pip install playwright
python -m playwright install chromium
python tests\smoke_test.py
python tests\smoke_test.py --mobile
```

ทดสอบผ่านจะขึ้น `ผ่าน (desktop)` / `ผ่าน (mobile)` ภาพทุกช่วงอยู่ที่ `tests\output\`

### macOS

เปิด **Terminal** แล้วพิมพ์ทีละบรรทัด (macOS ใช้คำสั่ง `python3` ไม่ใช่ `python`)

**1) ติดตั้ง Git กับ Python** (ข้ามได้ถ้ามีแล้ว — เช็คด้วย `git --version` และ `python3 --version`)

```bash
xcode-select --install          # ได้ git มาด้วย
brew install python             # ถ้ามี Homebrew  (ไม่มี: โหลดจาก https://www.python.org/downloads/)
```

**2) โหลดโปรเจกต์**

```bash
git clone https://github.com/boss2912/bouquet-heart.git
cd bouquet-heart
```

**3) เปิดดู**

```bash
open index.html
```

**4) รวมเป็นไฟล์เดียว และทดสอบ** — แนะนำให้สร้าง virtual environment ก่อน
(Python ของ Homebrew ไม่ยอมให้ `pip install` ลงเครื่องตรงๆ จะขึ้น `externally-managed-environment`)

```bash
python3 scripts/build.py
python3 -m venv .venv
source .venv/bin/activate
pip install playwright
python -m playwright install chromium
python tests/smoke_test.py
python tests/smoke_test.py --mobile
```

ครั้งต่อไปที่เปิด Terminal ใหม่ ให้รัน `source .venv/bin/activate` ก่อนทุกครั้ง

### Conda (ทุกระบบ)

ถ้าใช้ Anaconda / Miniconda อยู่แล้ว ใช้วิธีนี้ได้ทั้ง Windows และ macOS
(Windows ให้เปิด **Anaconda Prompt** หรือ PowerShell ที่ตั้งค่า conda แล้ว)

```bash
conda create -n bouquet-heart python=3.12 -y
conda activate bouquet-heart
git clone https://github.com/boss2912/bouquet-heart.git
cd bouquet-heart
python scripts/build.py
pip install playwright
python -m playwright install chromium
python tests/smoke_test.py
```

ไม่มี git ใน conda: `conda install git -y`
ครั้งต่อไปให้รัน `conda activate bouquet-heart` ก่อนทุกครั้ง · ลบทิ้งได้ด้วย `conda env remove -n bouquet-heart`

---

## ปัญหาที่เจอบ่อย

| อาการ | สาเหตุ | แก้ |
|---|---|---|
| Windows พิมพ์ `python` แล้วเด้งไป Microsoft Store | Windows มีทางลัดปลอมชื่อ python | ใช้ `py` แทน `python` หรือปิดที่ Settings → Apps → Advanced app settings → App execution aliases |
| `git` / `python` not recognized หลังติดตั้ง | หน้าต่างเดิมยังไม่รู้จักโปรแกรมใหม่ | ปิดแล้วเปิด PowerShell / Terminal ใหม่ |
| macOS: `error: externally-managed-environment` | Python ของระบบห้าม pip ติดตั้งตรงๆ | ใช้ `.venv` ตามขั้นตอนข้างบน หรือใช้ Conda |
| เทสขึ้น `Executable doesn't exist` | ยังไม่ได้โหลดเบราว์เซอร์ของ Playwright | `python -m playwright install chromium` |
| เปิด `index.html` แล้วจอดำ | เบราว์เซอร์เก่ามาก หรือปิด JavaScript | อัปเดตเบราว์เซอร์ / เปิด JavaScript |

**ไม่ต้องใช้:** Node.js, npm, เซิร์ฟเวอร์ หรือการ build ก่อนเปิดดู — `index.html` เปิดได้ทันที
Python ใช้แค่ตอนรวมไฟล์ (`scripts/build.py`) และตอนทดสอบ (`tests/smoke_test.py`)
