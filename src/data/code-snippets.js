/* ข้อความโค้ด Python ที่พิมพ์โชว์ในแผงโค้ด (เป็นแค่การแสดงผล ไม่ได้รันจริง) */
'use strict';

const BOUQUET_SRC = `import numpy as np
from math import sin, cos, pi

W, H = 120, 72
RAMP = " .:-=+*#%@"
ROSE  = (220, 30, 50)
CREAM = (235, 228, 215)
LEAF  = (40, 130, 70)
PALETTE = ["red", "pink", "deep", "blush", "cream", "peach",
           "lilac", "coral", "yellow"]

def rotate_y(p, theta):
    x, y, z = p
    return (x * cos(theta) + z * sin(theta), y,
            -x * sin(theta) + z * cos(theta))

def dome(n, radius=1.0):
    # fibonacci points on a spherical cap
    golden = pi * (3 - 5 ** 0.5)
    for i in range(n):
        z = 1 - (i / (n - 1)) * 0.82
        r = (1 - z * z) ** 0.5
        yield (cos(golden * i) * r, sin(golden * i) * r * 0.9, z)

def draw_rose(buf, cx, cy, r, color, depth, bloom):
    # bud first, then three rings of petals unfurl: inner -> middle -> outer
    for n, dist, start, end in [(7, 0.52, 0.45, 1.0), (5, 0.32, 0.2, 0.8), (4, 0.15, 0.0, 0.55)]:
        k = ease_out((bloom - start) / (end - start))
        for j in range(n):
            a = j * 2 * pi / n
            petal(buf, cx + cos(a) * r * dist * k, cy + sin(a) * r * dist * k, r * 0.4 * k)
    bud(buf, cx, cy, r * 0.2, spiral_turns=2)

def to_ascii(buf):
    out = []
    for row in buf:
        line = ""
        for (r, g, b, a) in row:
            lum = (0.3 * r + 0.59 * g + 0.11 * b) / 255
            line += RAMP[int(lum * (len(RAMP) - 1))] if a else " "
        out.append(line)
    return out

GROUPS = ["red", "pink", "cream", "peach", "lilac"]   # one color group every 2 s

def bouquet(t):
    buf = np.zeros((H, W, 4))
    theta = 0.3 * sin(t * 0.35) * max(0, 1 - t / 17)
    grow_cut_stems(buf, n=11, length=smooth(1.0, 2.6, t))   # stems come first
    for i, p in enumerate(dome(25)):
        g = group_of(i)
        t0 = 2.0 + g * 2.0 + jitter(i)          # same group rises together
        if t < t0:
            continue
        rise = ease_out((t - t0) / 2.6)
        bloom = smooth(t0 + 0.5, t0 + 3.5, t)   # every rose has its own pace
        x, y, z = rotate_y(p, theta)
        grow_stem(buf, NECK, (x, y), smooth(t0 - 1, t0 + 0.4, t))
        draw_rose(buf, x, y + (1 - rise) * 0.55, 0.3 * rise,
                  color_of(GROUPS[g]), 0.55 + 0.45 * z, bloom)
    sprinkle_babys_breath(buf, n=90)
    if t > WRAP_START:                                     # all roses open -> wrap them
        wrap_paper(buf, side="back", rise=smooth(WRAP_START, WRAP_START + 3, t))
        wrap_paper(buf, side="front", swing_in=smooth(WRAP_START + 1, WRAP_START + 4, t))
    tie_ribbon(buf)
    hang_tag(buf, text="i love you", swing=sin(t * 1.1) * 0.05)
    drop_petals(buf, n=10)
    return to_ascii(buf)

FPS = 30
for frame in range(int(21.5 * FPS)):
    render(bouquet(frame / FPS))

hold(seconds=3)
dissolve(bouquet(21.5), seconds=3.5)
`;


const HEART_SRC = `# ---------------- heart.py ----------------
from math import atan2, exp
from random import shuffle

LOVE = ["I love you", "Je t'aime", "Te amo", "Ti amo",
        "Ich liebe dich", "Eu te amo", "Seni seviyorum",
        "愛してる", "사랑해", "我爱你", "ฉันรักเธอ", "Kocham cię",
        "Anh yêu em", "Aku cinta kamu", "Jag älskar dig"]

def inside(x, y):
    # (x^2 + y^2 - 1)^3 - x^2 * y^3 <= 0
    return (x * x + y * y - 1) ** 3 - x * x * y ** 3 <= 0

def layout(size, font):
    words, y = [], 1.2
    while y > -1:
        x = -1.14
        while x < 1.14:
            word = LOVE[len(words) % len(LOVE)]
            w = font.width(word) / size
            if inside(x, y) and inside(x + w, y):
                words.append((word, x, y))
                x += w + 0.04
            else:
                x += 0.02
        y -= font.height / size
    return words

def reveal(words):
    edge = [w for w in words if near_edge(w)]
    edge.sort(key=lambda w: atan2(w[1], w[2] - 0.25))
    rest = [w for w in words if w not in edge]
    shuffle(rest)
    for word in edge + rest:
        glitch_in(word, color="#ff2a3c", ms=280)

def ripple(word, t):
    # a drop falls in the middle every 3.2 s, the wave travels outward slowly
    d = distance(word, center)
    wave = sum(exp(-((d - age * SPEED) / WIDTH) ** 2) * exp(-age / 2.6)
               for age in drops(t, every=3.2))
    return push_out(word, wave), glow(word, wave)

words = layout(size=600, font=bold(12))
reveal(words)
while True:
    draw(words, effect=ripple, t=now())
`;
