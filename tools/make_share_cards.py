"""Draws the LinkedIn share cards for every certificate (1200 x 627 PNG, LinkedIn's link-preview size)
and writes og/certs/certs.json, which share.php reads.

Run it again whenever a certificate is added or renamed:
    python tools/make_share_cards.py

It reads the certificate lists from js/certs.js (Cloud Island), courses/agentic-ai/js/data.js and
courses/ai-engineer/js/certs.js,
and needs Pillow (pip install pillow). The fonts are Windows' Segoe UI family; on another system,
point FONT_DIR at a folder with similar fonts.
"""
import json
import pathlib
import re

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "og" / "certs"
FONT_DIR = pathlib.Path("C:/Windows/Fonts")
W, H = 1200, 627

GREEN, GREEN_DARK, GOLD, CREAM, INK = "#1fa45c", "#0f5f33", "#f5b301", "#fffdf3", "#12301d"


def font(name, size):
    return ImageFont.truetype(str(FONT_DIR / name), size)


BOLD, SEMI, REG, EMOJI = "segoeuib.ttf", "seguisb.ttf", "segoeui.ttf", "seguiemj.ttf"


def js_list(text):
    """['a', 'b'] (JS) -> ['a', 'b']"""
    return [s.replace("\\'", "'") for s in re.findall(r"'((?:[^'\\]|\\.)*)'", text)]


def cloud_island():
    src = (ROOT / "js" / "certs.js").read_text(encoding="utf-8")
    certs = {}
    for m in re.finditer(r"\{ id: '([\w-]+)', icon: '([^']+)', title: '([^']+)', skill: '((?:[^'\\]|\\.)*)'", src):
        certs[m[1]] = {"icon": m[2], "title": m[3], "skill": m[4]}
    for m in re.finditer(r"^\s+([\w-]+): \[\[(.*?)\], \[", src, re.M):
        if m[1] in certs:
            certs[m[1]]["skills"] = js_list(m[2])
    g = re.search(r"GRAND = \{\s*id: 'grand', icon: '([^']+)', title: '([^']+)',\s*skill: '([^']+)',\s*skills: \[(.*?)\]", src, re.S)
    certs["grand"] = {"icon": g[1], "title": g[2], "skill": g[3], "skills": js_list(g[4])}
    for c in certs.values():
        c.update(course="Cloud Island", verify="verify.html", play="")
    return certs


def saga_certs(file, prefix, course, folder):
    """A saga's certificates: entries written as id: '<prefix>-…', icon, title, skill, skills."""
    src = (ROOT / "courses" / folder / "js" / file).read_text(encoding="utf-8")
    certs = {}
    pattern = r"id: '(" + prefix + r"-[\w-]+)', icon: '([^']+)', title: '([^']+)',\s*skill: '((?:[^'\\]|\\.)*)',\s*skills: \[(.*?)\]"
    for m in re.finditer(pattern, src, re.S):
        certs[m[1]] = {"icon": m[2], "title": m[3], "skill": m[4].replace("\\'", "'"), "skills": js_list(m[5]),
                       "course": course, "verify": f"courses/{folder}/verify.html", "play": f"courses/{folder}/"}
    return certs


def agentic():
    return saga_certs("data.js", "aai", "Agentic AI Saga", "agentic-ai")


def ai_engineer():
    return saga_certs("certs.js", "aie", "AI Engineer Saga", "ai-engineer")


def wrap(draw, text, fnt, max_w):
    lines, line = [], ""
    for word in text.split():
        test = f"{line} {word}".strip()
        if draw.textlength(test, font=fnt) > max_w and line:
            lines.append(line)
            line = word
        else:
            line = test
    lines.append(line)
    return lines


def card(cert_id, c):
    img = Image.new("RGB", (W, H), GREEN_DARK)
    px = img.load()
    top, bottom = (31, 164, 92), (15, 95, 51)
    for y in range(H):
        t = y / H
        col = tuple(round(a + (b - a) * t) for a, b in zip(top, bottom))
        for x in range(W):
            px[x, y] = col
    d = ImageDraw.Draw(img)

    # gold frame
    d.rounded_rectangle((24, 24, W - 24, H - 24), radius=28, outline=GOLD, width=6)

    # medal with the certificate's icon
    cx, cy, r = 250, 290, 150
    d.ellipse((cx - r - 14, cy - r - 14, cx + r + 14, cy + r + 14), fill="#c98a00")
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=GOLD)
    d.ellipse((cx - r + 22, cy - r + 22, cx + r - 22, cy + r - 22), fill=CREAM)
    try:
        d.text((cx, cy + 6), c["icon"], font=font(EMOJI, 130), anchor="mm", embedded_color=True)
    except Exception:
        d.text((cx, cy), "★", font=font(BOLD, 140), anchor="mm", fill=GOLD)
    # ribbon under the medal
    d.polygon([(cx - 70, cy + r - 10), (cx - 110, cy + r + 120), (cx - 60, cy + r + 95), (cx - 30, cy + r + 135), (cx, cy + r)], fill="#c98a00")
    d.polygon([(cx + 70, cy + r - 10), (cx + 110, cy + r + 120), (cx + 60, cy + r + 95), (cx + 30, cy + r + 135), (cx, cy + r)], fill="#c98a00")

    # text block. og/card.php writes "<name> earned" over the label line (x 464-1140, y 50-145,
    # clearing it with the colour at x 1150), so move it there too if this layout changes.
    x0, max_w = 470, W - 470 - 70
    y = 92
    d.text((x0, y), "CERTIFICATE EARNED", font=font(BOLD, 30), fill=GOLD)
    y += 56
    title_font = font(BOLD, 64)
    lines = wrap(d, c["title"], title_font, max_w)
    if len(lines) > 2:
        title_font = font(BOLD, 52)
        lines = wrap(d, c["title"], title_font, max_w)
    for line in lines[:3]:
        d.text((x0, y), line, font=title_font, fill=CREAM)
        y += title_font.size + 10
    y += 8
    d.text((x0, y), c["course"], font=font(SEMI, 34), fill="#ffe08a")
    y += 58
    skills = " · ".join(c.get("skills", [])) or c["skill"]
    for line in wrap(d, skills, font(REG, 28), max_w)[:3]:
        d.text((x0, y), line, font=font(REG, 28), fill="#dff3e4")
        y += 38

    # call to action along the bottom
    d.rounded_rectangle((x0, H - 128, W - 70, H - 64), radius=32, fill=GOLD)
    d.text(((x0 + W - 70) // 2, H - 96), "Try for yours: play the free 3D course", font=font(BOLD, 30), fill=INK, anchor="mm")
    d.text((cx, 78), "CLOUD ISLAND ACADEMY", font=font(BOLD, 24), fill="#dff3e4", anchor="mm")

    OUT.mkdir(parents=True, exist_ok=True)
    img.save(OUT / f"{cert_id}.png", optimize=True)


def main():
    certs = {**cloud_island(), **agentic(), **ai_engineer()}
    for cert_id, c in certs.items():
        card(cert_id, c)
    manifest = {k: {key: c[key] for key in ("icon", "title", "skill", "course", "verify", "play")} for k, c in certs.items()}
    (OUT / "certs.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(certs)} cards written to {OUT}")


if __name__ == "__main__":
    main()
