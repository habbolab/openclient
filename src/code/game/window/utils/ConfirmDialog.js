var ConfirmDialog = class extends AlertDialog {
  static {
    __name(this, "ConfirmDialog");
  }
  constructor(windowManagerComponent, t, r, a, s, callback, d) {
    super(windowManagerComponent, t, r, a, s, callback, d);
  }
  _r2bd26f38bb7373(e) {
    let window = this._window;
    let childByTag = window?.findChildByTag("DESCRIPTION");
    let childByName = window?.findChildByName(AlertDialog.BUTTON_OK);
    if (!window?.content || !childByTag || !childByName || window.findChildByName("_alert_illustration")) return;
    let s = window.context?.create(
      "_alert_illustration",
      "",
      WindowType.WINDOW_TYPE_STATIC_BITMAP_WRAPPER,
      0,
      0,
      null,
      null,
      null,
      0,
    );
    if (!s) return;
    window.content.addChild(s);
    let o = __name(() => {
      if (!(!s.bitmapData || !s.width || !s.height)) {
        s.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, o);
        queueMicrotask(() => {
          if (window.disposed || s.disposed) return;
          s.fitSizeToContents = false;
          let d = Math.min(72, childByName.y - childByTag.y - 8);
          let c = Math.min(1, 96 / s.width, d / s.height);
          s.stretchedX = s.stretchedY = true;
          s.width = Math.max(1, Math.round(s.width * c));
          s.height = Math.max(1, Math.round(s.height * c));
          let f = s.width + 12;
          window.width += f;
          s.x = childByTag.x;
          s.y = childByTag.y + Math.floor((d - s.height) / 2);
          childByTag.x += f;
          childByName.x += f;
          window.center();
        });
      }
    }, "_iecce6ced6c1fb8");
    s.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, o);
    s.fitSizeToContents = true;
    s.assetUri = e;
  }
  dialogEventProc(windowEvent, windowModel) {
    if (windowEvent.type !== WindowMouseEvent.CLICK) return;
    let r = null;
    switch (windowModel.name) {
      case AlertDialog.BUTTON_OK:
        if (this._callback != null) {
          r = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_OK, null, null);
          this._callback(this, r);
          r.recycle();
        }
        break;
      case AlertDialog.BUTTON_CANCEL:
      case AlertDialog.BUTTON_CLOSE:
        if (this._callback != null) {
          r = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CANCEL, null, null);
          this._callback(this, r);
          r.recycle();
        }
        break;
    }
  }
};
