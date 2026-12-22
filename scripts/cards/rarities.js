/**
 * Rarity-specific front/back assets, recolor protection, and starter presets.
 */
const CardTypeModule = (() => {
  const powerProtectionSpecial = {
    protectedRects: [[580, 790, 730, 832], [660, 922, 720, 962]],
    protectedLines: [
      [510, 795, 798, 824, 8],
      [798, 824, 710, 1000, 8],
      [710, 1000, 510, 795, 8]
    ]
  };
  const pinkPowerProtection = {
    protectedRects: [[530, 770, 675, 815], [612, 918, 681, 968]],
    protectedLines: [
      [456, 778, 730, 833, 10],
      [730, 833, 664, 1008, 10],
      [664, 1008, 456, 778, 10]
    ]
  };
  const frontBaseRecolorOptions = {
    front_2star: {
      tol: 180,
      ...pinkPowerProtection,
      protectedPolygons: [
        [[635, 1062], [629, 1077], [600, 1067], [692, 1091], [663, 1122], [632, 1117], [619, 1153], [605, 1124], [570, 1130], [589, 1104]],
        [[656, 1039], [687, 1064], [729, 1052], [718, 1084], [758, 1118], [717, 1111], [701, 1156], [684, 1119], [646, 1104], [672, 1082]]
      ]
    },
    front_3star: {
      tol: 180,
      ...pinkPowerProtection,
      protectedPolygons: [
        [[583, 1070], [601, 1091], [627, 1081], [619, 1104], [633, 1128], [605, 1123], [590, 1155], [578, 1127], [542, 1134], [563, 1106]],
        [[632, 1054], [655, 1075], [684, 1064], [674, 1087], [697, 1118], [667, 1113], [651, 1151], [639, 1118], [609, 1110], [628, 1084]],
        [[676, 1029], [706, 1052], [746, 1043], [734, 1076], [769, 1112], [731, 1103], [713, 1155], [697, 1116], [663, 1103], [683, 1074]]
      ]
    },
    front_special: {
      tol: 180,
      ...powerProtectionSpecial,
      preserveColorRegions: [
        { bounds: [510, 905, 784, 1156], background: [240, 160, 0], distance: 45 },
        { bounds: [510, 945, 789, 1046], background: [240, 160, 0], distance: 45 }
        //{ bounds: [0, 1000, 185, 1186], background: [240, 160, 0], distance: 45 }
      ]
    }
  };

  const definitions = {
    '2': {
      frontSet: 'front_black',
      backVariant: 'blue',
      frontBase: 'front_2star',
      frontBaseRecolorOptions: frontBaseRecolorOptions.front_2star,
      preset: {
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
      }
    },
    '3': {
      frontSet: 'front_pink',
      backVariant: 'blue',
      frontBase: 'front_3star',
      frontBaseRecolorOptions: frontBaseRecolorOptions.front_3star,
      preset: {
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
      }
    },
    '4': {
      frontSet: 'front_yellow',
      backVariant: 'purple',
      frontBase: null,
      preset: {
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
      }
    },
    'SP': {
      frontSet: 'front_black',
      backVariant: 'purple',
      frontBase: 'front_special',
      frontBaseRecolorOptions: frontBaseRecolorOptions.front_special,
      preset: {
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
      }
    },
    'SIGN': {
      frontSet: 'front_yellow',
      backVariant: 'purple',
      frontBase: null,
      preset: {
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
    }
  };

  const getFrontBaseRecolorOptions = (base) => {
    const rarity = Object.keys(definitions).find((key) => definitions[key].frontBase === base);
    return rarity ? definitions[rarity].frontBaseRecolorOptions || {} : {};
  };

  return { definitions, getFrontBaseRecolorOptions };
})();
