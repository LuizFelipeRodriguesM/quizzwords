/**
 * Script para gerar ícones do PWA
 * Execute: bun run scripts/generate-icons.ts
 * 
 * Este script cria ícones SVG simples para o PWA.
 * Para produção, substitua por ícones PNG reais.
 */

import { writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
const iconsDir = join(process.cwd(), "public", "icons");

// Ensure icons directory exists
if (!existsSync(iconsDir)) {
  mkdirSync(iconsDir, { recursive: true });
}

// Generate a simple SVG icon for each size
const generateSvgIcon = (size: number) => {
  const padding = size * 0.15;
  const innerSize = size - padding * 2;
  
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#1a1a2e"/>
      <stop offset="100%" style="stop-color:#0f0f12"/>
    </linearGradient>
    <linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#7c6aef"/>
      <stop offset="100%" style="stop-color:#a78bfa"/>
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${size * 0.2}" fill="url(#bg)"/>
  <text x="${size / 2}" y="${size / 2 + innerSize * 0.12}" 
        font-family="system-ui, -apple-system, sans-serif" 
        font-size="${innerSize * 0.35}" 
        font-weight="300"
        fill="url(#accent)" 
        text-anchor="middle">
    Q<tspan font-weight="500">W</tspan>
  </text>
</svg>`;
};

// Generate icons for each size
sizes.forEach((size) => {
  const svg = generateSvgIcon(size);
  const filename = `icon-${size}x${size}.svg`;
  const filepath = join(iconsDir, filename);
  
  writeFileSync(filepath, svg);
  console.log(`✓ Generated ${filename}`);
});

console.log("\n✅ All icons generated successfully!");
console.log("\n📝 Note: For production, convert these SVGs to PNGs using a tool like:");
console.log("   - https://cloudconvert.com/svg-to-png");
console.log("   - ImageMagick: convert icon.svg icon.png");
console.log("   - Sharp library in Node.js");

