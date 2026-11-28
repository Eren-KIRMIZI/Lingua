/**
 * generate_icons.mjs
 * Lingua icon generator — tüm logo görünür kalacak şekilde contain+padding
 * Kaynak: new_icon.png (1536x1024, 3:2 yatay logo, şeffaf arka plan)
 * Yöntem: fit:'contain' ile logo kare içine ortalanır, kenarlar şeffaf kalır
 */

import sharp from 'sharp';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dir = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dir, '..');

const SRC = resolve(root, 'new_icon.png');

// Android mipmap hedefleri: [klasör, kare px]
const ANDROID_TARGETS = [
  ['mipmap-mdpi',    48],
  ['mipmap-hdpi',    72],
  ['mipmap-xhdpi',   96],
  ['mipmap-xxhdpi',  144],
  ['mipmap-xxxhdpi', 192],
];

// Web hedefleri: [dosya, kare px]
const WEB_TARGETS = [
  ['icon-16.png',   16],
  ['icon-32.png',   32],
  ['icon-48.png',   48],
  ['icon-180.png',  180],
  ['icon-192.png',  192],
  ['icon-512.png',  512],
  ['icon.png',      512],
];

const ANDROID_RES = resolve(root, 'android/app/src/main/res');

// Logo tam görünür, kare içine şeffaf padding ile ortalanır
// Dolgu oranı: logonun görünen alanın %85'ini kaplaması için ~%7.5 boşluk her kenarda
async function makeSquare(size, extraPadRatio = 0.075) {
  const inner = Math.round(size * (1 - extraPadRatio * 2));
  return await sharp(SRC)
    .resize(inner, inner, {
      fit: 'contain',          // tüm logo sığsın, en/boy oranı korunsun
      kernel: 'lanczos3',
      background: { r: 0, g: 0, b: 0, alpha: 0 }, // şeffaf dolgu
    })
    .extend({
      top:    Math.round((size - inner) / 2),
      bottom: size - inner - Math.round((size - inner) / 2),
      left:   Math.round((size - inner) / 2),
      right:  size - inner - Math.round((size - inner) / 2),
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

async function run() {
  const meta = await sharp(SRC).metadata();
  console.log(`Kaynak: ${meta.width}x${meta.height} px — tüm logo contain ile kare içine sığdırılıyor`);

  // 1. Android ikonları
  for (const [folder, size] of ANDROID_TARGETS) {
    const dir = resolve(ANDROID_RES, folder);
    if (!fs.existsSync(dir)) { console.warn(`  ⚠ Klasör yok: ${dir}`); continue; }

    const buf = await makeSquare(size);
    await sharp(buf).toFile(resolve(dir, 'ic_launcher.png'));
    await sharp(buf).toFile(resolve(dir, 'ic_launcher_round.png'));

    // ic_launcher_foreground: 108dp canvas içinde 72dp safe zone → 1.5x boyut
    const fgSize = Math.round(size * 1.5);
    const fgBuf  = await makeSquare(size, 0.0); // safe zone dolduruyor, padding yok
    await sharp(fgBuf)
      .resize(fgSize, fgSize, { fit: 'fill' })
      .extend({
        top: Math.round(size * 0.25), bottom: Math.round(size * 0.25),
        left: Math.round(size * 0.25), right: Math.round(size * 0.25),
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .png({ compressionLevel: 9 })
      .toFile(resolve(dir, 'ic_launcher_foreground.png'));

    console.log(`  ✓ ${folder}: ${size}px (launcher + round + foreground ${fgSize}px)`);
  }

  // 2. Android res kök
  for (const name of ['ic_launcher.png', 'ic_launcher_round.png']) {
    const buf = await makeSquare(48);
    await sharp(buf).toFile(resolve(ANDROID_RES, name));
    console.log(`  ✓ res/${name}: 48px`);
  }

  // 3. Web ikonları → public/
  const publicDir = resolve(root, 'public');
  for (const [file, size] of WEB_TARGETS) {
    const buf = await makeSquare(size);
    await sharp(buf).toFile(resolve(publicDir, file));
    console.log(`  ✓ public/${file}: ${size}px`);
  }

  // 4. Kök icon.png (Capacitor referansı)
  const rootBuf = await makeSquare(512);
  await sharp(rootBuf).toFile(resolve(root, 'icon.png'));
  console.log('  ✓ icon.png (kök): 512px');

  console.log('\n✅ Tüm ikonlar başarıyla oluşturuldu — logo tam ve kırpılmadan!');
}

run().catch(e => { console.error('HATA:', e.message); process.exit(1); });
