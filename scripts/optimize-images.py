from PIL import Image, ImageFilter
from pathlib import Path
import numpy as np

SRC = Path('assets-source')
OUT = Path('public/images')
OUT.mkdir(parents=True, exist_ok=True)

for f in sorted(SRC.glob('*.jpg')):
    if f.name == 'contact-sheet.jpg':
        continue
    im = Image.open(f).convert('RGB')
    # Keep a generous master width, then export responsive variants.
    for width, quality in ((1600, 82), (900, 78), (480, 74)):
        if im.width > width:
            h = round(im.height * width / im.width)
            variant = im.resize((width, h), Image.Resampling.LANCZOS)
        else:
            variant = im.copy()
        target = OUT / f'{f.stem}-{width}.webp'
        variant.save(target, 'WEBP', quality=quality, method=6)
    print(f'{f.stem}: {im.width}x{im.height}')

# Subtle, seamless-ish concrete microtexture for section overlays.
rng = np.random.default_rng(7)
size = 1100
base = rng.normal(0.54, 0.05, (size, size))
# Multi-scale clouding built from scaled noise.
from PIL import Image as PImage
def smooth_noise(scale):
    small = rng.normal(0, 1, (max(2, size // scale), max(2, size // scale)))
    img = PImage.fromarray(((small - small.min()) / (np.ptp(small) + 1e-9) * 255).astype('uint8'))
    return np.asarray(img.resize((size, size), PImage.Resampling.BICUBIC), dtype=float) / 255.0

cloud = base * 0.55 + smooth_noise(220) * 0.16 + smooth_noise(90) * 0.10 + smooth_noise(28) * 0.06
# Fine aggregate speckle.
speck = rng.random((size, size))
cloud += (speck > 0.992) * 0.10
cloud -= (speck < 0.012) * 0.08
cloud = np.clip((cloud - cloud.min()) / (cloud.max() - cloud.min()), 0, 1)
rgb = np.stack([cloud * 238 + 10, cloud * 236 + 10, cloud * 229 + 10], axis=-1)
texture = PImage.fromarray(rgb.astype('uint8')).filter(ImageFilter.GaussianBlur(0.35))
texture.save(OUT / 'concrete-texture.webp', 'WEBP', quality=88, method=6)
print('texture generated')
