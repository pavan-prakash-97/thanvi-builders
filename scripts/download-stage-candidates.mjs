import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const candidates = {
  'consult-meeting-a': 'photo-1556761175-b413da4baf72',
  'consult-meeting-b': 'photo-1556761175-5973dc0f32e7',
  'consult-meeting-c': 'photo-1522071820081-009f0129c71c',
  'planning-drawing': 'photo-1503387762-592deb58ef4e',
  'planning-overhead': 'photo-1503387762-592deb58ef4e',
  'estimate-calculator-a': 'photo-1554224155-6726b3ff858f',
  'estimate-calculator-b': 'photo-1554224154-26032ffc0d07',
  'estimate-planning': 'photo-1454165804606-c3d57bc86b40',
  'inspection-engineer-a': 'photo-1581094794329-c8112a89af12',
  'inspection-engineer-b': 'photo-1581092160562-40aa08e78837',
  'inspection-blueprint': 'photo-1531834685032-c34bf0d84c77',
  'handover-keys': 'photo-1560518883-ce09059eeffa',
  'handover-interior': 'photo-1560185007-cde436f6a4d0',
};

const outDir = path.resolve('assets-source/stage-candidates');
await mkdir(outDir, { recursive: true });

for (const [name, id] of Object.entries(candidates)) {
  const url = `https://images.unsplash.com/${id}?fm=jpg&fit=max&w=1600&q=84`;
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
