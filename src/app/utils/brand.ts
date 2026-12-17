import { environment } from '../../environments/environment';

export type Brand = 'ivan' | 'merruic' | 'vma';

export function getBrand(): Brand {
  const brand = (environment as { brand?: string }).brand?.toLowerCase();
  if (brand === 'ivan' || brand === 'merruic' || brand === 'vma') {
    return brand;
  }
  return environment.apiUrl.includes('ms-gateway-latest') ? 'merruic' : 'ivan';
}

export const BRAND_FALLBACKS: Record<Brand, { small: string; large: string; nombre: string; ruc: string }> = {
  ivan: {
    small: 'https://res.cloudinary.com/dlgqaifrk/image/upload/f_auto,q_auto/v1773723460/logo_y1ygeg.png',
    large: 'https://res.cloudinary.com/dlgqaifrk/image/upload/f_auto,q_auto,w_280/v1773725974/logogrande_rfvxhu.png',
    nombre: 'Inmobiliaria Ivan',
    ruc: '20537853108',
  },
  merruic: {
    small: 'https://res.cloudinary.com/dlgqaifrk/image/upload/f_auto,q_auto/v1785274320/ChatGPT%20Image%2028%20jul%202026%2C%2003_48_23%20p.m._1785274320104.png',
    large: 'https://res.cloudinary.com/dlgqaifrk/image/upload/f_auto,q_auto/v1785274320/ChatGPT%20Image%2028%20jul%202026%2C%2003_48_23%20p.m._1785274320104.png',
    nombre: 'Inmobiliaria Merruic',
    ruc: '20552273223',
  },
  vma: {
    small: 'https://res.cloudinary.com/zqesxvev/image/upload/f_auto,q_auto,w_240/v1797398897/Gemini_Generated_Image_96fa713745b55cb7.png',
    large: 'https://res.cloudinary.com/zqesxvev/image/upload/f_auto,q_auto,w_400/v1797398897/Gemini_Generated_Image_96fa713745b55cb7.png',
    nombre: 'Inmobiliaria VMA',
    ruc: '20562782576',
  },
};

export function brandFallback(brand: Brand = getBrand()): { small: string; large: string; nombre: string; ruc: string } {
  return BRAND_FALLBACKS[brand];
}
