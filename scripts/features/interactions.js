/**
 * =========================================================================
 * [MODULE 5] InteractionModule: 모바일/PC 드래그 이동, 사진 업로드, 모달 제어
 * =========================================================================
 */
const InteractionModule = (() => {
  let dragTarget = null;
  let startX = 0, startY = 0, origX = 0, origY = 0;

  const initDragAndDrop = () => {
    const cardsStage = document.getElementById('cardsStage');

    const onPointerDown = (e) => {
      const target = e.target.closest('.draggable-el');
      if (!target) return;
      const elKey = target.dataset.el;
      // 사진과 리본 글씨 블록만 이동 허용
      // 기본 틀 파츠(리본 이미지·배지·엠블럼·별 등)는 전부 고정
      if (!ConfigModule.MOVABLE_ELEMENTS.has(elKey)) return;
      StateModule.setState({ selectedElement: elKey });

      dragTarget = elKey;
      startX = e.clientX;
      startY = e.clientY;
      const state = StateModule.getState();
      if (elKey === 'backSong') {
        const songWindow = state.backSongWindow || ConfigModule.BACK_SONG_IMAGE_WINDOW;
        origX = songWindow.x;
        origY = songWindow.y;
      } else {
        const currentPos = state.positions[elKey];
        origX = currentPos.x;
        origY = currentPos.y;
      }
      target.setPointerCapture(e.pointerId);
      e.preventDefault();
    };

    const onPointerMove = (e) => {
      if (!dragTarget) return;
      e.preventDefault();
      const state = StateModule.getState();
      const scale = state.zoom * state.cardScale;
      const dx = (e.clientX - startX) / scale;
      const dy = (e.clientY - startY) / scale;
      if (dragTarget === 'backSong') {
        const backCard = document.getElementById('backCard');
        StateModule.updateBackSongWindowPosition(
          origX + dx / backCard.clientWidth,
          origY + dy / backCard.clientHeight
        );
      } else {
        StateModule.updatePosition(dragTarget, origX + dx, origY + dy);
      }
    };

    const onPointerUp = () => { dragTarget = null; };

    cardsStage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  };

  const renderAuthModal = () => {
    const body = document.getElementById('authModalBody');
    const currentUser = StorageModule.getCurrentUser();

    if (!currentUser) {
      body.innerHTML = `
        <p style="font-size:12px; color:#64748b; margin-bottom:12px;">
          로그인하면 나만의 마캐 카드를 최대 <b>5개</b>까지 저장하고 언제든 불러와 수정할 수 있어!
        </p>
        <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:14px;">
          <input class="input-sm" id="authEmail" type="email" placeholder="이메일 아이디">
          <input class="input-sm" id="authPw" type="password" placeholder="비밀번호">
          <div style="display:flex; gap:6px;">
            <button class="btn btn-primary" style="flex:1; justify-content:center;" id="btnDoLogin">로그인</button>
            <button class="btn" style="flex:1; justify-content:center;" id="btnDoSignup">회원가입</button>
          </div>
        </div>
        <hr style="border:none; border-top:1px solid #e2e8f0; margin:12px 0;">
        <p style="font-size:11px; color:#64748b; margin-bottom:6px;">구글 계정(Gmail)으로 간편 연동하기</p>
        <div style="display:flex; gap:6px;">
          <input class="input-sm" id="googleEmailInput" style="flex:1;" placeholder="example@gmail.com">
          <button class="btn btn-pink" id="btnGoogleLink">G 구글 연동</button>
        </div>
        <p id="authMsg" style="font-size:12px; color:#e11d48; margin-top:8px; font-weight:700;"></p>
      `;

      document.getElementById('btnDoLogin').onclick = () => {
        const res = StorageModule.loginOrRegister(
          document.getElementById('authEmail').value,
          document.getElementById('authPw').value,
          false
        );
        if (!res.ok) document.getElementById('authMsg').textContent = res.msg;
        else renderAuthModal();
      };

      document.getElementById('btnDoSignup').onclick = () => {
        const res = StorageModule.loginOrRegister(
          document.getElementById('authEmail').value,
          document.getElementById('authPw').value,
          true
        );
        if (!res.ok) document.getElementById('authMsg').textContent = res.msg;
        else renderAuthModal();
      };

      document.getElementById('btnGoogleLink').onclick = () => {
        const res = StorageModule.quickGoogleAccountLink(document.getElementById('googleEmailInput').value);
        if (!res.ok) document.getElementById('authMsg').textContent = res.msg;
        else renderAuthModal();
      };
    } else {
      const cards = StorageModule.getSavedCards();
      const slotsHtml = cards.length === 0
        ? `<p style="font-size:12px; color:#94a3b8; text-align:center; padding:16px;">아직 저장된 카드가 없어. 현재 디자인을 저장해 봐!</p>`
        : cards.map((c, idx) => `
          <div class="slot-item">
            <div>
              <div style="font-size:13px; font-weight:800;">${idx + 1}. ${c.title}</div>
              <div style="font-size:10px; color:#64748b;">${c.updatedAt}</div>
            </div>
            <div style="display:flex; gap:4px;">
              <button class="btn btn-primary" onclick="InteractionModule.loadSlot(${idx})">불러오기</button>
              <button class="btn" onclick="InteractionModule.overwriteSlot(${idx})">덮어쓰기</button>
              <button class="btn" onclick="InteractionModule.removeSlot(${idx})">삭제</button>
            </div>
          </div>
        `).join('');

      body.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; background:#eef4ff; padding:8px 12px; border-radius:8px;">
          <span style="font-size:12px; font-weight:800;">접속 계정: ${currentUser} (${cards.length}/5)</span>
          <button class="btn" id="btnLogout">로그아웃</button>
        </div>
        <div style="display:flex; gap:6px; margin-bottom:12px;">
          <input class="input-sm" id="newSlotTitle" style="flex:1;" placeholder="저장할 카드 이름 입력">
          <button class="btn btn-pink" id="btnSaveNewSlot">＋ 새 슬롯 저장</button>
        </div>
        <div>${slotsHtml}</div>
        <p id="slotMsg" style="font-size:12px; color:#0077cc; margin-top:8px; font-weight:700;"></p>
      `;

      document.getElementById('btnLogout').onclick = () => {
        StorageModule.logout();
        renderAuthModal();
      };

      document.getElementById('btnSaveNewSlot').onclick = () => {
        const title = document.getElementById('newSlotTitle').value;
        const res = StorageModule.saveCardSlot(title, StateModule.getState());
        renderAuthModal();
        document.getElementById('slotMsg').textContent = res.msg;
      };
    }
  };

  const loadSlot = (idx) => {
    const cards = StorageModule.getSavedCards();
    if (!cards[idx]) return;
    StateModule.setState(cards[idx].data);
    document.getElementById('authModal').classList.remove('open');
  };

  const overwriteSlot = (idx) => {
    const cards = StorageModule.getSavedCards();
    const res = StorageModule.saveCardSlot(cards[idx].title, StateModule.getState(), idx);
    renderAuthModal();
    document.getElementById('slotMsg').textContent = res.msg;
  };

  const removeSlot = (idx) => {
    StorageModule.deleteCardSlot(idx);
    renderAuthModal();
  };

  const bindUIEvents = () => {
    // 하단 탭 전환
    document.getElementById('toolTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('.tool-tab');
      if (!btn) return;
      StateModule.setState({ activeTab: btn.dataset.tab });
    });

    // 상단 등급 버튼
    document.getElementById('rarityGroup').addEventListener('click', (e) => {
      const btn = e.target.closest('.rarity-btn');
      if (!btn) return;
      StateModule.applyRarityPreset(btn.dataset.rarity);
    });

    // 줌 컨트롤
    document.getElementById('btnZoomIn').onclick = () => {
      const z = Math.min(2.0, StateModule.getState().zoom + 0.1);
      StateModule.setState({ zoom: z });
    };
    document.getElementById('btnZoomOut').onclick = () => {
      const z = Math.max(0.5, StateModule.getState().zoom - 0.1);
      StateModule.setState({ zoom: z });
    };

    // 기본 복원
    document.getElementById('btnResetAll').onclick = () => StateModule.resetAll();

    const bindImageInput = (inputId, stateKey) => {
      document.getElementById(inputId).addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
          window.alert('이미지 파일(PNG, JPG, WEBP)만 올릴 수 있어요.');
          e.target.value = '';
          return;
        }
        const reader = new FileReader();
        reader.onload = () => StateModule.setState({ [stateKey]: reader.result });
        reader.onerror = () => window.alert('이미지를 읽지 못했어요. 다른 파일을 선택해 주세요.');
        reader.readAsDataURL(file);
      });
    };
    bindImageInput('fileInputFront', 'frontImageSrc');
    bindImageInput('fileInputBack', 'backImageSrc');
    bindImageInput('fileInputSong', 'backSongImageSrc');
    document.getElementById('fileInputEmblem').addEventListener('change', (event) => {
      const input = event.currentTarget;
      const file = input.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        window.alert('이미지 파일(PNG, JPG, WEBP)만 올릴 수 있어요.');
        input.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== 'string') {
          window.alert('이미지를 읽지 못했어요. 다른 파일을 선택해 주세요.');
          input.value = '';
          return;
        }
        StateModule.setState({
          emblemMode: 'custom',
          customEmblemImageSrc: reader.result
        });
        input.value = '';
      };
      reader.onerror = () => {
        window.alert('이미지를 읽지 못했어요. 다른 파일을 선택해 주세요.');
        input.value = '';
      };
      reader.readAsDataURL(file);
    });

    const themeButton = document.getElementById('btnTheme');
    const applyTheme = (theme) => {
      document.body.dataset.theme = theme;
      themeButton.textContent = theme === 'dark' ? '☀️' : '🌙';
      themeButton.title = theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환';
    };
    let savedTheme = 'light';
    try {
      savedTheme = localStorage.getItem('aipri_theme') || 'light';
    } catch (error) {
      console.warn('테마 설정을 저장소에서 읽지 못했습니다.', error);
    }
    applyTheme(savedTheme);
    themeButton.onclick = () => {
      const theme = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem('aipri_theme', theme);
      } catch (error) {
        console.warn('테마 설정을 저장소에 저장하지 못했습니다.', error);
      }
      applyTheme(theme);
    };

    const fullscreenButton = document.getElementById('btnFullscreen');
    const updateFullscreenButton = () => {
      const expanded = Boolean(document.fullscreenElement) || document.body.classList.contains('embed-fullscreen');
      fullscreenButton.textContent = expanded ? '⊗' : '⛶';
      fullscreenButton.title = expanded ? '전체 화면 나가기' : '전체 화면으로 보기';
    };
    fullscreenButton.onclick = async () => {
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
          document.body.classList.remove('embed-fullscreen', 'embed-active');
        } else if (document.body.classList.contains('embed-fullscreen')) {
          document.body.classList.remove('embed-fullscreen', 'embed-active');
        } else if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        } else {
          document.body.classList.add('embed-fullscreen', 'embed-active');
        }
      } catch (error) {
        document.body.classList.add('embed-fullscreen', 'embed-active');
      }
      updateFullscreenButton();
    };
    document.addEventListener('fullscreenchange', updateFullscreenButton);

    // 로그인 및 저장 모달 제어
    const modal = document.getElementById('authModal');
    document.getElementById('btnOpenAuth').onclick = () => {
      renderAuthModal();
      modal.classList.add('open');
    };
    document.getElementById('btnQuickSave').onclick = () => {
      renderAuthModal();
      modal.classList.add('open');
    };
    document.getElementById('btnCloseModal').onclick = () => modal.classList.remove('open');

    const noticeModal = document.getElementById('noticeModal');
    const closeNotice = () => {
      noticeModal.classList.remove('open');
      noticeModal.setAttribute('aria-hidden', 'true');
      document.getElementById('btnOpenNotice').focus();
    };
    document.getElementById('btnOpenNotice').onclick = () => {
      noticeModal.classList.add('open');
      noticeModal.setAttribute('aria-hidden', 'false');
      document.getElementById('btnCloseNotice').focus();
    };
    document.getElementById('btnCloseNotice').onclick = closeNotice;
    noticeModal.addEventListener('click', (event) => {
      if (event.target === noticeModal) closeNotice();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && noticeModal.classList.contains('open')) closeNotice();
    });

    const guideModal = document.getElementById('guideModal');
    const closeGuide = () => {
      guideModal.classList.remove('open');
      guideModal.setAttribute('aria-hidden', 'true');
      document.getElementById('btnOpenGuide').focus();
    };
    document.getElementById('btnOpenGuide').onclick = () => {
      guideModal.classList.add('open');
      guideModal.setAttribute('aria-hidden', 'false');
      document.getElementById('btnCloseGuide').focus();
    };
    document.getElementById('btnCloseGuide').onclick = closeGuide;
    guideModal.addEventListener('click', (event) => {
      if (event.target === guideModal) closeGuide();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && guideModal.classList.contains('open')) closeGuide();
    });
  };

  return { initDragAndDrop, bindUIEvents, loadSlot, overwriteSlot, removeSlot };
})();

