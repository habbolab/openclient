var ConfirmDialog = class extends AlertDialog {
  static {
    __name(this, "ConfirmDialog");
  }
  constructor(e, t, r, a, s, o, d) {
    super(e, t, r, a, s, o, d);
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
