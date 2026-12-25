var ConfirmDialog = class extends AlertDialog {
  static {
    __name(this, "ConfirmDialog");
  }
  constructor(windowManagerComponent, xml, title, summary, flags, callback, modal) {
    super(windowManagerComponent, xml, title, summary, flags, callback, modal);
  }
  addIllustration(assetUri) {
    let window = this._window;
    let description = window?.findChildByTag("DESCRIPTION");
    let okButton = window?.findChildByName(AlertDialog.BUTTON_OK);
    if (!window?.content || !description || !okButton || window.findChildByName("_alert_illustration")) return;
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
    let onIllustrationResized = __name(() => {
      if (!(!illustration.bitmapData || !illustration.width || !illustration.height)) {
        illustration.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, onIllustrationResized);
        queueMicrotask(() => {
          if (window.disposed || illustration.disposed) return;
          illustration.fitSizeToContents = false;
          let maxHeight = Math.min(72, okButton.y - description.y - 8);
          let scale = Math.min(1, 96 / illustration.width, maxHeight / illustration.height);
          illustration.stretchedX = illustration.stretchedY = true;
          illustration.width = Math.max(1, Math.round(illustration.width * scale));
          illustration.height = Math.max(1, Math.round(illustration.height * scale));
          let offsetX = illustration.width + 12;
          window.width += offsetX;
          illustration.x = description.x;
          illustration.y = description.y + Math.floor((maxHeight - illustration.height) / 2);
          description.x += offsetX;
          okButton.x += offsetX;
          window.center();
        });
      }
    }, "onIllustrationResized_");
    illustration.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, onIllustrationResized);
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
