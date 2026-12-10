import { mkdir, readdir, unlink, writeFile } from 'node:fs/promises';

const rakadeeCategoryUrl = 'https://1rakadee.com/c/beauty/hand-foot-nail-care/nail-care/';
const rakadeeDataUrl = 'https://1rakadee.com/data/c/beauty.json';
const centralCategoryUrl = 'https://www.central.co.th/th/beauty/makeup/nails';
const centralOrigin = 'https://www.central.co.th';
const centralAssetOrigin = 'https://assets.central.co.th';

const nailRegex = /เล็บ|ยาทา|เจล|nail|gel|polish|cuticle|manicure|pedicure|press.?on|tip|uv.?led|ตะไบ|พุชเชอร์|เครื่องอบ|ทิป|อะไหล่เล็บ|กาวติดเล็บ|น้ำยาล้างเล็บ|ล้างเล็บ|ตกแต่งเล็บ|เพ้นท์เล็บ|สีเจล|เล็บปลอม/i;
const badRegex = /ลิป|รองพื้น|คอนซีล|มาสคาร่า|อายแชโดว์|อายไลเนอร์|บลัช|แป้ง|สิว|ผิวหน้า|ผม|แชมพู|น้ำหอม|ครีม|เซรั่มหน้า|มาส์กหน้า|กันแดด|ขนตา|คิ้ว/i;
const luxuryRegex = /DIOR|HERMÈS|HERMES|GUCCI|ZWILLING|SUQQU|TOM FORD|CHANEL|YSL/i;

function toNumber(value) {
  const number = Number(String(value ?? '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(number) ? number : 0;
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9ก-๙]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70) || 'product';
}

function categoryFor(name) {
  if (/เล็บปลอม|press.?on|nail.?tip|tip เล็บ|extension|กาวติดเล็บ/i.test(name)) return 'เล็บปลอมและทิป';
  if (/เครื่องอบ|เครื่องขัด|ตะไบ|พู่กัน|แปรง|แหนบ|ถ้วย|พุชเชอร์|แม่เหล็ก|กรรไกร|คีม|มีด|อุปกรณ์|foil|ฟอยล์|stamplat|stamp|แม่พิมพ์|คั่นนิ้ว/i.test(name)) return 'เครื่องมือและอุปกรณ์';
  if (/บำรุง|serum|น้ำยาล้าง|remover|dehydrator|primer|cuticle|nail care|ล้างเล็บ/i.test(name)) return 'การดูแลเล็บ';
  return 'สีทาเล็บและเจล';
}

async function getJson(url) {
  const response = await fetch(url, { headers: { 'user-agent': 'NAILSUAY product catalogue research' } });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.json();
}

async function getText(url) {
  const response = await fetch(url, { headers: { 'user-agent': 'NAILSUAY product catalogue research' } });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.text();
}

function parseCentralInitialData(html) {
  const marker = 'initialData\\":{';
  const start = html.indexOf(marker);
  if (start < 0) throw new Error('Central initialData was not found');

  let cursor = start + marker.length - 1;
  let depth = 0;
  for (; cursor < html.length; cursor += 1) {
    if (html[cursor] === '{') depth += 1;
    if (html[cursor] === '}') {
      depth -= 1;
      if (depth === 0) {
        const raw = html.slice(start + marker.length - 1, cursor + 1);
        return JSON.parse(JSON.parse(`\"${raw}\"`));
      }
    }
  }

  throw new Error('Central initialData could not be parsed');
}

function mapRakadee(product) {
  const name = String(product?.name || '').trim();
  const price = toNumber(product?.price);
  if (!name || !nailRegex.test(name) || badRegex.test(name) || price <= 0 || !product?.image) return null;

  return {
    id: `RAKADEE-${product.id}`,
    name,
    brand: product.shop || 'คัดสรรจากร้านทำเล็บ',
    price,
    category: categoryFor(name),
    color: product.color || 'หลากสี',
    imageUrl: product.image,
    sourceUrl: product.link,
  };
}

