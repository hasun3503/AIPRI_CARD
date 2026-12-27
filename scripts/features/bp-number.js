/**
 * SVG outline glyphs for the BP number. Dimensions are fit to the BP text box.
 */
const BpNumberModule = (() => {
  const GLYPHS = {
    '0': {
      w: 96,
      paths: [
        'M48 14 A36 36 0 1 1 47.9 14 Z',
        'M48 30 A20 20 0 1 1 47.9 30 Z',
        'M48 46 A4 4 0 1 1 47.9 46 Z'
      ]
    },
    '1': { w: 58, paths: ['M16 26 L34 14 L34 86'] },
    '2': { w: 82, paths: ['M16 32 C16 12 66 10 66 30 C66 46 16 66 16 86 L68 86'] },
    '3': { w: 82, paths: ['M18 24 C24 12 64 12 64 29 C64 42 46 48 34 48 C48 48 66 55 66 70 C66 88 22 90 16 74'] },
    '4': { w: 86, paths: ['M56 86 L56 14 L14 62 L72 62'] },
    '5': { w: 82, paths: ['M64 16 L22 16 L20 48 C28 40 66 38 66 64 C66 86 24 90 16 74'] },
    '6': { w: 84, paths: ['M58 14 C30 18 14 42 14 64 C14 84 32 88 46 88 C64 88 70 74 70 62 C70 48 54 44 38 44 C24 44 16 52 14 64'] },
    '7': { w: 80, paths: ['M14 16 L68 16 L28 86'] },
    '8': {
      w: 86,
      paths: [
        'M43 48 C22 48 18 34 18 28 C18 16 30 12 43 12 C56 12 68 16 68 28 C68 34 64 48 43 48 Z',
        'M43 48 C66 48 70 62 70 70 C70 84 56 88 43 88 C30 88 16 84 16 70 C16 62 20 48 43 48 Z'
      ]
    },
    '9': { w: 84, paths: ['M26 86 C54 82 70 58 70 36 C70 16 52 12 38 12 C20 12 14 26 14 38 C14 52 30 56 46 56 C60 56 68 48 70 36'] }
  };
  const COLOR_STOPS = [
    ['0%', '#0077ff'],
    ['20%', '#00d2ff'],
    ['40%', '#4ce07a'],
    ['60%', '#ffe600'],
    ['80%', '#ff7a00'],
    ['100%', '#ff007f']
  ];
  let gradientSequence = 0;

  const normalizeValue = (value) =>
    String(value == null ? '' : value).replace(/[^0-9]/g, '').slice(0, 6);

  const createSvg = (value, maxWidth, maxHeight, rarity) => {
    const digits = normalizeValue(value);
    if (!digits) return null;

    const pad = 16;
    const gap = -11;
    const items = [];
    let totalWidth = 0;
    Array.from(digits).forEach((digit, index) => {
      const glyph = GLYPHS[digit];
      items.push({ digit, glyph, x: totalWidth });
      totalWidth += glyph.w + (index < digits.length - 1 ? gap : 0);
    });

    const viewWidth = totalWidth + pad * 2;
    const viewHeight = 100 + pad * 2;
    const scale = Math.min(maxWidth / viewWidth, maxHeight / viewHeight);
    if (!Number.isFinite(scale) || scale <= 0) return null;

    const width = viewWidth * scale;
    const height = viewHeight * scale;
    const innerStroke = rarity === '4' ? '#ffd76a' : '#ffffff';
    const stops = COLOR_STOPS.map(([offset, color]) =>
      `<stop offset="${offset}" stop-color="${color}"/>`
    ).join('');
    const gradients = [];
    const outerStrokes = [];
    const innerStrokes = [];
    items.forEach(({ digit, glyph, x }) => {
      const gradientId = `bpNumberGradient${++gradientSequence}`;
      gradients.push(
        `<linearGradient id="${gradientId}" gradientUnits="userSpaceOnUse" x1="${-x}" y1="0" x2="${totalWidth - x}" y2="0">${stops}</linearGradient>`
      );
      const paths = glyph.paths.map((path, pathIndex) => {
        if (rarity === '4' && digit === '0' && pathIndex === 1) return '';
        return `<path d="${path}" transform="translate(${x}, 0)"${digit === '0' ? ' fill="none" fill-opacity="0"' : ''}/>`;
      }).join('');
      outerStrokes.push(
        `<g fill="none" stroke="url(#${gradientId})" stroke-width="20" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`
      );
      innerStrokes.push(
        `<g fill="none" stroke="${innerStroke}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`
      );
    });

    return {
      width,
      height,
      svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${viewWidth} ${viewHeight}" width="${width}" height="${height}" style="overflow:visible"><defs>${gradients.join('')}</defs>${outerStrokes.join('')}${innerStrokes.join('')}</svg>`
    };
  };

  const toDataUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

  return { createSvg, normalizeValue, toDataUrl };
})();
