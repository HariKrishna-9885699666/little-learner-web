import type { MathStickerKind } from '../types';

export interface StickerBox {
  w: number;
  h: number;
}

export const MATH_STICKER_LIST: { kind: MathStickerKind; label: string; emoji: string }[] = [
  { kind: 'ruler', label: 'Ruler', emoji: '📏' },
  { kind: 'protractor', label: 'Protractor', emoji: '📐' },
  { kind: 'numberLine', label: 'Number Line', emoji: '↔️' },
  { kind: 'clock', label: 'Clock Face', emoji: '🕒' },
];

export function getStickerSize(kind: MathStickerKind): StickerBox {
  switch (kind) {
    case 'ruler':
      return { w: 260, h: 48 };
    case 'protractor':
      return { w: 190, h: 106 };
    case 'numberLine':
      return { w: 280, h: 44 };
    case 'clock':
      return { w: 124, h: 124 };
  }
}

/** Pure SVG inner markup for a math sticker centered at (cx, cy). */
export function buildStickerSvgMarkup(kind: MathStickerKind, cx: number, cy: number, color: string): string {
  const safeColor = /^#[0-9a-fA-F]{3,8}$/.test(color) ? color : '#1e2433';
  const { w, h } = getStickerSize(kind);
  const x = cx - w / 2;
  const y = cy - h / 2;

  if (kind === 'ruler') {
    const ticks: string[] = [];
    for (let i = 0; i <= 20; i++) {
      const tx = 14 + i * 11.6;
      const major = i % 2 === 0;
      const tickH = major ? 16 : 9;
      ticks.push(`<line x1="${tx}" y1="0" x2="${tx}" y2="${tickH}" stroke="${safeColor}" stroke-width="${major ? 1.6 : 1}" />`);
      if (major) {
        ticks.push(
          `<text x="${tx}" y="32" text-anchor="middle" font-size="11" font-weight="700" fill="${safeColor}">${i / 2}</text>`,
        );
      }
    }
    return `<g transform="translate(${x},${y})">
      <rect x="0" y="0" width="${w}" height="${h}" rx="6" fill="#fffbeb" fill-opacity="0.9" stroke="${safeColor}" stroke-width="1.8" />
      ${ticks.join('')}
      <text x="${w - 14}" y="42" text-anchor="end" font-size="9" font-weight="700" fill="${safeColor}">cm</text>
    </g>`;
  }

  if (kind === 'protractor') {
    const r = 84;
    const ox = w / 2;
    const oy = h - 12;
    const marks: string[] = [];
    for (let deg = 0; deg <= 180; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const x1 = ox - r * Math.cos(rad);
      const y1 = oy - r * Math.sin(rad);
      const inner = deg % 30 === 0 ? r - 12 : r - 7;
      const x2 = ox - inner * Math.cos(rad);
      const y2 = oy - inner * Math.sin(rad);
      marks.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${safeColor}" stroke-width="${deg % 30 === 0 ? 1.5 : 1}" />`);
      if (deg % 30 === 0) {
        const lx = ox - (r - 23) * Math.cos(rad);
        const ly = oy - (r - 23) * Math.sin(rad) + 3;
        marks.push(
          `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${safeColor}">${deg}°</text>`,
        );
      }
    }
    return `<g transform="translate(${x},${y})">
      <path d="M ${ox - r} ${oy} A ${r} ${r} 0 0 1 ${ox + r} ${oy} Z" fill="#eff6ff" fill-opacity="0.82" stroke="${safeColor}" stroke-width="1.8" />
      <path d="M ${ox - 28} ${oy} A 28 28 0 0 1 ${ox + 28} ${oy}" fill="none" stroke="${safeColor}" stroke-width="1" stroke-dasharray="3 2" />
      <circle cx="${ox}" cy="${oy}" r="3" fill="${safeColor}" />
      ${marks.join('')}
    </g>`;
  }

  if (kind === 'numberLine') {
    const ticks: string[] = [];
    const lineY = 18;
    for (let i = 0; i <= 10; i++) {
      const tx = 20 + i * 24;
      ticks.push(`<line x1="${tx}" y1="${lineY - 7}" x2="${tx}" y2="${lineY + 7}" stroke="${safeColor}" stroke-width="1.8" />`);
      ticks.push(
        `<text x="${tx}" y="${lineY + 21}" text-anchor="middle" font-size="11" font-weight="700" fill="${safeColor}">${i}</text>`,
      );
    }
    return `<g transform="translate(${x},${y})">
      <line x1="8" y1="${lineY}" x2="${w - 8}" y2="${lineY}" stroke="${safeColor}" stroke-width="2" />
      <polygon points="4,${lineY} 13,${lineY - 5} 13,${lineY + 5}" fill="${safeColor}" />
      <polygon points="${w - 4},${lineY} ${w - 13},${lineY - 5} ${w - 13},${lineY + 5}" fill="${safeColor}" />
      ${ticks.join('')}
    </g>`;
  }

  // clock face (blank hands so kids can draw any time!)
  const r = 56;
  const ox = w / 2;
  const oy = h / 2;
  const nums: string[] = [];
  for (let n = 1; n <= 12; n++) {
    const rad = ((n * 30 - 90) * Math.PI) / 180;
    const tx = ox + (r - 14) * Math.cos(rad);
    const ty = oy + (r - 14) * Math.sin(rad) + 4;
    const mx1 = ox + (r - 4) * Math.cos(rad);
    const my1 = oy + (r - 4) * Math.sin(rad);
    const mx2 = ox + r * Math.cos(rad);
    const my2 = oy + r * Math.sin(rad);
    nums.push(`<line x1="${mx1.toFixed(1)}" y1="${my1.toFixed(1)}" x2="${mx2.toFixed(1)}" y2="${my2.toFixed(1)}" stroke="${safeColor}" stroke-width="1.6" />`);
    nums.push(
      `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" font-size="11" font-weight="800" fill="${safeColor}">${n}</text>`,
    );
  }
  return `<g transform="translate(${x},${y})">
    <circle cx="${ox}" cy="${oy}" r="${r}" fill="#ffffff" fill-opacity="0.92" stroke="${safeColor}" stroke-width="2.2" />
    ${nums.join('')}
    <circle cx="${ox}" cy="${oy}" r="3.5" fill="${safeColor}" />
  </g>`;
}
