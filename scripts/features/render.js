/**
 * =========================================================================
 * [MODULE 4] CanvasRenderModule: 상태(State) 기반 카드 앞면/뒷면/하단 패널 렌더링
 * =========================================================================
 */
const CanvasRenderModule = (() => {
  let renderToken = 0;   // 비동기 리컬러 결과가 뒤늦게 덮어쓰지 않도록 하는 토큰
  const ribbonMeasureContext = document.createElement('canvas').getContext('2d');
  const ribbonFont = (fontSize, rarity) => rarity === '4'
    ? `900 ${fontSize}px "Montserrat", "Noto Sans KR", "Noto Sans JP", sans-serif`
    : `900 ${fontSize}px 'Jua', 'Gulim', '굴림', sans-serif`;
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);

  const getRibbonMetrics = (text, layout, rarity) => {
    const characters = Array.from(text);
    let fontSize = layout.fontSize;
    let widths = [];
    let totalWidth = 0;
    const measure = () => {
      ribbonMeasureContext.font = ribbonFont(fontSize, rarity);
      ribbonMeasureContext.letterSpacing = '2px';
      widths = characters.map((character) => ribbonMeasureContext.measureText(character).width);
      totalWidth = widths.reduce((sum, width) => sum + width, 0);
    };
    measure();
    while (totalWidth > layout.width && fontSize > layout.minFontSize) {
      fontSize = Math.max(layout.minFontSize, fontSize - 0.5);
      measure();
    }
    return { characters, fontSize, widths, totalWidth };
  };

  const applyElementColors = (state) => {
    document.documentElement.style.setProperty('--card-theme', state.frontTheme || '#F04E8A');
  };

  const setRibbonText = (element, text, layout, rarity, position, textStyle) => {
    const value = String(text || '');
    const effectiveLayout = { ...layout, ...textStyle };
    const align = layout.align || 'center';
    const textPosition = position || { x: layout.x, y: layout.y };
    element.dataset.text = value;
    element.style.left = `${textPosition.x}px`;
    element.style.top = `${textPosition.y}px`;
    element.style.width = `${layout.width}px`;
    element.style.height = `${layout.height}px`;
    element.style.padding = '0';
    element.style.letterSpacing = '1px';
    element.style.justifyContent = align === 'right'
      ? 'flex-end'
      : align === 'left'
        ? 'flex-start'
        : 'center';
    element.style.textAlign = align;
    element.style.transform = `rotate(${effectiveLayout.angle}deg) scaleY(1.12)`;
    const isStar4 = rarity === '4';
    element.style.color = isStar4 ? '#FFEC47' : '#FFFFFF';
    element.style.webkitTextStroke = isStar4 ? '3.5px #FFFFFF' : '';
    element.style.paintOrder = isStar4 ? 'stroke fill' : '';
    element.style.textShadow = isStar4
      ? '1px 2px 1px rgba(80, 45, 0, .55), 0 0 1px rgba(255, 255, 255, .9)'
      : '';

    const renderText = () => {
      const currentText = element.dataset.text || '';
      if (effectiveLayout.curve) {
        element.replaceChildren();
        const { characters, fontSize, widths, totalWidth } = getRibbonMetrics(currentText, effectiveLayout, rarity);
        element.style.fontSize = `${fontSize}px`;
        let cursor = 0;
        const startX = align === 'right'
          ? layout.width - totalWidth
          : align === 'left'
            ? 0
            : (layout.width - totalWidth) / 2;
        characters.forEach((character, index) => {
          const width = widths[index];
          const t = totalWidth ? (cursor + width / 2) / totalWidth : 0.5;
          const curveHeight = effectiveLayout.curve * totalWidth;
          const yOffset = -4 * curveHeight * t * (1 - t);
          const tangent = Math.atan(4 * effectiveLayout.curve * (2 * t - 1)) * 180 / Math.PI;
          const span = document.createElement('span');
          span.className = 'ribbon-text-char';
          span.textContent = character;
          span.style.left = `${startX + cursor}px`;
          span.style.width = `${width}px`;
          span.style.transform = `translateY(${yOffset}px) rotate(${tangent}deg)`;
          element.appendChild(span);
          cursor += width;
        });
        return;
      }
      element.textContent = currentText;
      let fontSize = effectiveLayout.fontSize;
      element.style.fontSize = `${fontSize}px`;
      while (element.scrollWidth > element.clientWidth && fontSize > layout.minFontSize) {
        fontSize = Math.max(layout.minFontSize, fontSize - 0.5);
        element.style.fontSize = `${fontSize}px`;
      }
    };
    renderText();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(renderText);
  };

  const setBpNumber = (element, value, position, size, rarity) => {
    element.style.left = `${position.x + size.width * 0.30}px`;
    element.style.top = `${position.y + size.height * 0.31}px`;
    element.style.width = `${size.width * 0.65}px`;
    element.style.height = `${size.height * 0.31}px`;

    const renderText = () => {
      const svg = BpNumberModule.createSvg(value, element.clientWidth, element.clientHeight, rarity);
      element.innerHTML = svg ? svg.svg : '';
    };
    renderText();
  };

  const renderCard = (state) => {
    applyElementColors(state);
    renderToken += 1;
    const myToken = renderToken;
    const setImg = (id, url) => {
      const im = document.getElementById(id);
      if (im && myToken === renderToken) im.src = url;
    };

    // 줌 및 카드 크기 적용
    const stage = document.getElementById('cardsStage');
    stage.style.transform = `scale(${state.zoom * state.cardScale})`;
    document.getElementById('zoomLabel').textContent = `${Math.round(state.zoom * 100)}%`;

    // 선택된 요소 배지 표시
    const meta = ConfigModule.ELEMENTS_META[state.selectedElement];
    document.getElementById('selectedBadge').textContent =
      `선택 요소: ${state.selectedElement === 'backSong' ? '뒷면 SONG 이미지' : meta ? meta.label : '없음'}`;

    // 드래그 요소 선택 하이라이트 및 좌표 동기화
    const signMode = state.rarity === 'SIGN';
    Object.keys(ConfigModule.ELEMENTS_META).forEach(key => {
      const el = document.getElementById(`el-${key}`);
      if (!el) return;
      el.classList.toggle('selected-el', state.selectedElement === key);
      const { position: pos, size } = ConfigModule.getElementLayout(
        key,
        state.positions[key],
        state.sizes[key]
      );
      if (pos) {
        el.style.left = `${pos.x}px`;
        el.style.top = `${pos.y}px`;
        el.style.right = 'auto';
        el.style.bottom = 'auto';
      }
      if (size) {
        el.style.width = `${size.width}px`;
        el.style.height = `${size.height}px`;
      }
      const rotation = ConfigModule.ELEMENTS_META[key].rotation;
      el.style.transform = rotation === undefined ? '' : `rotate(${rotation}deg)`;
      el.style.setProperty('--element-color', state.elementColors[key] || 'var(--card-theme)');
    });

    const frontImage = document.getElementById('previewCharImg');
    const backImage = document.getElementById('backCharImg');
    const backSongImage = document.getElementById('backSongImage');
    const songWindow = state.backSongWindow || ConfigModule.BACK_SONG_IMAGE_WINDOW;
    backSongImage.style.left = `${songWindow.x * 100}%`;
    backSongImage.style.top = `${songWindow.y * 100}%`;
    backSongImage.style.width = `${songWindow.width * 100}%`;
    backSongImage.style.height = `${songWindow.height * 100}%`;
    frontImage.src = state.frontImageSrc || '';
    backImage.src = state.backImageSrc || '';
    backSongImage.src = state.backSongImageSrc || '';
    backSongImage.hidden = !state.backSongImageSrc;
    backSongImage.classList.toggle('selected-el', state.selectedElement === 'backSong');
    document.getElementById('el-charImg').classList.toggle('has-image', Boolean(state.frontImageSrc));
    document.getElementById('el-backChar').classList.toggle('has-image', Boolean(state.backImageSrc));
    const nameTextElement = document.getElementById('frontNameRibbonText');
    const coordTextElement = document.getElementById('frontCoordRibbonText');
    setRibbonText(
      nameTextElement,
      state.name,
      ConfigModule.RIBBON_TEXT_LAYOUT.name,
      state.rarity,
      state.positions.nameText || ConfigModule.ELEMENTS_META.nameText.defaultPos,
      state.ribbonTextStyles?.name
    );
    setRibbonText(
      coordTextElement,
      state.coord,
      ConfigModule.RIBBON_TEXT_LAYOUT.coord,
      state.rarity,
      state.positions.coordText || ConfigModule.ELEMENTS_META.coordText.defaultPos,
      state.ribbonTextStyles?.coord
    );
    nameTextElement.classList.toggle('selected-el', state.selectedElement === 'nameText');
    coordTextElement.classList.toggle('selected-el', state.selectedElement === 'coordText');
    setBpNumber(
      document.getElementById('bpNumberText'),
      state.bp,
      state.positions.bpBox || ConfigModule.ELEMENTS_META.bpBox.defaultPos,
      state.sizes.bpBox || ConfigModule.ELEMENTS_META.bpBox.defaultSize,
      state.rarity
    );

    // ---------------- 앞면 ----------------
    // 이미지를 "틀(template)"로 두고, 선택한 테마 색(RGB)으로 색만 실시간 치환한다.
    const frontTheme = state.frontTheme;
    document.getElementById('frontCard').classList.toggle('sign-mode', signMode);

    // 등급별 앞면은 프레임과 각 파츠를 레이어별로 렌더링한다.
    const frontBase = ConfigModule.getFrontBase(state.rarity);
    const frontCard = document.getElementById('frontCard');
    const frontParts = ConfigModule.getFrontParts(state.rarity);
    frontCard.classList.toggle('show-frontbase', Boolean(frontBase));
    frontCard.classList.toggle('show-star23-parts', ['2', '3'].includes(state.rarity));
    const decorationOverlay = document.getElementById('frontDecorationOverlay');
    decorationOverlay.hidden = !frontParts.decoration || Boolean(frontBase) || signMode;
    if (frontParts.decoration && !frontBase && !signMode) {
      RecolorModule.get(frontParts.decoration, frontTheme)
        .then((url) => setImg('frontDecorationOverlay', url));
    }

    if (frontBase) {
      // 합쳐진 앞면은 보호 마스크로 POWER·별·로고 색을 보존한다.
      const src = `card_parts/${frontBase}.png`;
      RecolorModule.get(src, frontTheme, ConfigModule.getFrontBaseRecolorOptions(frontBase))
        .then((url) => setImg('frontFrameImg', url));
    } else {
      // 등급별 배경과 파츠를 레이어별로 렌더링한다.
      const customEmblem = state.emblemMode === 'custom' && state.customEmblemImageSrc;
      const emblemVariant = state.emblemVariant || EmblemModule.DEFAULT_VARIANT;
      const recolorEmblem = !customEmblem && EmblemModule.shouldRecolor(emblemVariant);
      const partFileMap = {
        frontFrameImg: 'frame',
        'partImg-nameRibbon': 'nameRibbon',
        'partImg-codeBadge': 'codeBadge',
        'partImg-bpBox': 'bpTriangle',
        'partImg-brandBox': 'emblem',
        'partImg-coordRibbon': 'coordRibbon',
        'partImg-starsBox': 'stars',
        'partImg-specialLabel': 'specialLabel'
      };
      Object.entries(partFileMap).forEach(([id, suffix]) => {
        const src = id === 'partImg-brandBox'
          ? customEmblem
            ? state.customEmblemImageSrc
            : EmblemModule.getAssetPath(state.emblemVariant || EmblemModule.DEFAULT_VARIANT, state.rarity)
          : frontParts[suffix];
        const image = document.getElementById(id);
        image.hidden = !src;
        if (!src) return;
        const exclude = suffix === 'specialLabel' ||
          (id === 'partImg-brandBox' && Boolean(customEmblem)) ||
          ConfigModule.RECOLOR_EXCLUDE_PARTS.has(suffix);
        if (id === 'partImg-brandBox') {
          document.getElementById(id).alt = customEmblem
            ? '사용자 엠블럼'
            : `${EmblemModule.getLabel(emblemVariant)} 엠블럼`;
        }
        if (id === 'partImg-brandBox' && !recolorEmblem) {
          setImg(id, src);
        } else {
          RecolorModule.get(src, frontTheme, { exclude }).then((url) => setImg(id, url));
        }
      });
    }

    // ---------------- 뒷면 ----------------
    const backSrc = `card_parts/back_${ConfigModule.getBackVariant(state.rarity)}.png`;
    setImg('backBgImg', backSrc);
    const backFrontSrc = ['2', '3'].includes(state.rarity)
      ? 'card_parts/back_front_2,3star.png'
      : 'card_parts/back_front_star4.png';
    const backTheme = state.colorLink ? state.frontTheme : state.backTheme;
    RecolorModule.get(backFrontSrc, backTheme).then((url) => setImg('backFrontOverlay', url));
    const backLogoOverlay = document.getElementById('backLogoOverlay');
    backLogoOverlay.hidden = state.backLogoVisible === false;
    if (state.backLogoVisible !== false) {
      RecolorModule.get(
        'card_parts/back_logo_2,3,4star.png',
        backTheme,
        { exclude: state.backLogoRecolor === false }
      )
        .then((url) => setImg('backLogoOverlay', url));
    }

    // 등급 버튼 활성화 표시
    document.querySelectorAll('.rarity-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.rarity === state.rarity);
    });
  };

  // 하단 컨트롤 서브 드로어 UI 렌더링
  const renderSubDrawer = (state) => {
    const drawer = document.getElementById('subDrawer');
    const tab = state.activeTab;
    if (tab === 'ribbonText' && drawer.contains(document.activeElement) &&
        document.activeElement.hasAttribute('data-live-input')) return;

    if (tab === 'upload') {
      drawer.innerHTML = `
        <div class="drawer-info">
          <h4>사진 넣기</h4>
          <p>앞면·뒷면 캐릭터와 뒷면 SONG 영역에 이미지를 넣을 수 있어요.</p>
        </div>
        <div class="drawer-controls">
          <button class="btn btn-primary" onclick="document.getElementById('fileInputFront').click()">📁 앞면 사진 선택</button>
          <button class="btn" onclick="document.getElementById('fileInputBack').click()">📁 뒷면 사진 선택</button>
          <button class="btn" onclick="document.getElementById('fileInputSong').click()">🎵 뒷면 SONG 이미지 선택</button>
          <button class="btn" type="button" aria-pressed="${state.backLogoVisible !== false}"
            onclick="StateModule.setState({ backLogoVisible: ${state.backLogoVisible === false} })">
            뒷면 아이프리 로고 ${state.backLogoVisible !== false ? '끄기' : '켜기'}
          </button>
        </div>
      `;
    } else if (tab === 'select') {
      const options = Object.entries(ConfigModule.ELEMENTS_META)
        .filter(([k]) => ConfigModule.MOVABLE_ELEMENTS.has(k))
        .map(([k, v]) => `<option value="${k}" ${state.selectedElement === k ? 'selected' : ''}>${v.label}</option>`)
        .join('');
      drawer.innerHTML = `
        <div class="drawer-info">
          <h4>요소 선택</h4>
          <p>카드 위 사진 요소를 클릭하거나 목록에서 선택한 뒤 위치를 조정하세요.</p>
        </div>
        <div class="drawer-controls">
          <select class="input-sm" onchange="StateModule.setState({ selectedElement: this.value })">${options}</select>
          <input id="elementBpInput" class="input-sm" style="width:65px;" placeholder="BP" value="${BpNumberModule.normalizeValue(state.bp)}" inputmode="numeric" pattern="[0-9]*" maxlength="6">
          <button class="btn" onclick="StateModule.resetPositions()">↺ 위치 리셋</button>
        </div>
      `;
      const elementBpInput = drawer.querySelector('#elementBpInput');
      elementBpInput.addEventListener('input', () => {
        const numericValue = BpNumberModule.normalizeValue(elementBpInput.value);
        if (elementBpInput.value !== numericValue) elementBpInput.value = numericValue;
        StateModule.setState({ bp: numericValue });
      });
    } else if (tab === 'ribbonText') {
      drawer.innerHTML = `
        <div class="drawer-info">
          <h4>앞면 리본 문구</h4>
          <p>왼쪽 위 이름과 아래 코디 문구를 입력하면 리본 방향에 맞춰 흰색 굵은 글씨로 표시됩니다.</p>
        </div>
        <div class="drawer-controls">
          <label class="control-label">왼쪽 위 리본
            <input id="ribbonNameInput" class="input-sm" data-live-input maxlength="18" placeholder="캐릭터 이름" aria-label="왼쪽 위 리본 문구">
          </label>
          <label class="control-label">아래 리본
            <input id="ribbonCoordInput" class="input-sm" data-live-input maxlength="32" placeholder="코디 이름" aria-label="아래 리본 문구">
          </label>
          <label class="control-label">앞면 POWER 숫자
            <input id="ribbonBpInput" class="input-sm" data-live-input inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="예: 5000" aria-label="앞면 POWER 숫자">
          </label>
        </div>
      `;
      const nameInput = drawer.querySelector('#ribbonNameInput');
      const coordInput = drawer.querySelector('#ribbonCoordInput');
      const bpInput = drawer.querySelector('#ribbonBpInput');
      nameInput.value = state.name || '';
      coordInput.value = state.coord || '';
      bpInput.value = BpNumberModule.normalizeValue(state.bp);
      nameInput.addEventListener('input', () => StateModule.setState({ name: nameInput.value }));
      coordInput.addEventListener('input', () => StateModule.setState({ coord: coordInput.value }));
      bpInput.addEventListener('input', () => {
        const numericValue = BpNumberModule.normalizeValue(bpInput.value);
        if (bpInput.value !== numericValue) bpInput.value = numericValue;
        StateModule.setState({ bp: numericValue });
      });
    } else if (tab === 'color') {
      const frontVal = state.frontTheme || '';
      const backVal = state.backTheme || '';
      const effFront = frontVal || '#F04E8A';
      const effBack = (state.colorLink ? frontVal : backVal) || '#F04E8A';
      const frontRow = `
        <div class="theme-row">
          <span class="theme-label">앞면 배경</span>
          <input type="color" value="${effFront}" style="width:40px; height:30px; border:none; cursor:pointer;"
            onchange="StateModule.setTheme('front', this.value)">
          <input class="input-sm hex-input" value="${frontVal.toUpperCase()}" placeholder="AUTO"
            onchange="StateModule.setTheme('front', this.value.trim())">
          <button class="btn" onclick="StateModule.setTheme('front', '')">자동(원본)</button>
        </div>`;
      const backRow = `
        <div class="theme-row">
          <span class="theme-label">뒷면 파츠</span>
          <input type="color" value="${effBack}" style="width:40px; height:30px; border:none; cursor:pointer;"
            onchange="StateModule.setTheme('back', this.value)">
          <input class="input-sm hex-input" value="${backVal.toUpperCase()}" placeholder="AUTO"
            onchange="StateModule.setTheme('back', this.value.trim())">
          <button class="btn" onclick="StateModule.setTheme('back', '')">자동(원본)</button>
        </div>`;
      drawer.innerHTML = `
        <div class="drawer-info">
          <h4>앞면 · 뒷면 파츠 색상</h4>
          <p>뒷면 색상은 새 프레임과 로고에 적용됩니다. 자동(원본)을 누르면 원래 색으로 돌아옵니다.</p>
        </div>
        <div class="drawer-controls">
          ${frontRow}
          ${backRow}
          <label class="control-label" style="display:inline-flex; align-items:center; gap:6px; margin-top:8px;">
            <input type="checkbox" ${state.colorLink ? 'checked' : ''}
              onchange="StateModule.setColorLink(this.checked)">
            앞면과 뒷면 색상 함께 변경
          </label>
          <label class="control-label" style="display:inline-flex; align-items:center; gap:6px; margin-top:8px;">
            <input type="checkbox" ${state.backLogoRecolor !== false ? 'checked' : ''}
              onchange="StateModule.setState({ backLogoRecolor: this.checked })">
            아이프리 로고 글씨 색 변경
          </label>
        </div>
      `;
    } else if (tab === 'baseColor') {
      const swatches = ConfigModule.BASE_COLORS.map(c => {
        const active = (state.frontTheme || '').toUpperCase() === c.hex;
        return `
        <button class="btn ${active ? 'btn-primary' : ''}"
          onclick="StateModule.setTheme('front', '${c.hex}')">
          <span style="display:inline-block; width:14px; height:14px; border-radius:4px; background:${c.hex}; border:1px solid #fff;"></span>
          ${c.name}
        </button>`;
      }).join('');
      drawer.innerHTML = `
        <div class="drawer-info">
          <h4>기본 컬러표 (아이프리 공식 3색 프리셋)</h4>
          <p>파랑·노랑·핑크를 누르면 앞면 배경만 바뀝니다. POWER, 뒷면 배경, 별, SPECIAL 글자는 원본 색을 유지해요.</p>
        </div>
        <div class="drawer-controls">
          ${swatches}
          <button class="btn" onclick="StateModule.setTheme('front', '')">↺ 자동(등급 원본)</button>
        </div>
      `;
    } else if (tab === 'size') {
      const fs = state.sizes.charImg || { width: 272, height: 400 };
      const bs = state.sizes.backChar || { width: 172, height: 364 };
      const songWindow = state.backSongWindow || ConfigModule.BACK_SONG_IMAGE_WINDOW;
      const nameStyle = state.ribbonTextStyles?.name || ConfigModule.RIBBON_TEXT_LAYOUT.name;
      const coordStyle = state.ribbonTextStyles?.coord || ConfigModule.RIBBON_TEXT_LAYOUT.coord;
      const sizeRow = (label, key, sz) => `
        <div class="theme-row">
          <span class="theme-label">${label}</span>
          <label class="control-label">가로
            <input class="input-sm" type="number" min="16" max="900" value="${Math.round(sz.width)}"
              onchange="StateModule.updateElementSize('${key}', 'width', Math.max(16, Number(this.value)))">
          </label>
          <label class="control-label">세로
            <input class="input-sm" type="number" min="16" max="900" value="${Math.round(sz.height)}"
              onchange="StateModule.updateElementSize('${key}', 'height', Math.max(16, Number(this.value)))">
          </label>
        </div>`;
      const ribbonStyleRow = (label, key, style) => `
        <div class="theme-row">
          <span class="theme-label">${label}</span>
          <label class="control-label">글씨 크기
            <input class="input-sm" type="number" min="6" max="40" step="0.5" value="${style.fontSize}"
              onchange="StateModule.updateRibbonTextStyle('${key}', 'fontSize', Number(this.value))">
          </label>
          <label class="control-label">각도
            <input class="input-sm" type="number" min="-180" max="180" step="1" value="${style.angle}"
              onchange="StateModule.updateRibbonTextStyle('${key}', 'angle', Number(this.value))">
          </label>
          <label class="control-label">둥근 정도
            <input class="input-sm" type="number" min="-0.15" max="0.15" step="0.001" value="${style.curve}"
              onchange="StateModule.updateRibbonTextStyle('${key}', 'curve', Number(this.value))">
          </label>
        </div>`;
      const songWindowRow = `
        <div class="theme-row">
          <span class="theme-label">뒷면 SONG 이미지</span>
          <label class="control-label">위치 X
            <input class="input-sm" type="number" min="0" max="100" step="0.1" value="${(songWindow.x * 100).toFixed(1)}"
              onchange="StateModule.updateBackSongWindow('x', Number(this.value) / 100)">
          </label>
          <label class="control-label">위치 Y
            <input class="input-sm" type="number" min="0" max="100" step="0.1" value="${(songWindow.y * 100).toFixed(1)}"
              onchange="StateModule.updateBackSongWindow('y', Number(this.value) / 100)">
          </label>
          <label class="control-label">가로
            <input class="input-sm" type="number" min="1" max="100" step="0.1" value="${(songWindow.width * 100).toFixed(1)}"
              onchange="StateModule.updateBackSongWindow('width', Number(this.value) / 100)">
          </label>
          <label class="control-label">세로
            <input class="input-sm" type="number" min="1" max="100" step="0.1" value="${(songWindow.height * 100).toFixed(1)}"
              onchange="StateModule.updateBackSongWindow('height', Number(this.value) / 100)">
          </label>
        </div>`;
      drawer.innerHTML = `
        <div class="drawer-info">
          <h4>사이즈 조절 (카드 / 업로드 사진)</h4>
          <p>카드 전체 표시 배율과 업로드한 캐릭터 사진의 가로·세로 크기를 조절합니다.</p>
        </div>
        <div class="drawer-controls">
          <label style="font-size:12px; font-weight:700;">카드 크기:
            <input type="range" min="0.7" max="1.4" step="0.05" value="${state.cardScale}"
              onchange="StateModule.setState({ cardScale: parseFloat(this.value) })">
          </label>
          ${sizeRow('앞면 사진', 'charImg', fs)}
          ${sizeRow('뒷면 사진', 'backChar', bs)}
          ${songWindowRow}
          ${ribbonStyleRow('위 리본 글씨', 'name', nameStyle)}
          ${ribbonStyleRow('아래 리본 글씨', 'coord', coordStyle)}
        </div>
      `;
    } else if (tab === 'position') {
      const pos = state.positions[state.selectedElement] || { x: 0, y: 0 };
      drawer.innerHTML = `
        <div class="drawer-info">
          <h4>위치 이동 모드</h4>
          <p>카드 위 요소를 손가락이나 마우스로 드래그하거나 미세 좌표를 조정하세요.</p>
        </div>
        <div class="drawer-controls">
          <label class="control-label">X <input class="input-sm" type="number" value="${Math.round(pos.x)}"
            onchange="StateModule.updatePosition('${state.selectedElement}', Number(this.value), ${pos.y})"></label>
          <label class="control-label">Y <input class="input-sm" type="number" value="${Math.round(pos.y)}"
            onchange="StateModule.updatePosition('${state.selectedElement}', ${pos.x}, Number(this.value))"></label>
          <button class="btn" onclick="StateModule.resetPositions()">↺ 기본 프리셋 위치로 리셋</button>
        </div>
      `;
    } else if (tab === 'element') {
      const options = Object.entries(ConfigModule.ELEMENTS_META)
        .filter(([key]) => ConfigModule.MOVABLE_ELEMENTS.has(key))
        .map(([key, meta]) => `<option value="${key}" ${state.selectedElement === key ? 'selected' : ''}>${meta.label}</option>`)
        .join('');
      const size = state.sizes[state.selectedElement];
      const color = state.elementColors[state.selectedElement] || (state.frontTheme || '#F04E8A');
      drawer.innerHTML = `
        <div class="drawer-info">
          <h4>요소별 위치 · 크기 · 색</h4>
          <p>카드 위에서 요소를 선택해 드래그하거나 아래 값으로 정밀하게 조절하세요.</p>
        </div>
        <div class="drawer-controls">
          <select class="input-sm" aria-label="편집할 요소 선택"
            onchange="StateModule.setState({ selectedElement: this.value })">${options}</select>
          <label class="control-label">가로 <input class="input-sm" type="number" min="10" max="600" value="${size.width}"
            onchange="StateModule.updateElementSize('${state.selectedElement}', 'width', Math.max(10, Number(this.value)))"></label>
          <label class="control-label">세로 <input class="input-sm" type="number" min="10" max="800" value="${size.height}"
            onchange="StateModule.updateElementSize('${state.selectedElement}', 'height', Math.max(10, Number(this.value)))"></label>
          <label class="control-label">색상 <input type="color" value="${color}"
            onchange="StateModule.updateElementColor('${state.selectedElement}', this.value)"></label>
          <button class="btn" onclick="StateModule.updateElementColor('${state.selectedElement}', '')">기본색</button>
        </div>
      `;
    } else if (tab === 'emblem') {
      const variants = EmblemModule.getVariants(state.rarity).map((variant) => {
        const selected = state.emblemMode !== 'custom' &&
          EmblemModule.getVariantId(state.emblemVariant || EmblemModule.DEFAULT_VARIANT) === variant.id;
        return `
          <button class="btn emblem-variant ${selected ? 'active' : ''}" type="button"
            aria-pressed="${selected}"
            data-emblem-variant="${escapeHtml(variant.id)}">
            <img src="${EmblemModule.getAssetPath(variant.id, state.rarity)}" alt="">
            <span>${escapeHtml(variant.label)}</span>
          </button>
        `;
      }).join('');
      const position = state.positions.brandBox || ConfigModule.ELEMENTS_META.brandBox.defaultPos;
      const size = state.sizes.brandBox || ConfigModule.ELEMENTS_META.brandBox.defaultSize;
      const customImageSelected = state.emblemMode === 'custom' && Boolean(state.customEmblemImageSrc);
      const rarityNotice = state.rarity === 'SIGN'
        ? '<p class="emblem-note">사인 카드는 전용 레이어라 엠블럼 교체가 적용되지 않습니다.</p>'
        : '<p class="emblem-note">★2·★3·★4·SPECIAL 카드에 적용됩니다. 기본 엠블럼은 테마 색을 따르고 직접 올린 이미지는 원본 색으로 표시됩니다.</p>';
      drawer.innerHTML = `
        <div class="drawer-info">
          <h4>엠블럼 변경</h4>
          <p>기본 에셋은 카드 테마 색을 따릅니다. 직접 올린 이미지는 원본 색으로 표시됩니다.</p>
          ${rarityNotice}
        </div>
        <div class="drawer-controls emblem-drawer-controls">
          <div class="emblem-mode-toggle">
            <button class="btn ${state.emblemMode !== 'custom' ? 'btn-primary' : ''}" type="button"
              aria-pressed="${state.emblemMode !== 'custom'}"
              onclick="StateModule.setState({ emblemMode: 'builtin' })">기본 엠블럼</button>
            <button class="btn ${state.emblemMode === 'custom' ? 'btn-primary' : ''}" type="button"
              aria-pressed="${state.emblemMode === 'custom'}"
              onclick="StateModule.setState({ emblemMode: 'custom' })">내 이미지 사용</button>
          </div>
          <div class="emblem-variants">${variants}</div>
          <div class="emblem-upload">
            <button class="btn" type="button" onclick="document.getElementById('fileInputEmblem').click()">🖼 내 엠블럼 이미지 선택</button>
            <span>${customImageSelected ? '사용자 이미지 적용 중' : '선택된 사용자 이미지 없음'}</span>
            ${state.customEmblemImageSrc
              ? '<button class="btn" type="button" onclick="StateModule.setState({ emblemMode: \'builtin\', customEmblemImageSrc: \'\' })">사용자 이미지 지우기</button>'
              : ''}
          </div>
          <label class="control-label">위치 X
            <input class="input-sm" type="number" value="${Math.round(position.x)}"
              onchange="StateModule.updatePosition('brandBox', Number(this.value), ${position.y})">
          </label>
          <label class="control-label">위치 Y
            <input class="input-sm" type="number" value="${Math.round(position.y)}"
              onchange="StateModule.updatePosition('brandBox', ${position.x}, Number(this.value))">
          </label>
          <label class="control-label">가로
            <input class="input-sm" type="number" min="10" max="600" value="${Math.round(size.width)}"
              onchange="StateModule.updateElementSize('brandBox', 'width', Math.max(10, Number(this.value)))">
          </label>
          <label class="control-label">세로
            <input class="input-sm" type="number" min="10" max="800" value="${Math.round(size.height)}"
              onchange="StateModule.updateElementSize('brandBox', 'height', Math.max(10, Number(this.value)))">
          </label>
          <button class="btn" type="button" onclick="StateModule.setState({
            positions: { ...StateModule.getState().positions, brandBox: { ...ConfigModule.ELEMENTS_META.brandBox.defaultPos } },
            sizes: { ...StateModule.getState().sizes, brandBox: { ...ConfigModule.ELEMENTS_META.brandBox.defaultSize } }
          })">↺ 위치·크기 초기화</button>
        </div>
      `;
      drawer.querySelectorAll('[data-emblem-variant]').forEach((button) => {
        button.addEventListener('click', () => StateModule.setState({
          emblemMode: 'builtin',
          emblemVariant: button.dataset.emblemVariant
        }));
      });
    } else if (tab === 'preset') {
      drawer.innerHTML = `
        <div class="drawer-info">
          <h4>기본 프리셋 불러오기 (★2 / ★3 / ★4 / SPECIAL)</h4>
          <p>등급별 기본 카드 구성과 컬러, 배치로 초기화합니다.</p>
        </div>
        <div class="drawer-controls">
          <button class="btn" onclick="StateModule.applyRarityPreset('2'); StateModule.resetPositions();">★★ 2성 프리셋</button>
          <button class="btn" onclick="StateModule.applyRarityPreset('3'); StateModule.resetPositions();">★★★ 3성 프리셋</button>
          <button class="btn" onclick="StateModule.applyRarityPreset('4'); StateModule.resetPositions();">★★★★ 4성 프리셋</button>
          <button class="btn" onclick="StateModule.applyRarityPreset('SP'); StateModule.resetPositions();">✨ SPECIAL 프리셋</button>
        </div>
      `;
    } else if (tab === 'random') {
      drawer.innerHTML = `
        <div class="drawer-info">
          <h4>랜덤 카드 만들기</h4>
          <p>기본 위치 기반으로 랜덤 배경 컬러와 등급 조합을 생성합니다.</p>
        </div>
        <div class="drawer-controls">
          <button class="btn btn-pink" id="btnTriggerRandom">🎲 랜덤 컬러 & 스타일 생성</button>
        </div>
      `;
      document.getElementById('btnTriggerRandom').onclick = () => {
        const randHex = '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
        const rarities = ['2', '3', '4', 'SP'];
        const randRarity = rarities[Math.floor(Math.random() * rarities.length)];
        StateModule.applyRarityPreset(randRarity);
        StateModule.resetPositions();
        StateModule.setTheme('front', randHex);
      };
    }

    document.querySelectorAll('.tool-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
  };

  return { renderCard, renderSubDrawer };
})();

