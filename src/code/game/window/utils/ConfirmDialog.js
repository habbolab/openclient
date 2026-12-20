var ConfirmDialog = class extends AlertDialog {
  static {
    __name(this, "ConfirmDialog");
  }
  constructor(windowManagerComponent, xml, title, summary, flags, callback, modal) {
    super(windowManagerComponent, xml, title, summary, flags, callback, modal);
  }
  _r2bd26f38bb7373(assetUri) {
    let window = this._window;
    let description = window?.findChildByTag("DESCRIPTION");
    let childByName = window?.findChildByName(AlertDialog.BUTTON_OK);
    if (!window?.content || !description || !childByName || window.findChildByName("_alert_illustration")) return;
    let illustration = window.context?.create(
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
    if (!illustration) return;
    window.content.addChild(illustration);
    let o = __name(() => {
      if (!(!illustration.bitmapData || !illustration.width || !illustration.height)) {
        illustration.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, o);
        queueMicrotask(() => {
          if (window.disposed || illustration.disposed) return;
          illustration.fitSizeToContents = false;
          let d = Math.min(72, childByName.y - description.y - 8);
          let c = Math.min(1, 96 / illustration.width, d / illustration.height);
          illustration.stretchedX = illustration.stretchedY = true;
          illustration.width = Math.max(1, Math.round(illustration.width * c));
          illustration.height = Math.max(1, Math.round(illustration.height * c));
          let f = illustration.width + 12;
          window.width += f;
          illustration.x = description.x;
          illustration.y = description.y + Math.floor((d - illustration.height) / 2);
          description.x += f;
          childByName.x += f;
          window.center();
        });
      }
    }, "_iecce6ced6c1fb8");
    illustration.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, o);
    illustration.fitSizeToContents = true;
    illustration.assetUri = assetUri;
  }
  dialogEventProc(windowEvent, windowModel) {
    if (windowEvent.type !== WindowMouseEvent.CLICK) return;
    let resultEvent = null;
    switch (windowModel.name) {
      case AlertDialog.BUTTON_OK:
        if (this._callback != null) {
          resultEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_OK, null, null);
          this._callback(this, resultEvent);
          resultEvent.recycle();
        }
        break;
      case AlertDialog.BUTTON_CANCEL:
      case AlertDialog.BUTTON_CLOSE:
        if (this._callback != null) {
          resultEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_CANCEL, null, null);
          this._callback(this, resultEvent);
          resultEvent.recycle();
        }
        break;
    }
  }
};
