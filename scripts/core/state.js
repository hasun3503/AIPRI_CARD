/**
 * =========================================================================
 * [MODULE 2] StateModule: 중앙 상태 관리 (옵저버 패턴으로 UI 동기화)
 * =========================================================================
 */
const StateModule = (() => {
  const listeners = [];

  const getDefaultState = () => {
    const p = ConfigModule.RARITY_PRESETS['4'];
    const positions = {};
    const sizes = {};
    const elementColors = {};
    Object.keys(ConfigModule.ELEMENTS_META).forEach(key => {
      positions[key] = { ...ConfigModule.ELEMENTS_META[key].defaultPos };
      sizes[key] = { ...ConfigModule.ELEMENTS_META[key].defaultSize };
      elementColors[key] = '';
    });

    return {
      activeTab: 'color',
      selectedElement: 'charImg',
      zoom: 1.0,
      cardScale: 1.0,
      rarity: p.rarity,
      frontTheme: '',
      backTheme: '',
      colorLink: true,
      backLogoVisible: true,
      backLogoRecolor: true,
      emblemMode: 'builtin',
      emblemVariant: EmblemModule.DEFAULT_VARIANT,
      customEmblemImageSrc: '',
      starsText: p.starsText,
      code: p.code,
      name: p.name,
      coord: p.coord,
      bp: p.bp,
      brandName: p.brandName,
      brandIcon: p.brandIcon,
      song: p.song,
      ribbonTextStyles: {
        name: {
          fontSize: ConfigModule.RIBBON_TEXT_LAYOUT.name.fontSize,
          angle: ConfigModule.RIBBON_TEXT_LAYOUT.name.angle,
          curve: ConfigModule.RIBBON_TEXT_LAYOUT.name.curve
        },
        coord: {
          fontSize: ConfigModule.RIBBON_TEXT_LAYOUT.coord.fontSize,
          angle: ConfigModule.RIBBON_TEXT_LAYOUT.coord.angle,
          curve: ConfigModule.RIBBON_TEXT_LAYOUT.coord.curve
        }
      },
      frontImageSrc: '',
      backImageSrc: '',
      backSongImageSrc: '',
      backSongWindow: { ...ConfigModule.BACK_SONG_IMAGE_WINDOW },
      elementColors,
      positions,
      sizes
    };
  };

  let state = getDefaultState();

  const subscribe = (fn) => listeners.push(fn);
  const notify = () => listeners.forEach(fn => fn(state));

  const getState = () => state;

  const setState = (patch) => {
    state = { ...state, ...patch };
    notify();
  };

  // 앞면 배경의 테마 색을 지정한다.
  const setTheme = (side, hex) => {
    if (side !== 'front' && side !== 'back') return;
    let value = String(hex || '').trim().replace(/^#/, '');
    if (value.length === 3 && /^[0-9a-f]{3}$/i.test(value)) value = value.split('').map((c) => c + c).join('');
    if (value && !/^[0-9a-f]{6}$/i.test(value)) {
      window.alert('색상 코드는 #RGB 또는 #RRGGBB 형식으로 입력해 주세요.');
      return;
    }
    const theme = value ? `#${value.toUpperCase()}` : '';
    if (state.colorLink) {
      setState({ frontTheme: theme, backTheme: theme });
    } else {
      setState(side === 'front' ? { frontTheme: theme } : { backTheme: theme });
    }
  };

  const setColorLink = (enabled) => {
    const colorLink = Boolean(enabled);
    setState(colorLink
      ? { colorLink, backTheme: state.frontTheme }
      : { colorLink });
  };

  const updatePosition = (elKey, x, y) => {
    state.positions = { ...state.positions, [elKey]: { x, y } };
    notify();
  };

  const updateElementSize = (elKey, dimension, value) => {
    state.sizes = {
      ...state.sizes,
      [elKey]: { ...state.sizes[elKey], [dimension]: value }
    };
    notify();
  };

  const updateBackSongWindow = (property, value) => {
    if (!['x', 'y', 'width', 'height'].includes(property)) return;
    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) return;
    const min = property === 'width' || property === 'height' ? 0.01 : 0;
    const max = 1;
    state.backSongWindow = {
      ...(state.backSongWindow || ConfigModule.BACK_SONG_IMAGE_WINDOW),
      [property]: Math.min(max, Math.max(min, numericValue))
    };
    notify();
  };

  const updateBackSongWindowPosition = (x, y) => {
    const current = state.backSongWindow || ConfigModule.BACK_SONG_IMAGE_WINDOW;
    state.backSongWindow = {
      ...current,
      x: Math.min(1, Math.max(0, x)),
      y: Math.min(1, Math.max(0, y))
    };
    notify();
  };

  const updateRibbonTextStyle = (key, property, value) => {
    if (!['name', 'coord'].includes(key) ||
      !['fontSize', 'angle', 'curve'].includes(property)) return;
    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) return;
    const limits = {
      fontSize: [6, 40],
      angle: [-180, 180],
      curve: [-0.15, 0.15]
    };
    const [min, max] = limits[property];
    const normalizedValue = Math.min(max, Math.max(min, numericValue));
    const currentStyle = state.ribbonTextStyles?.[key] ||
      ConfigModule.RIBBON_TEXT_LAYOUT[key];
    state.ribbonTextStyles = {
      ...state.ribbonTextStyles,
      [key]: {
        ...currentStyle,
        [property]: normalizedValue
      }
    };
    notify();
  };

  const updateElementColor = (elKey, color) => {
    state.elementColors = { ...state.elementColors, [elKey]: color };
    notify();
  };

  const resetPositions = () => {
    Object.keys(ConfigModule.ELEMENTS_META).forEach(key => {
      state.positions[key] = { ...ConfigModule.ELEMENTS_META[key].defaultPos };
    });
    notify();
  };

  const applyRarityPreset = (rarityKey) => {
    const p = ConfigModule.RARITY_PRESETS[rarityKey];
    if (!p) return;
    setState({
      rarity: p.rarity,
      starsText: p.starsText,
      code: p.code,
      name: p.name,
      coord: p.coord,
      bp: p.bp,
      brandName: p.brandName,
      brandIcon: p.brandIcon,
      song: p.song
    });
  };

  const resetAll = () => {
    state = getDefaultState();
    notify();
  };

  return { subscribe, getState, setState, setTheme, setColorLink, updatePosition, updateElementSize, updateBackSongWindow, updateBackSongWindowPosition, updateRibbonTextStyle, updateElementColor, resetPositions, applyRarityPreset, resetAll };
})();

