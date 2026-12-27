/**
 * =========================================================================
 * [MODULE 1] ConfigModule: 상수, 기본 3색 컬러표, 등급별 프리셋 및 초기 좌표 정의
 * =========================================================================
 */
const ConfigModule = (() => {
  const BASE_COLORS = [
    { id: 'blue', name: '파랑 (Blue)', hex: '#0095E8' },
    { id: 'yellow', name: '노랑 (Yellow)', hex: '#FFB800' },
    { id: 'pink', name: '핑크 (Pink)', hex: '#F04E8A' }
  ];
  const BACK_SONG_IMAGE_WINDOW = {
    x: 1128 / 1664,
    y: 824 / 2426,
    width: (1613 - 1128) / 1664,
    height: (1313 - 824) / 2426,
    radius: 3
  };

  // 카드 로컬 픽셀 좌표 (실제 카드 280x408 기준). 파츠 원본(800x1166)의 동일 비율 위치에 배치.
  // scaleX = 280/800 = 0.35, scaleY = 408/1166 = 0.3499
  const ELEMENTS_META = {
    charImg: { label: '앞면 캐릭터 사진', defaultPos: { x: 4, y: 4 }, defaultSize: { width: 272, height: 400 } },
    nameRibbon: { label: '캐릭터 이름 리본', defaultPos: { x: 0, y: 0 }, defaultSize: { width: 142, height: 98 } },
    codeBadge: { label: '카드 코드 배지', defaultPos: { x: 220, y: 2 }, defaultSize: { width: 60, height: 26 } },
    bpBox: { label: 'POWER 삼각형', defaultPos: { x: 155, y: 253 }, defaultSize: { width: 125, height: 105 } },
    brandBox: { label: '브랜드 엠블럼', defaultPos: { x: 0, y: 331 }, defaultSize: { width: 70, height: 75 } },
    coordRibbon: { label: '코디 이름 리본', defaultPos: { x: 46, y: 310 }, defaultSize: { width: 260, height: 107 } },
    starsBox: { label: '등급 별', defaultPos: { x: 171, y: 337 }, defaultSize: { width: 117, height: 75 } },
    specialLabel: { label: 'SPECIAL 글자', defaultPos: { x: 180, y: 360 }, defaultSize: { width: 100, height: 28 }, rotation: -16 },
    backChar: { label: '뒷면 캐릭터 사진', defaultPos: { x: 0, y: 40 }, defaultSize: { width: 172, height: 364 } }
  };

  // 사용자가 이동/편집할 수 있는 요소 (앞면·뒷면 캐릭터 사진만)
  // → 나머지 기본 틀 파츠(리본·배지·엠블럼·별·프레임)는 전부 고정
  const MOVABLE_ELEMENTS = new Set(['charImg', 'backChar']);

  const RIBBON_TEXT_LAYOUT = {
    name: { x: -12, y: 8, width: 104, height: 22, angle: -30, fontSize: 14, minFontSize: 7 },
    coord: { x: 88, y: 355, width: 142, height: 24, angle: -13, curve: -0.03, fontSize: 15, minFontSize: 7 }
  };
  // 앞면 파츠 접미사 → 프레임 파일 매핑
  const FRONT_PART_FILES = {
    frame: 'frame',
    nameRibbon: 'nameRibbon',
    codeBadge: 'codeBadge',
    bpTriangle: 'bpTriangle',
    emblem: 'emblem',
    coordRibbon: 'coordRibbon',
    stars: 'stars'
  };
  // POWER 삼각형과 등급 별은 원래 색을 유지한다.
  const RECOLOR_EXCLUDE_PARTS = new Set(['bpTriangle', 'stars']);
  const getElementLayout = (rarity, key, position, size) => {
    const meta = ELEMENTS_META[key];
    if (!meta) return { position, size };

    const resolvedPosition = position || meta.defaultPos;
    const resolvedSize = size || meta.defaultSize;
    if (rarity === 'SIGN' && key === 'starsBox') {
      return {
        position: { ...resolvedPosition, x: resolvedPosition.x - 25, y: resolvedPosition.y - 50 },
        size: { ...resolvedSize, width: resolvedSize.width + 30, height: resolvedSize.height + 30 }
      };
    }
    return { position: resolvedPosition, size: resolvedSize };
  };

  const RARITY_PRESETS = {};
  Object.keys(CardTypeModule.definitions).forEach((rarity) => {
    RARITY_PRESETS[rarity] = CardTypeModule.definitions[rarity].preset;
  });

  const getRarity = (rarity) => CardTypeModule.definitions[rarity] || null;
  const getFrontSet = (rarity) => {
    const card = getRarity(rarity);
    return card ? card.frontSet : 'front_pink';
  };
  const getBackVariant = (rarity) => {
    const card = getRarity(rarity);
    return card ? card.backVariant : 'blue';
  };
  const getFrontBase = (rarity) => {
    const card = getRarity(rarity);
    return card ? card.frontBase : null;
  };
  const getFrontParts = (rarity) => CardTypeModule.getFrontParts(rarity);
  const getFrontBaseRecolorOptions = (base) => CardTypeModule.getFrontBaseRecolorOptions(base);

  return { BASE_COLORS, BACK_SONG_IMAGE_WINDOW, ELEMENTS_META, MOVABLE_ELEMENTS, RARITY_PRESETS, FRONT_PART_FILES, RIBBON_TEXT_LAYOUT, getFrontSet, getBackVariant, getFrontBase, getFrontParts, getFrontBaseRecolorOptions, getElementLayout, RECOLOR_EXCLUDE_PARTS };
})();

