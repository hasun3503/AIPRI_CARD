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

  // 카드 로컬 픽셀 좌표 (실제 카드 280x408 기준). 파츠 원본(800x1166)의 동일 비율 위치에 배치.
  // scaleX = 280/800 = 0.35, scaleY = 408/1166 = 0.3499
  const ELEMENTS_META = {
    charImg: { label: '앞면 캐릭터 사진', defaultPos: { x: 4, y: 4 }, defaultSize: { width: 272, height: 400 } },
    nameRibbon: { label: '캐릭터 이름 리본', defaultPos: { x: 0, y: 0 }, defaultSize: { width: 98, height: 88 } },
    codeBadge: { label: '카드 코드 배지', defaultPos: { x: 220, y: 2 }, defaultSize: { width: 60, height: 26 } },
    bpBox: { label: 'POWER 삼각형', defaultPos: { x: 155, y: 253 }, defaultSize: { width: 125, height: 105 } },
    brandBox: { label: '브랜드 엠블럼', defaultPos: { x: 0, y: 331 }, defaultSize: { width: 70, height: 75 } },
    coordRibbon: { label: '코디 이름 리본', defaultPos: { x: 46, y: 311 }, defaultSize: { width: 260, height: 90 } },
    starsBox: { label: '등급 별', defaultPos: { x: 151, y: 337 }, defaultSize: { width: 137, height: 75 } },
    backChar: { label: '뒷면 캐릭터 사진', defaultPos: { x: 0, y: 40 }, defaultSize: { width: 172, height: 364 } }
  };

  // 사용자가 이동/편집할 수 있는 요소 (앞면·뒷면 캐릭터 사진만)
  // → 나머지 기본 틀 파츠(리본·배지·엠블럼·별·프레임)는 전부 고정
  const MOVABLE_ELEMENTS = new Set(['charImg', 'backChar']);

  // 등급별 앞면 파츠 세트 (card_parts/<set>_<part>.png)
  const RARITY_FRONT_SET = { '2': 'front_black', '3': 'front_pink', '4': 'front_yellow', 'SP': 'front_black', 'SIGN': 'front_yellow' };
  // 등급별 뒷면 배경 (card_parts/back_<variant>.png)
  const RARITY_BACK_VARIANT = { '2': 'blue', '3': 'blue', '4': 'purple', 'SP': 'purple', 'SIGN': 'purple' };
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
  // 등급별 "완성된 앞면 이미지" (card_parts/<base>.png).
  // 지정된 등급은 파츠 조합 대신 이 한 장을 앞면 전체로 사용한다.
  // SP 전용 이미지는 SPECIAL 글씨까지 포함하므로 별도 글씨 레이어를 덧씌우지 않는다.
  const RARITY_FRONT_BASE = { '2': 'front_2star', '3': 'front_3star', 'SP': 'front_special' };
  const getFrontSet = (rarity) => RARITY_FRONT_SET[rarity] || 'front_pink';
  const getBackVariant = (rarity) => RARITY_BACK_VARIANT[rarity] || 'blue';
  const getFrontBase = (rarity) => RARITY_FRONT_BASE[rarity] || null;

  const powerProtection = {
    protectedRects: [[580, 790, 730, 832], [660, 922, 720, 962]],
    protectedLines: [
      [510, 795, 798, 824, 8],
      [798, 824, 710, 1000, 8],
      [710, 1000, 510, 795, 8]
    ]
  };
  const frontBaseRecolorOptions = {
    front_2star: {
      tol: 180,
      ...powerProtection,
      protectedPolygons: [
        [[635, 1062], [629, 1077], [600, 1067], [692, 1091], [663, 1122], [632, 1117], [619, 1153], [605, 1124], [570, 1130], [589, 1104]],
        [[656, 1039], [687, 1064], [729, 1052], [718, 1084], [758, 1118], [717, 1111], [701, 1156], [684, 1119], [646, 1104], [672, 1082]]
      ]
    },
    front_3star: {
      tol: 180,
      ...powerProtection,
      protectedPolygons: [
        [[583, 1070], [601, 1091], [627, 1081], [619, 1104], [633, 1128], [605, 1123], [590, 1155], [578, 1127], [542, 1134], [563, 1106]],
        [[632, 1054], [655, 1075], [684, 1064], [674, 1087], [697, 1118], [667, 1113], [651, 1151], [639, 1118], [609, 1110], [628, 1084]],
        [[676, 1029], [706, 1052], [746, 1043], [734, 1076], [769, 1112], [731, 1103], [713, 1155], [697, 1116], [663, 1103], [683, 1074]]
      ]
    },
    front_special: {
      tol: 180,
      ...powerProtection,
      preserveColorRegions: [
        { bounds: [510, 1005, 814, 1166], background: [240, 160, 0], distance: 45 },
        //{ bounds: [0, 1000, 185, 1186], background: [240, 160, 0], distance: 45 }
      ]
    }
  };
  const getFrontBaseRecolorOptions = (base) => frontBaseRecolorOptions[base] || {};

  // POWER 삼각형과 등급 별은 원래 색을 유지한다.
  const RECOLOR_EXCLUDE_PARTS = new Set(['bpTriangle', 'stars']);

  // 2성, 3성, 4성, SPECIAL 기본 프리셋 데이터
  const RARITY_PRESETS = {
    '2': {
      rarity: '2',
      starsText: '★★',
      code: 'APR3-051',
      name: '태리',
      coord: '러블리 아이돌 오렌지 레드',
      bp: '810',
      brandName: 'NEON',
      brandIcon: '🎀',
      song: '두근두근 스테이지',
      themeColor: '#0095E8'
    },
    '3': {
      rarity: '3',
      starsText: '★★★',
      code: 'APR3-033',
      name: '세빈',
      coord: '고저스 비즈 레드',
      bp: '980',
      brandName: 'JEWEL',
      brandIcon: '💎',
      song: '샤이닝 루비',
      themeColor: '#F04E8A'
    },
    '4': {
      rarity: '4',
      starsText: '★★★★',
      code: 'APR3-001',
      name: '소라',
      coord: '애니멀 스타리 네온 푸들 핑크',
      bp: '1150',
      brandName: 'ANIMAL',
      brandIcon: '🐾',
      song: '스타 비트',
      themeColor: '#FFB800'
    },
    'SP': {
      rarity: 'SP',
      starsText: 'SPECIAL',
      code: 'SP-001',
      name: '치이',
      coord: '메리 벨 리본',
      bp: '1004',
      brandName: 'NEON',
      brandIcon: '🔔',
      song: '홀리 나이트',
      themeColor: '#FFB800'
    },
    'SIGN': {
      rarity: 'SIGN',
      starsText: '★★★★',
      code: 'APR3-001',
      name: '소라',
      coord: '애니멀 스타리 네온 푸들 핑크',
      bp: '1150',
      brandName: 'ANIMAL',
      brandIcon: '🐾',
      song: '스타 비트',
      themeColor: '#FFB800'
    }
  };

  return { BASE_COLORS, ELEMENTS_META, MOVABLE_ELEMENTS, RARITY_PRESETS, FRONT_PART_FILES, RIBBON_TEXT_LAYOUT, getFrontSet, getBackVariant, getFrontBase, getFrontBaseRecolorOptions, RECOLOR_EXCLUDE_PARTS };
})();