function mapCentral(hit) {
  const name = String(hit?.name || hit?.product_name || '').trim();
  const brand = String(hit?.brand_name || '').trim();
  const price = toNumber(hit?.price ?? hit?.special_price ?? hit?.final_price);
  const imagePath = hit?.image_url || hit?.image || hit?.image_path || hit?.thumbnail;
  if (!name || !imagePath || !price || price > 1200 || luxuryRegex.test(`${brand} ${name}`)) return null;

  const imageUrl = imagePath.startsWith('http') ? imagePath : `${centralAssetOrigin}/${imagePath.replace(/^\//, '')}`;
  const sourcePath = hit?.url_key || hit?.url || hit?.slug;
  if (!sourcePath) return null;

  return {
    id: `CENTRAL-${hit?.objectID || hit?.id || slugify(name)}`,
    name,
    brand: brand || 'คัดสรรจากร้านทั่วไป',
    price,
    category: categoryFor(`${name} ${brand}`),
    color: hit?.color_group_th || 'หลากสี',
    imageUrl,
    sourceUrl: sourcePath.startsWith('http') ? sourcePath : `${centralOrigin}/th/${sourcePath.replace(/^\//, '')}`,
  };
}

async function downloadImage(product, index) {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(product.imageUrl, { headers: { 'user-agent': 'NAILSUAY product catalogue' } });
      if (!response.ok) throw new Error(`image HTTP ${response.status}`);
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.startsWith('image/')) throw new Error(`unexpected content type ${contentType || 'unknown'}`);
      const bytes = Buffer.from(await response.arrayBuffer());
      const extension = contentType.includes('png') ? 'png' : contentType.includes('webp') ? 'webp' : 'jpg';
      const filename = `${String(index + 1).padStart(2, '0')}-${slugify(product.name)}.${extension}`;
      await writeFile(`public/images/products/${filename}`, bytes);
      return { ...product, image: `/images/products/${filename}` };
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 350 * (attempt + 1)));
    }
  }
  throw new Error(`${product.id}: ${lastError.message}`);
}

const [rakadeeHtml, rakadeeData, centralHtml] = await Promise.all([
  getText(rakadeeCategoryUrl),
  getJson(rakadeeDataUrl),
  getText(centralCategoryUrl),
]);

const ids = rakadeeHtml.match(/data-ids="([^"]+)"/)?.[1]?.split(',') || [];
const byId = new Map((rakadeeData.products || []).map((product) => [String(product.id), product]));
const rakadeeProducts = ids.map((id) => mapRakadee(byId.get(id))).filter(Boolean);
const centralData = parseCentralInitialData(centralHtml);
const centralProducts = (centralData.hits || []).map(mapCentral).filter(Boolean);
const unique = [...new Map([...rakadeeProducts.slice(0, 43), ...centralProducts.slice(0, 15)].map((item) => [item.id, item])).values()];

if (unique.length < 50) throw new Error(`Only ${unique.length} products matched the nail catalogue filter`);

await mkdir('public/images/products', { recursive: true });
const completed = [];
for (let index = 0; index < unique.length; index += 1) {
  try {
    completed.push(await downloadImage(unique[index], index));
    console.log(`${completed.length}/${unique.length} ${unique[index].name}`);
  } catch (error) {
    console.warn(`Skipping ${unique[index].id}: ${error.message}`);
  }
}

if (completed.length < 50) throw new Error(`Only ${completed.length} product images downloaded`);
await writeFile('lib/products.json', `${JSON.stringify(completed, null, 2)}\n`);
const referencedFiles = new Set(completed.map((product) => product.image.replace('/images/products/', '')));
for (const filename of await readdir('public/images/products')) {
  if (!referencedFiles.has(filename)) await unlink(`public/images/products/${filename}`);
}
console.log(`saved ${completed.length} real products with local images`);
