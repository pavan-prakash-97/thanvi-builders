// India photography for the site, mostly South India.
//
// Every photo is free under the Unsplash License (no Unsplash+ items), and
// each page's license and location were checked before it was picked. One is a
// 3D visualisation rather than a photograph; it is marked.
//
// Run: node scripts/download-india-images.mjs
// Then convert to responsive WebP the same way as the other images
// (480 / 900 / 1600 widths; the hero also gets 1400 and 2400).
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const images = {
  // Bengaluru at night from a drone, Banashankari, Karnataka (full 8192 px
  // original; download it without the w= limit for the hero).
  // https://unsplash.com/photos/XTKI2dWfyo0
  'in-hero-bengaluru-night': 'photo-1769337953149-f48f1083f0e1',

  // --- Services ---
  // Dusk and night photos with warm light, to sit on the dark green/gold theme.
  // Encoded as 3:2 crops (480 / 900 / 1600) from w=3200 downloads.
  // Villa with a pool at sunset, Namibia.
  // https://unsplash.com/photos/zVf-R-r3szw
  'in-service-residential': 'photo-1540882082344-a56ecd70ba96',
  // Glass office building under construction, lit at night (no location listed).
  // https://unsplash.com/photos/6ZshT5udWxs
  'in-service-commercial': 'photo-1693661391267-ad955aeeb564',
  // Steel sections being cut, sparks in a dark workshop, Konya, Turkey.
  // https://unsplash.com/photos/enPxH6uqABg
  'in-service-industrial': 'photo-1714504904786-b6732390b206',
  // Howrah Bridge lit gold at night, Kolkata, West Bengal.
  // https://unsplash.com/photos/7i7NgMk7dCs
  'in-service-infrastructure': 'photo-1536421469767-80559bb6f5e1',
  // Finished living room with warm lighting and jaali screen, Rajnandgaon, Chhattisgarh.
  // https://unsplash.com/photos/F307jXWOjfw
  'in-service-turnkey': 'photo-1742319096901-b8dc2e2734cc',
  // Site team silhouetted on a structure at sunset, India.
  // https://unsplash.com/photos/ncqwTBV5qCA
  'in-service-management': 'photo-1630309904321-4f320230bced',

  // --- Featured concept ---
  // Kerala home on the backwaters among coconut palms, Kozhikode, Kerala.
  // https://unsplash.com/photos/a-house-on-the-shore-of-a-lake-surrounded-by-palm-trees-oG6GuEyqaeI
  // Full 5749 px original, uncropped, encoded at 960/1600/2400/3200/4000/5749
  // so the 1.5x hover zoom stays sharp.
  'in-feature-residence': 'photo-1678780910715-9592ca6d2098',

  // --- Project index ---
  // Glass office building (Pudong, Shanghai).
  // https://unsplash.com/photos/MFHkVKYhWxE
  'in-work-commercial': 'photo-1771678040485-7dba32f0d225',
  // Tiled-roof villas around a pool, Sakleshpur, Karnataka.
  // https://unsplash.com/photos/tT86huQhF24
  'in-work-villa': 'photo-1648995505975-8fe3ebc7b253',
  // Apartment towers with terraces, Gurugram, Haryana.
  // https://unsplash.com/photos/2Tlp4lcGcqo
  'in-work-apartments': 'photo-1775582336464-7a5311bf6848',
  // Elevated metro line at Millennium City Centre, Gurugram, Haryana.
  // https://unsplash.com/photos/DWHWtv3I_78
  'in-work-infrastructure': 'photo-1793046478444-54f34821e17a',

  // --- Why Choose Us ---
  // Encoded as 16:10 crops (480 / 900 / 1600) from w=3200 downloads.
  // https://unsplash.com/photos/dSjrv4w1g1Q (engineer on a reinforcement mesh)
  'in-why-quality': 'photo-1768677903496-becc4be07258',
  // https://unsplash.com/photos/e5wNc_lj2H4 (aerial site with tower crane, California)
  'in-why-execution': 'photo-1541888804692-532ae8a87985',
  // https://unsplash.com/photos/VFMhqkiL6E4 (engineers reviewing a 3D/BIM model, Swindon, UK)
  'in-why-modern': 'photo-1744627049721-73c27008ad28',
  // https://unsplash.com/photos/VLPUm5wP5Z0 (worker in full PPE, San Francisco)
  'in-why-safety': 'photo-1589939705384-5185137a7f0f',
  // https://unsplash.com/photos/lPUalY6OKDU (two site engineers sharing a drawing)
  'in-why-communication': 'photo-1774600166834-175d06febcd4',
  // https://unsplash.com/photos/ptRMoUVNnYI (private villa with pool near Bengaluru, Karnataka)
  'in-why-value': 'photo-1750160868338-c0813f5dfa31',

  // --- Process ---
  // Fetched at w=4000 and cropped to the cards' 4:5 shape when encoded.
  // https://unsplash.com/photos/I-YvZzFmxVk (client meeting, Cyprus)
  'in-process-vision': 'photo-1759310610480-48649b55fbdf',
  // https://unsplash.com/photos/HtBlQdxfG9k (architect drafting)
  'in-process-planning': 'photo-1503387762-592deb58ef4e',
  // https://unsplash.com/photos/2wqCQc9WpIw (building under construction, Ahmedabad)
  'in-process-construction': 'photo-1747192904662-e03e8da1e0ab',
  // https://unsplash.com/photos/G-YbAOA6qqQ (surveyor with a dumpy level, Austin)
  'in-process-quality': 'photo-1545186070-de624ed19875',
  // https://unsplash.com/photos/bqUZEAeWuok (house keys at the entrance)
  'in-process-handover': 'photo-1741156386380-0236c72eb6f9',
};

const outDir = path.resolve('assets-source/india');
await mkdir(outDir, { recursive: true });

for (const [name, id] of Object.entries(images)) {
  const url = `https://images.unsplash.com/${id}?fm=jpg&fit=max&w=2400&q=88`;
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(120000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    await writeFile(path.join(outDir, `${name}.jpg`), buf);
    console.log(`ok ${name} ${Math.round(buf.length / 1024)} KB`);
  } catch (error) {
    console.log(`FAIL ${name}: ${error.message}`);
  }
}
