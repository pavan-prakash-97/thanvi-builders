from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

SRC = Path('assets-source/logo')
OUT = Path('public/logo')
OUT.mkdir(parents=True, exist_ok=True)
MAGENTA = (255, 0, 255)
TEXT_START = 680


def transparent(source: Path):
    im = Image.open(source).convert('RGB')
    width, height = im.size
    probe = im.copy()
    for seed in ((0, 0), (width - 1, 0), (0, height - 1), (width - 1, height - 1)):
        ImageDraw.floodfill(probe, seed, MAGENTA, thresh=18)

    arr = np.asarray(probe)
    background = np.all(arr == np.array(MAGENTA), axis=-1)
    alpha = np.where(background, 0, 255).astype(np.uint8)

    # In the wordmark area, clear enclosed letter counters as well as the outer background.
    source_arr = np.asarray(im)
    luma = (
        source_arr[..., 0] * 0.2126
        + source_arr[..., 1] * 0.7152
        + source_arr[..., 2] * 0.0722
    )
    text_region = np.arange(width)[None, :] >= TEXT_START
    alpha[text_region & (luma < 80)] = 0

    rgba = np.dstack([source_arr, alpha])
    image = Image.fromarray(rgba, 'RGBA')
    alpha_image = image.getchannel('A').filter(ImageFilter.GaussianBlur(0.55))
    image.putalpha(alpha_image)
    return image


def dark_variant(source: Image.Image):
    arr = np.asarray(source).copy()
    height, width = arr.shape[:2]
    ys, xs = np.mgrid[0:height, 0:width]
    text_region = xs >= TEXT_START
    alpha = arr[..., 3].astype(np.float32)
    luma = arr[..., 0] * 0.2126 + arr[..., 1] * 0.7152 + arr[..., 2] * 0.0722
    warm = (arr[..., 0].astype(np.int16) - arr[..., 2].astype(np.int16)) > 16

    # Preserve anti-aliased edges while remapping the light lettering to dark ink.
    new_alpha = alpha * np.clip((luma - 130) / 80, 0, 1)
    neutral_ink = np.array([41, 43, 42], dtype=np.uint8)
    bronze_ink = np.array([126, 103, 72], dtype=np.uint8)
    target = np.where(warm[..., None], bronze_ink, neutral_ink)
    arr[text_region, :3] = target[text_region]
    arr[text_region, 3] = new_alpha[text_region].astype(np.uint8)
    return Image.fromarray(arr, 'RGBA')


light = transparent(SRC / 'thanvi-logo-primary.png')
dark = dark_variant(light)

# One shared crop rectangle so both colour variants align perfectly in the UI.
boxes = [im.getchannel('A').getbbox() for im in (light, dark)]
pad = 18
union = (
    max(0, min(box[0] for box in boxes) - pad),
    max(0, min(box[1] for box in boxes) - pad),
    min(light.width, max(box[2] for box in boxes) + pad),
    min(light.height, max(box[3] for box in boxes) + pad),
)


def export(image, name):
    cropped = image.crop(union)
    scale = 1200 / cropped.width
    cropped = cropped.resize((1200, round(cropped.height * scale)), Image.Resampling.LANCZOS)
    cropped.save(OUT / f'{name}.webp', 'WEBP', quality=92, method=6)
    cropped.save(OUT / f'{name}.png', 'PNG', optimize=True)
    print(name, cropped.size)
    return cropped


light = export(light, 'thanvi-logo-light')
dark = export(dark, 'thanvi-logo-dark')

# Square favicon from the architectural mark on the dark brand background.
mark = light.crop((0, 0, int(light.width * 0.34), light.height))
canvas = Image.new('RGBA', (1024, 1024), (28, 29, 28, 255))
target_h = 860
mark_scale = target_h / mark.height
mark = mark.resize((round(mark.width * mark_scale), target_h), Image.Resampling.LANCZOS)
x = (canvas.width - mark.width) // 2
y = (canvas.height - mark.height) // 2
canvas.alpha_composite(mark, (x, y))
canvas.resize((512, 512), Image.Resampling.LANCZOS).save(OUT / 'favicon.png', 'PNG', optimize=True)
print('favicon', (512, 512))

# Review sheet showing both variants on their intended backgrounds.
sheet = Image.new('RGB', (1600, 900), (243, 242, 237))
for logo, box, bg in (
    (dark, (60, 60, 1540, 330), (243, 242, 237)),
    (light, (60, 480, 1540, 750), (28, 29, 28)),
):
    panel = Image.new('RGB', (box[2] - box[0], box[3] - box[1]), bg)
    preview = logo.copy()
    preview.thumbnail((1280, 240), Image.Resampling.LANCZOS)
    panel.paste(preview, ((panel.width - preview.width) // 2, (panel.height - preview.height) // 2), preview)
    sheet.paste(panel, (box[0], box[1]))
sheet.save('qa/logo-review.jpg', quality=90)
