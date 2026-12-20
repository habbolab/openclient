var ConfirmDialogView = class {
  constructor(navigator, onOkCallback, caption, message) {
    this._onOkCallback = onOkCallback;
    this._window = navigator.getXmlWindow("ros_confirm");
    this._window?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onCancel);
    this._window?.findChildByName("ok")?.addEventListener(WindowMouseEvent.CLICK, this.onOk);
    if (this._window != null) {
      this._window.caption = caption;
      let messageField = this._window.findChildByName("message");
      if (messageField != null) {
        messageField.caption = message;
      }
      let location = NavigatorUtil.getLocationRelativeTo(this._window.desktop, this._window.width, this._window.height);
      this._window.x = location.x;
      this._window.y = location.y;
      this._window.visible = true;
      this._window.activate();
    }
  }
  static {
    __name(this, "ConfirmDialogView");
  }
  _window;
  get disposed() {
    return this._window == null;
  }
  dispose() {
    if (this._window != null) {
      this._window.destroy();
      this._window = null;
    }
    this._onOkCallback = null;
  }
  onCancel = __name(() => {
    this.dispose();
  }, "onCancel");
  onOk = __name(() => {
    this._onOkCallback?.();
    this.dispose();
  }, "onOk");
};
