#!/usr/bin/env python3
"""
Builds the contact-section location maps as themed SVGs from OpenStreetMap
data (roads, river, village names around the site).

Why not Google's embedded map: its iframe lays out differently per browser
and device (on some phones it rendered as a small tile in the card's corner,
away from the pin). A static SVG fills the card identically everywhere, keeps
the location exactly at the centre under the gold pin, and loads faster.

Output (centred on the site):
  public/images/contact-map-wide.svg    desktop / tablet card (wider area)
  public/images/contact-map-square.svg  phone card (closer, larger labels)

Data (c) OpenStreetMap contributors, ODbL - the card shows this credit.

Usage:
  python3 scripts/build-contact-map.py                 # fetch from Overpass
  python3 scripts/build-contact-map.py path/to/data.json
"""
import json
import math
import sys
import urllib.parse
import urllib.request
from pathlib import Path

LAT, LON = 12.5714499, 77.4274272  # site (same as rdContact.mapUrl)
OUT = Path(__file__).resolve().parent.parent / 'public' / 'images'

QUERY = """[out:json][timeout:60];(
way["highway"](12.5574,77.4064,12.5854,77.4484);
way["waterway"](12.5574,77.4064,12.5854,77.4484);
way["natural"="water"](12.5574,77.4064,12.5854,77.4484);
node["place"](12.5474,77.3964,12.5954,77.4584););out geom;"""

# Palette (matches the site's dark green / bronze theme).
BG = '#14221c'
ROAD_STYLE = {
    # highway: (colour, width, order)
    'trunk': ('#9a8357', 11, 5),
    'primary': ('#9a8357', 10, 5),
    'secondary': ('#6c6046', 8, 4),
    'tertiary': ('#3f5248', 6.5, 3),
    'unclassified': ('#30443a', 4.2, 2),
    'residential': ('#2d4037', 3.6, 2),
    'service': ('#2a3c33', 2.6, 1),
    'track': ('#2a3c33', 2.4, 1),
    'footway': ('#2a3c33', 1.6, 0),
    'path': ('#2a3c33', 1.6, 0),
}
MAIN_ROAD = 'Kanakapura Road'


def mercator(lat, lon):
    x = math.radians(lon)
    y = math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))
    return x, y


def load(argv):
    if len(argv) > 1:
        return json.loads(Path(argv[1]).read_text())
    body = urllib.parse.urlencode({'data': QUERY}).encode()
    req = urllib.request.Request(
        'https://overpass-api.de/api/interpreter',
        data=body,
        headers={'User-Agent': 'static-map-builder/1.0'},
    )
    with urllib.request.urlopen(req, timeout=90) as res:
        return json.loads(res.read())


