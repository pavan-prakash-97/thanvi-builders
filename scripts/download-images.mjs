import { mkdir, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';

const images = {
  'hero-facade': 'photo-1511818966892-d7d671e672a2',
  'about-construction': 'photo-1541888946425-d81bb19240f5',
  'project-residence': 'photo-1600585154340-be6161a56a0c',
  'project-commercial': 'photo-1486406146926-c627a92ad1ab',
  'project-villa': 'photo-1613490493576-7fde63acd811',
  'project-apartment': 'photo-1545324418-cc1a3fa10c00',
  'project-infrastructure': 'photo-1477959858617-67f85cf4f1df',
  'service-interior': 'photo-1600210492486-724fe5c67fb0',
  'service-planning': 'photo-1503387762-592deb58ef4e',
  'service-construction': 'photo-1504307651254-35680f356dfd',
  'detail-concrete': 'photo-1518005020951-eccb494ad742',
  'project-penthouse': 'photo-1600607687939-ce8a6c25118c',
  'project-estate': 'photo-1600566753190-17f0baa2a6c3',
  'interior-luxury': 'photo-1600607687920-4e2a09cf159d',
  'commercial-office': 'photo-1497366754035-f200968a6e72',
  'architecture-white': 'photo-1487958449943-2429e8be8625',
  'project-villa-2': 'photo-1600596542815-ffad4c1539a9',
  'project-workplace': 'photo-1497366811353-6870744d04b2',
};

const outDir = path.resolve('assets-source');
await mkdir(outDir, { recursive: true });

for (const [name, id] of Object.entries(images)) {
  const url = `https://images.unsplash.com/${id}?fm=jpg&fit=max&w=2400&q=88`;
  const target = path.join(outDir, `${name}.jpg`);
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        Accept: 'image/jpeg,image/*',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(90000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 20000) throw new Error(`too small (${buf.length})`);
    await writeFile(target, buf);
    console.log(`ok ${name} ${Math.round(buf.length / 1024)} KB`);
  } catch (error) {
    console.log(`FAIL ${name}: ${error.message}`);
  }
}
