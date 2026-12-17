const fs = require('fs');
const path = require('path');

const apiUrl = process.env.API_URL || 'http://localhost:8080';
const wsUrl = process.env.WS_URL || apiUrl.replace('https://', 'wss://').replace('http://', 'ws://');

const marcaEnv = (process.env.BRAND || '').trim().toLowerCase();
const marcasValidas = ['ivan', 'merruic', 'vma'];
const brand = marcasValidas.includes(marcaEnv)
  ? marcaEnv
  : apiUrl.includes('ms-gateway-latest')
    ? 'merruic'
    : 'ivan';

const content = `export const environment = {
    production: true,
    apiUrl: '${apiUrl}',
    wsUrl: '${wsUrl}',
    brand: '${brand}'
};
`;

const envPath = path.join(__dirname, '..', 'src', 'environments', 'environment.ts');
fs.writeFileSync(envPath, content);
console.log(`environment.ts generado con apiUrl: ${apiUrl} (marca: ${brand})`);

// ── PWA: manifest e iconos por marca ─────────────────────────────────────────
// La marca se toma de BRAND (recomendado en cada proyecto de Vercel) y, si no
// se define, se mantiene la deteccion historica por la URL del gateway.
const marcas = {
  ivan: {
    name: 'Inmobiliaria Ivan',
    short_name: 'Inmobiliaria',
    description:
      'Portal de Inmobiliaria Constructora Ivan E.I.R.L: consulta de lotes, letras y pagos en un solo lugar.',
    background_color: '#20291F',
    theme_color: '#20291F',
    iconDir: 'icons/ivan',
  },
  merruic: {
    name: 'Inmobiliaria Merruic',
    short_name: 'Merruic',
    description:
      'Portal de Inmobiliaria Merruic: consulta de lotes, letras y pagos en un solo lugar.',
    background_color: '#0B2A3B',
    theme_color: '#0B2A3B',
    iconDir: 'icons/merruic',
  },
  vma: {
    name: 'Inmobiliaria VMA',
    short_name: 'VMA',
    description:
      'Portal de Inmobiliaria & Inversiones VMA E.I.R.L: Proyecto Programa de Vivienda Los Aries, consulta de lotes, letras y pagos.',
    background_color: '#1E293B',
    theme_color: '#FC001C',
    iconDir: 'icons/vma',
  },
};

const marca = marcas[brand];

