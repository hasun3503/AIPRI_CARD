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
  const frontBaseRecolorOptions = {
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
      frontParts: {
        frame: 'star2_background.png',
        decoration: 'star2,3_backgound.png',
        bpTriangle: 'star2,3_front_bp_triangle.png',
        stars: 'star2.png'
      },
      backVariant: 'blue',
      frontBase: null,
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
      frontParts: {
        frame: 'front_yellow_frame.png',
        decoration: 'star2,3_backgound.png',
        bpTriangle: 'star2,3_front_bp_triangle.png',
        stars: 'star3.png'
      },
      backVariant: 'blue',
      frontBase: null,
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
      frontParts: {
        frame: 'front_yellow_frame.png',
        nameRibbon: 'front_yellow_nameRibbon.png',
        codeBadge: 'front_yellow_codeBadge.png',
        bpTriangle: 'front_yellow_bpTriangle.png',
        coordRibbon: 'front_yellow_coordRibbon.png',
        stars: 'star4.png'
      },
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
      frontParts: {
        frame: 'front_yellow_frame.png',
        decoration: 'star2,3_backgound.png',
        bpTriangle: 'star2,3_front_bp_triangle.png',
        specialLabel: 'special_stars.png'
      },
      backVariant: 'purple',
      frontBase: null,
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
      frontParts: {
        frame: 'front_yellow_frame.png',
        stars: 'star4.png'
      },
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

  const getFrontParts = (rarity) => {
    const card = definitions[rarity];
    if (!card || !card.frontParts) return {};
    return Object.fromEntries(Object.entries(card.frontParts)
      .map(([part, image]) => [part, image ? `card_parts/${image}` : null]));
  };

  return { definitions, getFrontBaseRecolorOptions, getFrontParts };
})();
