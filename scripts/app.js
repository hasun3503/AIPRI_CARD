/**
 * =========================================================================
 * [BOOTSTRAP] 애플리케이션 초기화
 * =========================================================================
 */
document.addEventListener('DOMContentLoaded', () => {
  StateModule.subscribe((state) => {
    CanvasRenderModule.renderCard(state);
    CanvasRenderModule.renderSubDrawer(state);
  });

  InteractionModule.initDragAndDrop();
  InteractionModule.bindUIEvents();
  ExportModule.init();

  // 초기 화면 렌더링
  const initialState = StateModule.getState();
  CanvasRenderModule.renderCard(initialState);
  CanvasRenderModule.renderSubDrawer(initialState);
});