const manifest = {
  name: marca.name,
  short_name: marca.short_name,
  description: marca.description,
  id: '/',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  background_color: marca.background_color,
  theme_color: marca.theme_color,
  lang: 'es',
  dir: 'ltr',
  categories: ['business', 'finance'],
  icons: [
    { src: `${marca.iconDir}/icon-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: `${marca.iconDir}/icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
    {
      src: `${marca.iconDir}/icon-maskable-512.png`,
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    },
  ],
};

const publicDir = path.join(__dirname, '..', 'public');
fs.writeFileSync(path.join(publicDir, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2));
console.log(`manifest.webmanifest generado para la marca: ${marca.name}`);

// iOS lee un icono desde una ruta fija declarada en index.html: se copia el de
// la marca activa antes del build.
const touchSrc = path.join(publicDir, marca.iconDir, 'apple-touch-icon.png');
const touchDest = path.join(publicDir, 'icons', 'apple-touch-icon.png');
if (fs.existsSync(touchSrc)) {
  fs.copyFileSync(touchSrc, touchDest);
  console.log(`apple-touch-icon.png copiado desde ${marca.iconDir}/`);
} else {
  console.warn(`ADVERTENCIA: no se encontro ${touchSrc}`);
}

// ── index.html: titulo, metas y preconnect segun la marca ───────────────────
const brandMeta = {
  ivan: {
    title: 'Inmobiliaria Ivan - Venta de Lotes en Carabayllo | Constructora E.I.R.L',
    description:
      'Inmobiliaria Constructora Ivan E.I.R.L - Venta de lotes de vivienda en Carabayllo con título de propiedad, financiamiento directo y servicios básicos. Más de 15 años construyendo sueños en Lima Norte.',
    keywords:
      'lotes Carabayllo, terrenos Lima Norte, inmobiliaria Carabayllo, venta de lotes, lotes con título, financiamiento directo',
    ogTitle: 'Inmobiliaria Ivan - Lotes en Carabayllo',
    ogDescription:
      'Venta de lotes de vivienda con título de propiedad en Carabayllo. Financiamiento directo.',
    icon: 'https://res.cloudinary.com/dlgqaifrk/image/upload/v1778362248/inmobiliariapesta%C3%B1a_rofjig.ico',
  },
  merruic: {
    title: 'Inmobiliaria Merruic - Venta de Lotes | Lima Norte',
    description:
      'Inmobiliaria Merruic - Venta de lotes de vivienda con título de propiedad, financiamiento directo y servicios básicos en Lima Norte.',
    keywords:
      'lotes Lima Norte, terrenos, inmobiliaria Merruic, venta de lotes, lotes con título, financiamiento directo',
    ogTitle: 'Inmobiliaria Merruic - Lotes en Lima Norte',
    ogDescription:
      'Venta de lotes de vivienda con título de propiedad. Financiamiento directo.',
    icon: 'icons/merruic/icon-192.png',
  },
  vma: {
    title: 'Inmobiliaria VMA - Programa de Vivienda Los Aries',
    description:
      'Inmobiliaria & Inversiones VMA E.I.R.L. Proyecto Programa de Vivienda Los Aries: lotes de vivienda con título de propiedad, financiamiento directo y servicios básicos en Los Olivos, Lima.',
    keywords:
      'Programa de Vivienda Los Aries, Inmobiliaria VMA, lotes Los Olivos, terrenos Lima Norte, venta de lotes, financiamiento directo',
    ogTitle: 'Inmobiliaria VMA - Programa de Vivienda Los Aries',
    ogDescription:
      'Lotes de vivienda con título de propiedad y financiamiento directo en Los Olivos, Lima.',
    icon: 'icons/vma/icon-192.png',
  },
};

const indexPath = path.join(__dirname, '..', 'src', 'index.html');
if (fs.existsSync(indexPath)) {
  let html = fs.readFileSync(indexPath, 'utf8');
  const meta = brandMeta[brand];

  html = html.replace(/<title>[^<]*<\/title>/, `<title>${meta.title}</title>`);
  html = html.replace(
    /<meta name="description" content="[^"]*">/,
    `<meta name="description" content="${meta.description}">`
  );
  html = html.replace(
    /<meta name="keywords" content="[^"]*">/,
    `<meta name="keywords" content="${meta.keywords}">`
  );
  html = html.replace(
    /<meta name="theme-color" content="[^"]*">/,
    `<meta name="theme-color" content="${marca.theme_color}">`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*">/,
    `<meta property="og:title" content="${meta.ogTitle}">`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*">/,
    `<meta property="og:description" content="${meta.ogDescription}">`
  );
  html = html.replace(
    /<link rel="icon"[^>]*href="[^"]*"[^>]*>/,
    `<link rel="icon" type="image/x-icon" href="${meta.icon}">`
  );

  let apiOrigin = '';
  try {
    const parsed = new URL(apiUrl);
    if (!['localhost', '127.0.0.1'].includes(parsed.hostname)) {
      apiOrigin = parsed.origin;
    }
  } catch {
    apiOrigin = '';
  }
  const preconnect = apiOrigin
    ? `  <link rel="preconnect" href="${apiOrigin}" crossorigin="">\n`
    : '';
  html = html.replace(
    /<!-- API_PRECONNECT_START -->[\s\S]*?<!-- API_PRECONNECT_END -->/,
    `<!-- API_PRECONNECT_START -->\n${preconnect}  <!-- API_PRECONNECT_END -->`
  );

  fs.writeFileSync(indexPath, html);
  console.log(`index.html actualizado para la marca: ${brand}`);
}
