/**
 * =========================================================================
 * [MODULE 6] ExportModule: 앞면·뒷면 PNG 다운로드
 * =========================================================================
 */
const ExportModule = (() => {
  const K = 800 / 280;          // 카드 좌표(280x408) → 파츠 원본 좌표(800x1166) 배율
  const CW = 800, CH = 1166;    // 출력 카드 1장 크기
  const SONG_IMAGE_WINDOW = {
    x: 1128 / 1664,
    y: 824 / 2426,
    width: (1613 - 1128) / 1664,
    height: (1313 - 824) / 2426,
    radius: 3
  };

  const loadImage = (src) => new Promise((resolve, reject) => {
    if (!src) { resolve(null); return; }
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error(`이미지를 불러오지 못했습니다: ${src}`));
    im.src = src;
  });

  const roundRect = (ctx, x, y, w, h, r) => {
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  const drawContain = (ctx, im, x, y, w, h) => {
    if (!im || !im.width) return;
    const r = Math.min(w / im.width, h / im.height);
    const dw = im.width * r, dh = im.height * r;
    ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  };

  const drawCover = (ctx, im, x, y, w, h, radius) => {
    if (!im || !im.width) return;
    const r = Math.max(w / im.width, h / im.height);
    const dw = im.width * r, dh = im.height * r;
    ctx.save();
    ctx.beginPath();
    roundRect(ctx, x, y, w, h, radius);
    ctx.clip();
    ctx.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    ctx.restore();
  };

  const drawRibbonText = (ctx, text, layout) => {
    const value = String(text || '').trim();
    if (!value) return;

    let fontSize = layout.fontSize;
    const setFont = () => {
      ctx.font = `900 ${fontSize}px 'Jua', 'Gulim', '굴림', sans-serif`;
    };
    setFont();
    let characters = Array.from(value);
    let widths = characters.map((character) => ctx.measureText(character).width);
    let totalWidth = widths.reduce((sum, width) => sum + width, 0);
    while (totalWidth > layout.width && fontSize > layout.minFontSize) {
      fontSize = Math.max(layout.minFontSize, fontSize - 0.5);
      setFont();
      widths = characters.map((character) => ctx.measureText(character).width);
      totalWidth = widths.reduce((sum, width) => sum + width, 0);
    }

    ctx.save();
    ctx.scale(K, K);
    ctx.translate(
      layout.x + layout.width / 2,
      layout.y + layout.height / 2
    );
    ctx.rotate(layout.angle * Math.PI / 180);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.5;
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(0, 0, 0, .7)';
    ctx.shadowBlur = 2;
    ctx.shadowOffsetY = 1;

    if (layout.curve) {
      let cursor = -totalWidth / 2;
      characters.forEach((character, index) => {
        const width = widths[index];
        const t = totalWidth ? (cursor + width / 2 + totalWidth / 2) / totalWidth : 0.5;
        const curveHeight = layout.curve * totalWidth;
        const yOffset = -4 * curveHeight * t * (1 - t);
        const tangent = Math.atan(4 * layout.curve * (2 * t - 1));
        ctx.save();
        ctx.translate(cursor + width / 2, yOffset);
        ctx.rotate(tangent);
        ctx.strokeText(character, 0, 0);
        ctx.fillText(character, 0, 0);
        ctx.restore();
        cursor += width;
      });
    } else {
      ctx.strokeText(value, 0, 0, layout.width);
      ctx.fillText(value, 0, 0, layout.width);
    }
    ctx.restore();
  };

  const drawBpNumber = (ctx, value, position, size) => {
    const text = String(value || '').trim();
    if (!text) return;
    const scale = (coordinate) => coordinate * K;

    const box = {
      x: position.x + size.width * 0.30,
      y: position.y + size.height * 0.31,
      width: size.width * 0.65,
      height: size.height * 0.31
    };
    let fontSize = Math.min(22, size.width * 0.2);
    ctx.save();
    ctx.font = `900 ${scale(fontSize)}px 'Black Han Sans', sans-serif`;
    while (ctx.measureText(text).width > scale(box.width) && fontSize > 8) {
      fontSize = Math.max(8, fontSize - 0.5);
      ctx.font = `900 ${scale(fontSize)}px 'Black Han Sans', sans-serif`;
    }

    const x = scale(box.x + box.width / 2);
    const y = scale(box.y + box.height / 2);
    const gradient = ctx.createLinearGradient(scale(box.x), y, scale(box.x + box.width), y);
    gradient.addColorStop(0, '#1fbb51');
    gradient.addColorStop(0.33, '#b47500');
    gradient.addColorStop(0.66, '#006286');
    gradient.addColorStop(1, '#2d00b4');

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(80, 20, 90, .45)';
    ctx.shadowBlur = scale(2);
    ctx.shadowOffsetY = scale(1);
    ctx.lineWidth = scale(3);
    ctx.strokeStyle = gradient;
    ctx.strokeText(text, x, y, scale(box.width));
    ctx.lineWidth = scale(1);
    ctx.strokeStyle = '#fff';
    ctx.strokeText(text, x, y, scale(box.width));
    ctx.fillStyle = '#fff';
    ctx.fillText(text, x, y, scale(box.width));
    ctx.restore();
  };

  const drawBackEditableText = (ctx) => {
    const card = document.getElementById('backCard');
    const cardRect = card.getBoundingClientRect();
    const scaleX = CW / cardRect.width;
    const scaleY = CH / cardRect.height;

    card.querySelectorAll('[contenteditable="true"]').forEach((element) => {
      const text = element.innerText.trim();
      if (!text) return;

      const rect = element.getBoundingClientRect();
      const style = window.getComputedStyle(element);
      const left = (rect.left - cardRect.left) * scaleX;
      const width = rect.width * scaleX;
      const align = style.justifyContent === 'center'
        ? 'center'
        : style.justifyContent === 'flex-end' || style.justifyContent === 'right'
          ? 'right'
          : 'left';

      ctx.save();
      ctx.font = `${style.fontWeight} ${parseFloat(style.fontSize) * scaleY}px ${style.fontFamily}`;
      ctx.fillStyle = style.color;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';

      const x = align === 'center' ? left + width / 2 : align === 'right' ? left + width : left;
      const y = (rect.top - cardRect.top + rect.height / 2) * scaleY;
      ctx.fillText(text, x, y, width);
      ctx.restore();
    });
  };

  const loadThemedImage = async (src, theme, options) => {
    const recoloredSrc = await RecolorModule.get(src, theme, options);
    return loadImage(recoloredSrc);
  };

  const downloadCanvas = (canvas, side, name) => {
    const safeName = String(name || 'card').replace(/[<>:"/\\|?*\u0000-\u001F]/g, '_').trim() || 'card';
    const link = document.createElement('a');
    link.download = `aipri_${side}_${safeName}_${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const downloadCard = async (side) => {
    const state = StateModule.getState();
    const frontBase = ConfigModule.getFrontBase(state.rarity);
    const frontParts = ConfigModule.getFrontParts(state.rarity);
    const backVar = ConfigModule.getBackVariant(state.rarity);

    const canvas = document.createElement('canvas');
    canvas.width = CW;
    canvas.height = CH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      window.alert('PNG 캔버스를 만들 수 없습니다.');
      return;
    }

    const P = state.positions, S = state.sizes;
    const px = (v) => v * K;
    const topY = 0;

    try {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, CW, CH);
      ctx.save();
      ctx.beginPath();
      roundRect(ctx, 0, 0, CW, CH, 34);
      ctx.clip();

      if (side === 'front') {
        const signMode = state.rarity === 'SIGN';
        const customEmblem = state.emblemMode === 'custom' && state.customEmblemImageSrc;
        const frontSources = signMode
          ? {
              frame: { src: frontParts.frame, recolor: true },
              stars: {
                src: frontParts.stars,
                recolor: true,
                exclude: true
              }
            }
          : frontBase
          ? {
              frame: {
                src: `card_parts/${frontBase}.png`,
                recolor: true,
                options: ConfigModule.getFrontBaseRecolorOptions(frontBase)
              }
            }
          : {
              frame: { src: frontParts.frame, recolor: true },
              nameRibbon: frontParts.nameRibbon
                ? { src: frontParts.nameRibbon, recolor: true }
                : null,
              codeBadge: frontParts.codeBadge
                ? { src: frontParts.codeBadge, recolor: true }
                : null,
              bpTriangle: frontParts.bpTriangle
                ? {
                    src: frontParts.bpTriangle,
                    recolor: true,
                    exclude: ConfigModule.RECOLOR_EXCLUDE_PARTS.has('bpTriangle')
                  }
                : null,
              emblem: {
                src: customEmblem
                  ? state.customEmblemImageSrc
                  : EmblemModule.getAssetPath(state.emblemVariant || EmblemModule.DEFAULT_VARIANT, state.rarity),
                recolor: !customEmblem,
                exclude: Boolean(customEmblem)
              },
              coordRibbon: frontParts.coordRibbon
                ? { src: frontParts.coordRibbon, recolor: true }
                : null,
              stars: frontParts.stars
                ? {
                    src: frontParts.stars,
                    recolor: true,
                    exclude: ConfigModule.RECOLOR_EXCLUDE_PARTS.has('stars')
                  }
                : null,
              specialLabel: frontParts.specialLabel
                ? { src: frontParts.specialLabel, recolor: true, exclude: true }
                : null,
              decoration: frontParts.decoration
                ? { src: frontParts.decoration, recolor: true }
                : null
            };
        const imageEntries = Object.entries(frontSources).filter(([, entry]) => entry && entry.src);
        const frontImages = Object.fromEntries(await Promise.all(imageEntries.map(async ([key, entry]) => {
          const image = entry.recolor
            ? await loadThemedImage(entry.src, state.frontTheme, entry.options || { exclude: entry.exclude })
            : await loadImage(entry.src);
          return [key, image];
        })));
        const frontChar = await loadImage(state.frontImageSrc);

        if (frontChar) {
          drawContain(ctx, frontChar, px(P.charImg.x), px(P.charImg.y), px(S.charImg.width), px(S.charImg.height));
        }
        if (frontImages.frame) ctx.drawImage(frontImages.frame, 0, topY, CW, CH);
        if (frontImages.decoration) ctx.drawImage(frontImages.decoration, 0, topY, CW, CH);

        if (!frontBase) {
          [['nameRibbon', 'nameRibbon'], ['codeBadge', 'codeBadge'], ['bpTriangle', 'bpBox'],
           ['emblem', 'brandBox'], ['coordRibbon', 'coordRibbon'], ['stars', 'starsBox'],
           ['specialLabel', 'specialLabel']].forEach(([imageKey, elementKey]) => {
            const image = frontImages[imageKey];
            const basePos = P[elementKey], baseSize = S[elementKey];
            const pos = signMode && elementKey === 'starsBox'
              ? { ...basePos, x: basePos.x - 42, y: basePos.y - 50 }
              : basePos;
            const size = signMode && elementKey === 'starsBox'
              ? { ...baseSize, width: baseSize.width + 50, height: baseSize.height + 30 }
              : baseSize;
            if (image && pos && size) {
              if (imageKey === 'specialLabel') {
                ctx.save();
                ctx.translate(px(pos.x + size.width / 2), topY + px(pos.y + size.height / 2));
                ctx.rotate(-16 * Math.PI / 180);
                ctx.drawImage(image, -px(size.width / 2), -px(size.height / 2), px(size.width), px(size.height));
                ctx.restore();
              } else if (imageKey === 'stars' || imageKey === 'bpTriangle') {
                drawContain(ctx, image, px(pos.x), topY + px(pos.y), px(size.width), px(size.height));
              } else {
                ctx.drawImage(image, px(pos.x), topY + px(pos.y), px(size.width), px(size.height));
              }
            }
          });
        }
        if (!signMode) {
          if (document.fonts && document.fonts.ready) await document.fonts.ready;
          drawRibbonText(ctx, state.name, ConfigModule.RIBBON_TEXT_LAYOUT.name);
          drawRibbonText(ctx, state.coord, ConfigModule.RIBBON_TEXT_LAYOUT.coord);
        }
        if (!signMode) {
          drawBpNumber(
            ctx,
            state.bp,
            P.bpBox || ConfigModule.ELEMENTS_META.bpBox.defaultPos,
            S.bpBox || ConfigModule.ELEMENTS_META.bpBox.defaultSize
          );
        }
      } else if (side === 'back') {
        const backImage = await loadImage(`card_parts/back_${backVar}.png`);
        const backChar = await loadImage(state.backImageSrc);
        const backSongImage = await loadImage(state.backSongImageSrc);
        const backFrontSrc = ['2', '3'].includes(state.rarity)
          ? 'card_parts/back_front_2,3star.png'
          : 'card_parts/back_front_star4.png';
        const backTheme = state.colorLink ? state.frontTheme : state.backTheme;
        const backFrontOverlay = await loadThemedImage(backFrontSrc, backTheme);
        const backLogoOverlay = state.backLogoVisible === false
          ? null
          : await loadThemedImage('card_parts/back_logo_2,3,4star.png', backTheme);
        ctx.drawImage(backImage, 0, topY, CW, CH);
        if (backSongImage) {
          drawCover(
            ctx,
            backSongImage,
            CW * SONG_IMAGE_WINDOW.x,
            CH * SONG_IMAGE_WINDOW.y,
            CW * SONG_IMAGE_WINDOW.width,
            CH * SONG_IMAGE_WINDOW.height,
            SONG_IMAGE_WINDOW.radius
          );
        }
        if (backChar) {
          drawContain(ctx, backChar, px(P.backChar.x), topY + px(P.backChar.y), px(S.backChar.width), px(S.backChar.height));
        }
        ctx.drawImage(backFrontOverlay, 0, topY, CW, CH);
        if (backLogoOverlay) ctx.drawImage(backLogoOverlay, 0, topY, CW, CH);
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        drawBackEditableText(ctx);
      } else {
        throw new Error(`알 수 없는 카드 면: ${side}`);
      }

      ctx.restore();
      downloadCanvas(canvas, side, state.name);
    } catch (error) {
      ctx.restore();
      console.error('카드 PNG 내보내기 실패:', error);
      window.alert(`PNG 내보내기에 실패했습니다.\n${error.message || error}`);
    }
  };

  const init = () => {
    document.getElementById('btnExportFront').onclick = () => downloadCard('front');
    document.getElementById('btnExportBack').onclick = () => downloadCard('back');
  };

  return { init };
})();

