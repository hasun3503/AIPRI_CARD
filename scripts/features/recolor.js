/**
 * =========================================================================
 * [MODULE 1-B] RecolorModule: 앞면 테마 배경색을 이미지에 적용한다.
 *   - 선택한 대표 색은 HEX 값 그대로 적용하고, 주변 음영은 원본 명암을 보존한다.
 *   - 합쳐진 앞면은 보호 마스크로 POWER·별·로고 색을 보존한다.
 * =========================================================================
 */
const RecolorModule = (() => {
  const imgCache = new Map();   // src -> HTMLImageElement
  const hueCache = new Map();   // src -> {hue, sat}
  const outCache = new Map();   // key -> Promise<dataURL>
  const protectionMaskCache = new WeakMap();

  const loadImg = (src) => new Promise((resolve) => {
    if (!src) { resolve(null); return; }
    if (imgCache.has(src)) { resolve(imgCache.get(src)); return; }
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => { imgCache.set(src, im); resolve(im); };
    im.onerror = () => resolve(null);
    im.src = src;
  });

  const hexToRgb = (hex) => {
    let h = String(hex || '').trim().replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const n = parseInt(h, 16);
    if (isNaN(n) || h.length !== 6) return { r: 240, g: 78, b: 138 };
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  };

  const rgbToHsl = (r, g, b) => {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    const l = (mx + mn) / 2;
    let h = 0, s = 0;
    if (mx !== mn) {
      const d = mx - mn;
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return { h: h * 360, s, l };
  };

  const hue2rgb = (p, q, t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };

  const hslToRgb = (h, s, l) => {
    h /= 360;
    if (s <= 0) { const v = l * 255; return { r: v, g: v, b: v }; }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    return {
      r: hue2rgb(p, q, h + 1 / 3) * 255,
      g: hue2rgb(p, q, h) * 255,
      b: hue2rgb(p, q, h - 1 / 3) * 255
    };
  };

  const hueDist = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

  const pointInPolygon = (x, y, points) => {
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [xi, yi] = points[i], [xj, yj] = points[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };

  const distanceToSegmentSquared = (x, y, x1, y1, x2, y2) => {
    const dx = x2 - x1, dy = y2 - y1;
    const lengthSquared = dx * dx + dy * dy;
    const t = lengthSquared ? Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / lengthSquared)) : 0;
    const nearestX = x1 + t * dx, nearestY = y1 + t * dy;
    return (x - nearestX) ** 2 + (y - nearestY) ** 2;
  };

  const createProtectionMask = (width, height, opts) => {
    if (!opts.protectedRects && !opts.protectedPolygons && !opts.protectedLines) return null;
    let sizes = protectionMaskCache.get(opts);
    if (!sizes) {
      sizes = new Map();
      protectionMaskCache.set(opts, sizes);
    }
    const sizeKey = `${width}x${height}`;
    if (sizes.has(sizeKey)) return sizes.get(sizeKey);

    const mask = new Uint8Array(width * height);
    (opts.protectedRects || []).forEach(([x1, y1, x2, y2]) => {
      const left = Math.max(0, Math.floor(x1)), right = Math.min(width, Math.ceil(x2));
      const top = Math.max(0, Math.floor(y1)), bottom = Math.min(height, Math.ceil(y2));
      for (let y = top; y < bottom; y++) mask.fill(1, y * width + left, y * width + right);
    });
    (opts.protectedPolygons || []).forEach((points) => {
      const minX = Math.max(0, Math.floor(Math.min(...points.map(([x]) => x))));
      const maxX = Math.min(width, Math.ceil(Math.max(...points.map(([x]) => x))));
      const minY = Math.max(0, Math.floor(Math.min(...points.map(([, y]) => y))));
      const maxY = Math.min(height, Math.ceil(Math.max(...points.map(([, y]) => y))));
      for (let y = minY; y < maxY; y++) {
        for (let x = minX; x < maxX; x++) {
          if (pointInPolygon(x + 0.5, y + 0.5, points)) mask[y * width + x] = 1;
        }
      }
    });
    (opts.protectedLines || []).forEach(([x1, y1, x2, y2, thickness]) => {
      const radius = thickness / 2;
      const minX = Math.max(0, Math.floor(Math.min(x1, x2) - radius));
      const maxX = Math.min(width, Math.ceil(Math.max(x1, x2) + radius));
      const minY = Math.max(0, Math.floor(Math.min(y1, y2) - radius));
      const maxY = Math.min(height, Math.ceil(Math.max(y1, y2) + radius));
      for (let y = minY; y < maxY; y++) {
        for (let x = minX; x < maxX; x++) {
          if (distanceToSegmentSquared(x + 0.5, y + 0.5, x1, y1, x2, y2) <= radius * radius) mask[y * width + x] = 1;
        }
      }
    });
    sizes.set(sizeKey, mask);
    return mask;
  };

  const isPreservedByColorRegion = (x, y, r, g, b, regions) => regions.some((region) => {
    const [x1, y1, x2, y2] = region.bounds;
    if (x < x1 || x >= x2 || y < y1 || y >= y2) return false;
    const distance = Math.hypot(r - region.background[0], g - region.background[1], b - region.background[2]);
    return distance > region.distance;
  });

  // 이미지에서 대표(채도 높은) 색상 추출
  const detectHue = (img) => {
    const cacheKey = img.src;
    if (hueCache.has(cacheKey)) return hueCache.get(cacheKey);
    const cv = document.createElement('canvas');
    cv.width = img.width; cv.height = img.height;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0);
    let data;
    try { data = cx.getImageData(0, 0, cv.width, cv.height).data; }
    catch (e) {
      const r = { hue: 340, sat: 0.5, lightness: 0.5 };
      hueCache.set(cacheKey, r);
      return r;
    }
    const bins = new Array(36).fill(0);
    const hueSums = new Array(36).fill(0);
    const lightnessSums = new Array(36).fill(0);
    const cnts = new Array(36).fill(0);
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 40) continue;
      const c = rgbToHsl(data[i], data[i + 1], data[i + 2]);
      if (c.s < 0.22 || c.l < 0.12 || c.l > 0.94) continue;
      const b = Math.floor(c.h / 10) % 36;
      bins[b] += c.s;
      hueSums[b] += c.h * c.s;
      lightnessSums[b] += c.l * c.s;
      cnts[b]++;
    }
    let best = 0, bv = -1, total = 0;
    for (let b = 0; b < 36; b++) { total += cnts[b]; if (bins[b] > bv) { bv = bins[b]; best = b; } }
    const res = {
      hue: bins[best] > 0 ? hueSums[best] / bins[best] : best * 10 + 5,
      sat: cnts[best] > 0 ? Math.min(1, bins[best] / cnts[best]) : 0,
      lightness: bins[best] > 0 ? lightnessSums[best] / bins[best] : 0.5,
      count: total
    };
    hueCache.set(cacheKey, res);
    return res;
  };

  // src 이미지를 targetHex 색상 계열로 리컬러한 dataURL 반환 (캐시)
  const get = (src, targetHex, opts) => {
    opts = opts || {};
    if (!src) return Promise.resolve(src);
    if (!targetHex) return Promise.resolve(src);            // 빈 값 = 원본 유지
    if (opts.exclude) return Promise.resolve(src);          // 제외 파츠 = 원본 유지
    const tol = opts.tol || 180;
    const key = `${src}|${targetHex}|${tol}|${JSON.stringify(opts)}`;
    if (outCache.has(key)) return outCache.get(key);

    const p = loadImg(src).then((img) => {
      if (!img || !img.width) return src;
      const dom = detectHue(img);
      if (dom.sat < 0.12 || dom.count < 30) return src;     // 채도 낮음(검정 등) → 리컬러 무의미
      const t = hexToRgb(targetHex);
      const tc = rgbToHsl(t.r, t.g, t.b);

      const cv = document.createElement('canvas');
      cv.width = img.width; cv.height = img.height;
      const cx = cv.getContext('2d', { willReadFrequently: true });
      cx.clearRect(0, 0, cv.width, cv.height);
      cx.drawImage(img, 0, 0);
      let id;
      try { id = cx.getImageData(0, 0, cv.width, cv.height); }
      catch (e) { return src; }
      const d = id.data;
      const protectedMask = createProtectionMask(cv.width, cv.height, opts);
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 20) continue;
        const c = rgbToHsl(d[i], d[i + 1], d[i + 2]);
        if (c.s < 0.20 || c.l < 0.10 || c.l > 0.95) continue;     // 흰/검/회색 계열 보존
        if (hueDist(c.h, dom.hue) > tol) continue;                 // 다른 색(금색 등) 보존
        const pixelIndex = i / 4;
        const x = pixelIndex % cv.width, y = Math.floor(pixelIndex / cv.width);
        if (protectedMask && protectedMask[pixelIndex]) continue;
        if (opts.preserveColorRegions && isPreservedByColorRegion(x, y, d[i], d[i + 1], d[i + 2], opts.preserveColorRegions)) continue;
        const lightnessDelta = c.l - dom.lightness;
        let out;
        if (Math.abs(lightnessDelta) <= 0.035) {
          out = t;
        } else {
          const shiftedHue = (c.h + tc.h - dom.hue + 360) % 360;
          const shiftedSat = Math.max(0, Math.min(1, c.s + tc.s - dom.sat));
          const targetLightness = Math.max(0, Math.min(1, tc.l + lightnessDelta * 0.55));
          out = hslToRgb(shiftedHue, shiftedSat, targetLightness);
        }
        d[i] = out.r; d[i + 1] = out.g; d[i + 2] = out.b;
      }
      cx.putImageData(id, 0, 0);
      return cv.toDataURL('image/png');
    });
    outCache.set(key, p);
    return p;
  };

  return { get, loadImg, hexToRgb };
})();


