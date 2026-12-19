var ConfirmDialog = class extends AlertDialog {
  static {
    __name(this, "ConfirmDialog");
  }
  constructor(e, t, r, a, s, o, d) {
    super(e, t, r, a, s, o, d);
  }
  _r2bd26f38bb7373(e) {
    let t = this._window;
    let r = t?.findChildByTag("DESCRIPTION");
    let a = t?.findChildByName(AlertDialog.BUTTON_OK);
    if (!t?.content || !r || !a || t.findChildByName("_alert_illustration")) return;
    let s = t.context?.create(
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
    t.content.addChild(s);
    let o = __name(() => {
      if (!(!s.bitmapData || !s.width || !s.height)) {
        s.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, o);
        queueMicrotask(() => {
          if (t.disposed || s.disposed) return;
          s.fitSizeToContents = false;
          let d = Math.min(72, a.y - r.y - 8);
          let c = Math.min(1, 96 / s.width, d / s.height);
          s.stretchedX = s.stretchedY = true;
          s.width = Math.max(1, Math.round(s.width * c));
          s.height = Math.max(1, Math.round(s.height * c));
          let f = s.width + 12;
          t.width += f;
          s.x = r.x;
          s.y = r.y + Math.floor((d - s.height) / 2);
          r.x += f;
          a.x += f;
          t.center();
        });
      }
    }, "_iecce6ced6c1fb8");
    s.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, o);
    s.fitSizeToContents = true;
    s.assetUri = e;
  }
  dialogEventProc(e, t) {
    if (e.type !== WindowMouseEvent.CLICK) return;
    let r = null;
    switch (t.name) {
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
