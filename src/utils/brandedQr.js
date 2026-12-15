import QRCode from 'qrcode';
import logoSvg from '../assets/logo.svg?raw';

const LOGO_DATA_URI = `data:image/svg+xml;base64,${btoa(logoSvg)}`;

/**
 * Builds an AstriOrb-styled QR code as SVG markup: rounded modules, rounded
 * finder eyes and the logo on a dark tile in the centre. Uses the highest
 * error correction (H, about 30%), so covering the centre keeps it scannable.
 */
export function brandedQrSvg(text, { dark = '#0b2121', light = '#ffffff', quiet = 3 } = {}) {
  const qr = QRCode.create(text, { errorCorrectionLevel: 'H' });
  const n = qr.modules.size;
  const bits = qr.modules.data;
  const total = n + quiet * 2;

  const inFinder = (r, c) =>
    (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);

  // Clear a square in the middle for the logo, aligned to whole modules.
  let logo = Math.round(n * 0.24);
  if (logo % 2 !== n % 2) logo += 1;
  const logoStart = (n - logo) / 2;
  const inLogo = (r, c) =>
    r >= logoStart && r < logoStart + logo && c >= logoStart && c < logoStart + logo;

  const parts = [];
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if (!bits[r * n + c] || inFinder(r, c) || inLogo(r, c)) continue;
      parts.push(`<rect x="${c + quiet + 0.07}" y="${r + quiet + 0.07}" width="0.86" height="0.86" rx="0.3"/>`);
    }
  }

  const eye = (r, c) => {
    const x = c + quiet;
    const y = r + quiet;
    return (
      `<rect x="${x}" y="${y}" width="7" height="7" rx="1.5" fill="${dark}"/>` +
      `<rect x="${x + 1}" y="${y + 1}" width="5" height="5" rx="1.4" fill="${light}"/>` +
      `<rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="0.9" fill="${dark}"/>`
    );
  };

  const tileInset = 0.5;
  const tile = logo - tileInset * 2;
  const tileXY = logoStart + quiet + tileInset;
  const markInset = tile * 0.16;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="geometricPrecision">` +
    `<rect width="${total}" height="${total}" fill="${light}"/>` +
    `<g fill="${dark}">${parts.join('')}</g>` +
    eye(0, 0) + eye(0, n - 7) + eye(n - 7, 0) +
    `<rect x="${tileXY}" y="${tileXY}" width="${tile}" height="${tile}" rx="${tile * 0.26}" fill="${dark}"/>` +
    `<image href="${LOGO_DATA_URI}" x="${tileXY + markInset}" y="${tileXY + markInset}" width="${tile - markInset * 2}" height="${tile - markInset * 2}"/>` +
    `</svg>`
  );
}

/** Renders SVG markup to a PNG data URL, for downloads. */
export async function svgToPngDataUrl(svg, size = 1024) {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  canvas.getContext('2d').drawImage(image, 0, 0, size, size);
  return canvas.toDataURL('image/png');
}
