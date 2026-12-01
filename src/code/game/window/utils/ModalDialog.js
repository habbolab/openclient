var ModalDialog = class ModalDialog {
  static {
    __name(this, "ModalDialog");
  }
  static MODAL_DIALOG_LAYER = 3;
  static COLOR_TRANSFORM = new ColorTransform(0.25, 0.25, 0.25);
  static _windowManager = null;
  static _container = null;
  static _refreshCountdown = 0;
  static _modalDialogStageListenersAdded = false;
  _disposed = false;
  _rootWindow = null;
  _background = null;
  constructor(e, t) {
    ModalDialog.initialiseStaticMembers(e);
    let r = ModalDialog.modalContext;
    if (r == null || ModalDialog._container == null) throw new Error("Modal dialog context is not available.");
    this._background = r.create(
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
    this._rootWindow = e.buildFromXML(t, ModalDialog.MODAL_DIALOG_LAYER);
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
  static initialiseStaticMembers(e) {
    if (ModalDialog._windowManager != null) return;
    ModalDialog._windowManager = e;
    let t = e.getWindowContext(ModalDialog.MODAL_DIALOG_LAYER);
    if (t == null) return;
    ModalDialog._container = t.create(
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
    let r = e.context.displayObjectContainer_?.stage ?? null;
    if (r != null && !ModalDialog._modalDialogStageListenersAdded) {
      r.addEventListener(FlashEvent.RESIZE, ModalDialog.onResize);
      r.addEventListener(FlashEvent.ENTER_FRAME, ModalDialog.onEnterFrame);
      ModalDialog._modalDialogStageListenersAdded = true;
    }
  }
  static get modalContext() {
    return ModalDialog._windowManager?.getWindowContext(ModalDialog.MODAL_DIALOG_LAYER) ?? null;
  }
  static refresh() {
    let e = ModalDialog._windowManager;
    let t = ModalDialog._container;
    let r = e?.context.displayObjectContainer_?.stage ?? null;
    if (e == null || t == null || r == null) return;
    let a = t.numChildren === 0;
    for (let d = 0; d < ModalDialog.MODAL_DIALOG_LAYER; d++) {
      let c = e.getWindowContext(d)?.getDesktopWindow();
      if (c != null && ((c.visible = a), a)) for (let f = 0; f < c.numChildren; f++) c.getChildAt(f)?.invalidate();
    }
    if (a) return;
    let s = new FlashRectangle(0, 0, Math.max(1, r.stageWidth), Math.max(1, r.stageHeight));
    t.rectangle = s;
    for (let d = 0; d < t.numChildren; d++) {
      let c = t.getChildAt(d);
      if (c != null) {
        if (d % 2 === 0) {
          c.rectangle = s;
          c.bitmap = null;
        } else {
          c.center();
        }
      }
    }
    let o = new BitmapData(s.width, s.height, false, 0);
    for (let d = 0; d < ModalDialog.MODAL_DIALOG_LAYER; d++) {
      let c = e.getWindowContext(d);
      if (c != null)
        try {
          let f = c.getDesktopWindow().getDisplayObject();
          if (f != null) {
            o.draw(f);
          }
        } catch {}
    }
    o.colorTransform(o.rect, ModalDialog.COLOR_TRANSFORM);
    for (let d = 0; d < t.numChildren; d++) {
      let c = t.getChildAt(d);
      if (c != null) {
        if (d % 2 === 0) {
          let f = c;
          if (d >= 2) {
            f.bitmap = o.clone();
            o = f.bitmap ?? o;
            let l = t.getChildAt(d - 1);
            if (l != null) {
              let b = l.getGraphicContext(true);
              if (b != null) {
                o.draw(b, new FlashMatrix(1, 0, 0, 1, l.x, l.y), ModalDialog.COLOR_TRANSFORM);
              }
            }
          } else f.bitmap = o;
        }
        c.visible = d >= t.numChildren - 2;
        c.invalidate();
      }
    }
  }
  static onResize = __name((e) => {
    if (!(ModalDialog._container == null || ModalDialog._container.numChildren <= 0)) {
      ModalDialog._refreshCountdown = 2;
      ModalDialog._container.getChildAt(ModalDialog._container.numChildren - 1)?.center();
    }
  }, "onResize");
  static onEnterFrame = __name((e) => {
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
