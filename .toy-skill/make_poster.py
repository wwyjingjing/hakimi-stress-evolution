# -*- coding: utf-8 -*-
from PIL import Image, ImageDraw, ImageFont
import os

W, H = 1200, 900
img = Image.new('RGB', (W, H))
px = img.load()
# 暖橙渐变
for y in range(H):
    t = y / H
    r = int(245 - 18 * t); g = int(166 - 45 * t); b = int(35 - 3 * t)
    for x in range(0, W, 2):
        px[x, y] = (r, g, b)
d = ImageDraw.Draw(img, 'RGBA')
# 蜜珠点缀
for (hx, hy) in [(150, 700), (1050, 660), (980, 820), (180, 760), (60, 620), (1120, 780)]:
    d.ellipse([hx - 22, hy - 22, hx + 22, hy + 22], fill=(250, 190, 40, 255), outline=(120, 80, 10, 255), width=4)
# 猫头（应激瞳孔放大 + 哈气嘴 + 飞机耳）
cx, cy, cr = 360, 470, 185
d.ellipse([cx - cr, cy - cr, cx + cr, cy + cr], fill=(255, 184, 77, 255), outline=(120, 70, 10, 255), width=8)
# 飞机耳（三角）
d.polygon([(cx - 175, cy - 120), (cx - 240, cy - 230), (cx - 60, cy - 175)], fill=(255, 184, 77, 255), outline=(120, 70, 10, 255), width=8)
d.polygon([(cx + 175, cy - 120), (cx + 240, cy - 230), (cx + 60, cy - 175)], fill=(255, 184, 77, 255), outline=(120, 70, 10, 255), width=8)
# 眼睛（瞳孔放大应激态）
for s in (-1, 1):
    ex, ey = cx + s * 70, cy - 20
    d.ellipse([ex - 42, ey - 42, ex + 42, ey + 42], fill=(255, 255, 255, 255), outline=(60, 30, 5, 255), width=5)
    d.ellipse([ex - 14, ey - 14, ex + 14, ey + 14], fill=(20, 15, 10, 255))
# 鼻子 + 哈气嘴
d.ellipse([cx - 16, cy + 48, cx + 16, cy + 80], fill=(120, 70, 30, 255))
d.arc([cx - 70, cy + 40, cx + 70, cy + 130], 20, 160, fill=(120, 70, 30, 255), width=10)
# 胡须
for i, yy in enumerate([20, 45, 70], start=-1):
    d.line([(cx + 165, cy + yy), (cx + 320, cy + yy - 15 + i * 8)], fill=(120, 70, 30, 255), width=6)
    d.line([(cx - 165, cy + yy), (cx - 320, cy + yy - 15 + i * 8)], fill=(120, 70, 30, 255), width=6)
# 小敌人（红/蓝圆）散布右侧
for (exx, eyy, col) in [(900, 520, (200, 80, 60)), (1020, 430, (140, 180, 210)), (820, 660, (200, 80, 60)), (950, 700, (140, 180, 210))]:
    d.ellipse([exx - 34, eyy - 34, exx + 34, eyy + 34], fill=col, outline=(40, 25, 10, 255), width=5)
# 应激条（底部）
d.rounded_rectangle([260, 800, 940, 856], radius=28, fill=(40, 25, 10, 255))
d.rounded_rectangle([276, 816, 660, 840], radius=12, fill=(255, 80, 60, 255))
# 文本
def font(sz, bold=True):
    p = r"C:\Windows\Fonts\msyhbd.ttc" if bold and os.path.exists(r"C:\Windows\Fonts\msyhbd.ttc") else r"C:\Windows\Fonts\msyh.ttc"
    return ImageFont.truetype(p, sz)
d.text((600, 60), "哈基米：万物皆可应激", font=font(88), fill=(60, 30, 5, 255), anchor="mm")
d.text((600, 190), "HACHIMI STRESS ROGUELITE  TEST v0.2", font=font(40, False), fill=(60, 30, 5, 255), anchor="mm")
d.text((760, 870), "应激模式：数值 ×1.3 · 承伤 +30% · 万物皆可应激", font=font(34, False), fill=(60, 30, 5, 255), anchor="mm")
d.rounded_rectangle([40, 40, 330, 108], radius=20, fill=(200, 60, 40, 235))
d.text((185, 74), "应激模式", font=font(44), fill=(255, 255, 255, 255), anchor="mm")
d.rounded_rectangle([W - 340, 40, W - 40, 100], radius=18, fill=(60, 30, 5, 200))
d.text((W - 190, 70), "LINK-ONLY 测试版", font=font(30, False), fill=(255, 255, 255, 255), anchor="mm")
img.save(r"G:\大肥鱼\哈基米-生存进化\poster.png")
print("poster saved", img.size)