def build(data, width, height, span_lon, font, stroke_scale, name):
    cx, cy = mercator(LAT, LON)
    scale = width / math.radians(span_lon)  # svg units per mercator unit

    def project(lat, lon):
        x, y = mercator(lat, lon)
        return (width / 2 + (x - cx) * scale, height / 2 - (y - cy) * scale)

    def path_d(geom):
        pts = [project(p['lat'], p['lon']) for p in geom]
        return 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in pts), pts

    def visible(pts, pad=200):
        return any(-pad <= x <= width + pad and -pad <= y <= height + pad for x, y in pts)

    water, rivers, roads, labels = [], [], [], []
    main_candidates = []
    for el in data['elements']:
        tags = el.get('tags', {})
        if el['type'] == 'way' and 'geometry' in el:
            d, pts = path_d(el['geometry'])
            if not visible(pts):
                continue
            if tags.get('natural') == 'water':
                water.append(f'<path d="{d}Z" fill="#1b3433"/>')
            elif tags.get('waterway'):
                w = 7 if tags['waterway'] == 'river' else 3
                rivers.append(f'<path d="{d}" stroke="#24453f" stroke-width="{w * stroke_scale:.1f}"/>')
            elif tags.get('highway') in ROAD_STYLE:
                colour, w, order = ROAD_STYLE[tags['highway']]
                dash = ' stroke-dasharray="6 6"' if tags['highway'] == 'track' else ''
                roads.append((order, f'<path d="{d}" stroke="{colour}" stroke-width="{w * stroke_scale:.1f}"{dash}/>'))
                if tags.get('name') == MAIN_ROAD:
                    length = sum(math.dist(a, b) for a, b in zip(pts, pts[1:]))
                    main_candidates.append((length, pts))
        elif el['type'] == 'node' and tags.get('place') and tags.get('name'):
            x, y = project(el['lat'], el['lon'])
            # keep labels inside the frame and clear of the pin at the centre
            if 40 < x < width - 40 and 30 < y < height - 30 and math.dist((x, y), (width / 2, height / 2)) > font * 4:
                labels.append(
                    f'<text x="{x:.0f}" y="{y:.0f}" class="place">{tags["name"].upper()}</text>'
                )

    roads.sort(key=lambda r: r[0])

    # Main road label: along the stretch of the main road just south of the
    # site (straight there), reading top-to-bottom, clear of the pin.
    road_label = ''
    stretch = []
    for _, pts in main_candidates:
        stretch += [pt for pt in pts if height * 0.56 < pt[1] < height * 0.96 and 0 < pt[0] < width]
    if len(stretch) >= 2:
        # A straight label along the stretch's overall direction (following
        # the jagged line letter by letter splits the letters apart).
        (x0, y0), (x1, y1) = min(stretch, key=lambda p: p[1]), max(stretch, key=lambda p: p[1])
        angle = math.degrees(math.atan2(y1 - y0, x1 - x0))
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        nx, ny = -(y1 - y0), (x1 - x0)  # normal, pointing to the road's right
        n = math.hypot(nx, ny) or 1
        off = font * 1.1
        mx, my = mx + nx / n * off, my + ny / n * off
        road_label = (
            f'<text class="road" transform="translate({mx:.0f} {my:.0f}) rotate({angle:.1f})">'
            f'{MAIN_ROAD.upper()}</text>'
        )

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" preserveAspectRatio="xMidYMid slice">
<!-- Map data (c) OpenStreetMap contributors (ODbL). Generated by scripts/build-contact-map.py -->
<style>
.place{{font:600 {font}px "Inter","Helvetica Neue",Arial,sans-serif;fill:#8f9c94;letter-spacing:.14em;text-anchor:middle}}
.road{{font:600 {font * 0.92:.1f}px "Inter","Helvetica Neue",Arial,sans-serif;fill:#c1a16a;letter-spacing:.16em;text-anchor:middle;dominant-baseline:central}}
</style>
<rect width="{width}" height="{height}" fill="{BG}"/>
<g fill="none">{''.join(water)}</g>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">{''.join(rivers)}</g>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">{''.join(r for _, r in roads)}</g>
{road_label}
<g>{''.join(labels)}</g>
<circle cx="{width / 2}" cy="{height / 2}" r="{font * 3.2:.0f}" fill="#c1a16a" opacity=".08"/>
<circle cx="{width / 2}" cy="{height / 2}" r="{font * 1.4:.0f}" fill="#c1a16a" opacity=".12"/>
</svg>
'''
    out = OUT / name
    out.write_text(svg)
    print(f'{name}: {len(svg) // 1024} KB, {len(roads)} roads, {len(labels)} labels')


def main():
    data = load(sys.argv)
    # Wide: desktop/tablet card (~1.4:1). Square: phone card.
    build(data, 1600, 1100, span_lon=0.034, font=22, stroke_scale=1.0, name='contact-map-wide.svg')
    build(data, 900, 900, span_lon=0.016, font=25, stroke_scale=1.15, name='contact-map-square.svg')


if __name__ == '__main__':
    main()
