var ModalDialog = class ModalDialog {
  static {
    __name(this, "ModalDialog");
  }
  static MODAL_DIALOG_LAYER = 3;
  static COLOR_TRANSFORM = new ColorTransform(0.25, 0.25, 0.25);
  static _windowManager = null;
  static _container = null;
  static _refreshCountdown = 0;
  static _displayStage = null;
  _disposed = false;
  _rootWindow = null;
  _background = null;
  constructor(windowManagerComponent, xml) {
    ModalDialog.initialiseStaticMembers(windowManagerComponent);
    let modalContext = ModalDialog.modalContext;
    if (modalContext == null || ModalDialog._container == null)
      throw new Error("Modal dialog context is not available.");
    this._background = modalContext.create(
      "",
      "",
      WindowType.WINDOW_TYPE_BITMAP_WRAPPER,
      0,
      WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR,
      new FlashRectangle(0, 0, 1, 1),
      null,
      ModalDialog._container,
      0,
    );
    this._rootWindow = windowManagerComponent.buildFromXML(xml, ModalDialog.MODAL_DIALOG_LAYER);
    if (this._rootWindow == null) throw new Error("Failed to build modal dialog window.");
    ModalDialog._container.addChild(this._rootWindow);
    this._rootWindow.center();
    ModalDialog._container.visible = true;
    ModalDialog.refresh();
  }
  get rootWindow() {
    return this._rootWindow;
  }
  get background() {
    return this._background;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._background?.dispose();
      this._background = null;
      this._rootWindow?.dispose();
      this._rootWindow = null;
      ModalDialog.refresh();
      if (ModalDialog._container != null && ModalDialog._container.numChildren === 0) {
        ModalDialog._container.visible = false;
      }
      this._disposed = true;
    }
  }
  static releaseWindowManager(windowManager) {
    if (ModalDialog._windowManager === windowManager) {
      ModalDialog._displayStage?.removeEventListener(FlashEvent.RESIZE, ModalDialog.onResize);
      ModalDialog._displayStage?.removeEventListener(FlashEvent.ENTER_FRAME, ModalDialog.onEnterFrame);
      ModalDialog._displayStage = null;
      ModalDialog._refreshCountdown = 0;
      ModalDialog._container = null;
      ModalDialog._windowManager = null;
    }
  }
  static initialiseStaticMembers(windowManagerComponent) {
    if (ModalDialog._windowManager != null) return;
    let windowContext = windowManagerComponent.getWindowContext(ModalDialog.MODAL_DIALOG_LAYER);
    if (windowContext == null) return;
    ModalDialog._windowManager = windowManagerComponent;
    ModalDialog._container = windowContext.create(
      "",
      "",
      WindowType.WINDOW_TYPE_CONTAINER,
      0,
      0,
      new FlashRectangle(0, 0, 1, 1),
      null,
      null,
      0,
    );
    ModalDialog._container?.tags.push(FrameController.TAG_DIALOG_HOST);
    let stage = windowManagerComponent.context.displayObjectContainer_?.stage ?? null;
    if (stage != null) {
      stage.addEventListener(FlashEvent.RESIZE, ModalDialog.onResize);
      stage.addEventListener(FlashEvent.ENTER_FRAME, ModalDialog.onEnterFrame);
      ModalDialog._displayStage = stage;
    }
  }
  static get modalContext() {
    return ModalDialog._windowManager?.getWindowContext(ModalDialog.MODAL_DIALOG_LAYER) ?? null;
  }
  static refresh() {
    let windowManager = ModalDialog._windowManager;
    let container = ModalDialog._container;
    let stage = windowManager?.context.displayObjectContainer_?.stage ?? null;
    if (windowManager == null || container == null || stage == null) return;
    let noDialogs = container.numChildren === 0;
    for (let i = 0; i < ModalDialog.MODAL_DIALOG_LAYER; i++) {
      let desktopWindow = windowManager.getWindowContext(i)?.getDesktopWindow();
      if (desktopWindow != null && ((desktopWindow.visible = noDialogs), noDialogs))
        for (let j = 0; j < desktopWindow.numChildren; j++) desktopWindow.getChildAt(j)?.invalidate();
    }
    if (noDialogs) return;
    let flashRectangle = new FlashRectangle(0, 0, Math.max(1, stage.stageWidth), Math.max(1, stage.stageHeight));
    container.rectangle = flashRectangle;
    for (let i = 0; i < container.numChildren; i++) {
      let layerWindow = container.getChildAt(i);
      if (layerWindow != null) {
        if (i % 2 === 0) {
          layerWindow.rectangle = flashRectangle;
          layerWindow.bitmap = null;
        } else {
          layerWindow.center();
        }
      }
    }
    let backdropBitmap = new BitmapData(flashRectangle.width, flashRectangle.height, false, 0);
    let flashMatrix = new FlashMatrix();
    for (let i = 0; i < ModalDialog.MODAL_DIALOG_LAYER; i++) {
      let windowContext = windowManager.getWindowContext(i);
      if (windowContext != null)
        try {
          let displayObject = windowContext.getDesktopWindow().getDisplayObject();
          if (displayObject != null) {
            backdropBitmap.draw(displayObject, flashMatrix);
          }
        } catch {}
    }
    backdropBitmap.colorTransform(backdropBitmap.rect, ModalDialog.COLOR_TRANSFORM);
    for (let i = 0; i < container.numChildren; i++) {
      let layerChild = container.getChildAt(i);
      if (layerChild != null) {
        if (i % 2 === 0) {
          let bitmapWindow = layerChild;
          if (i >= 2) {
            bitmapWindow.bitmap = backdropBitmap.clone();
            backdropBitmap = bitmapWindow.bitmap ?? backdropBitmap;
            let previousChild = container.getChildAt(i - 1);
            if (previousChild != null) {
              let graphicContext = previousChild.getGraphicContext(true);
              if (graphicContext != null) {
                backdropBitmap.draw(
                  graphicContext,
                  new FlashMatrix(1, 0, 0, 1, previousChild.x, previousChild.y),
                  ModalDialog.COLOR_TRANSFORM,
                );
              }
            }
          } else bitmapWindow.bitmap = backdropBitmap;
        }
        layerChild.visible = i >= container.numChildren - 2;
        layerChild.invalidate();
      }
    }
  }
  static onResize = __name((event) => {
    if (!(ModalDialog._container == null || ModalDialog._container.numChildren <= 0)) {
      ModalDialog._refreshCountdown = 2;
      ModalDialog._container.getChildAt(ModalDialog._container.numChildren - 1)?.center();
    }
  }, "onResize");
  static onEnterFrame = __name((event) => {
    if (!(ModalDialog._container == null || ModalDialog._container.numChildren <= 0)) {
      if (ModalDialog._refreshCountdown > 0) {
        ModalDialog._refreshCountdown--;
        if (ModalDialog._refreshCountdown === 0) {
          ModalDialog.refresh();
        }
      }
    }
  }, "onEnterFrame");
};
