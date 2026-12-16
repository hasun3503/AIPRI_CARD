/**
 * =========================================================================
 * [MODULE 3] StorageModule: 구글 사이트 호환 계정 인증 & 최대 5개 슬롯 DB
 * (추후 Firebase Auth/Firestore 연동 시 이 모듈 내부 메서드만 교체)
 * =========================================================================
 */
const StorageModule = (() => {
  const USERS_KEY = 'aipri_maker_users_v1';
  const SESSION_KEY = 'aipri_maker_session_v1';
  const MAX_SLOTS = 5;

  const _getUsers = () => JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
  const _saveUsers = (users) => localStorage.setItem(USERS_KEY, JSON.stringify(users));

  const getCurrentUser = () => localStorage.getItem(SESSION_KEY);

  const loginOrRegister = (email, password, isRegister = false) => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) return { ok: false, msg: '이메일과 비밀번호를 입력해줘!' };

    const users = _getUsers();
    if (isRegister) {
      if (users[cleanEmail]) return { ok: false, msg: '이미 가입된 계정이야. 로그인해줘!' };
      users[cleanEmail] = { password, cards: [] };
      _saveUsers(users);
    } else {
      if (!users[cleanEmail] || users[cleanEmail].password !== password) {
        return { ok: false, msg: '계정 정보가 없거나 비밀번호가 틀렸어.' };
      }
    }
    localStorage.setItem(SESSION_KEY, cleanEmail);
    return { ok: true, user: cleanEmail };
  };

  // 구글 계정 원클릭 간편 연동 (구글 사이트 iframe 내에서도 차단 없이 즉시 작동)
  const quickGoogleAccountLink = (googleEmail) => {
    const cleanEmail = googleEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { ok: false, msg: '올바른 Google 이메일 주소를 입력해줘!' };
    }
    const users = _getUsers();
    if (!users[cleanEmail]) {
      users[cleanEmail] = { password: '__GOOGLE_LINKED__', cards: [] };
      _saveUsers(users);
    }
    localStorage.setItem(SESSION_KEY, cleanEmail);
    return { ok: true, user: cleanEmail };
  };

  const logout = () => localStorage.removeItem(SESSION_KEY);

  const getSavedCards = () => {
    const user = getCurrentUser();
    if (!user) return [];
    const users = _getUsers();
    return users[user]?.cards || [];
  };

  const saveCardSlot = (title, cardState, overwriteIndex = null) => {
    const user = getCurrentUser();
    if (!user) return { ok: false, needAuth: true, msg: '먼저 로그인해줘!' };

    const users = _getUsers();
    const list = users[user].cards;

    const record = {
      id: Date.now(),
      title: title || `${cardState.name} - ${cardState.coord}`,
      updatedAt: new Date().toLocaleString('ko-KR'),
      data: JSON.parse(JSON.stringify(cardState))
    };

    if (overwriteIndex !== null && list[overwriteIndex]) {
      list[overwriteIndex] = record;
    } else {
      if (list.length >= MAX_SLOTS) {
        return { ok: false, msg: `최대 ${MAX_SLOTS}개까지만 저장할 수 있어! 기존 카드를 덮어쓰거나 삭제해줘.` };
      }
      list.push(record);
    }

    _saveUsers(users);
    return { ok: true, msg: '카드가 안전하게 저장됐어!' };
  };

  const deleteCardSlot = (index) => {
    const user = getCurrentUser();
    if (!user) return;
    const users = _getUsers();
    users[user].cards.splice(index, 1);
    _saveUsers(users);
  };

  return {
    MAX_SLOTS,
    getCurrentUser,
    loginOrRegister,
    quickGoogleAccountLink,
    logout,
    getSavedCards,
    saveCardSlot,
    deleteCardSlot
  };
})();

