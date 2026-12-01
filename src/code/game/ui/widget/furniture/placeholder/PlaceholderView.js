var PlaceholderView = class {
  constructor(e, t) {
    this._assetSource = e;
    this._windowManager = t;
  }
  static {
    __name(this, "PlaceholderView");
  }
  _window = null;
  dispose() {
    this._window?.dispose();
    this._window = null;
  }
  toggleWindow() {
    if (this._window != null && this._window.visible) {
      this.hideWindow();
    } else {
      this.showWindow();
    }
  }
  showWindow() {
    if (this._window == null) {
      this.createWindow();
    }
    if (this._window != null) {
      this._window.visible = true;
      this._window.x = 200;
    }
  }
  hideWindow() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  createWindow() {
    let e = this._assetSource?.getAssetByName("placeholder_xml") ?? this._assetSource?.getAssetByName("placeholder");
    if (
      e?.content == null ||
      this._windowManager == null ||
      ((this._window = this._windowManager.createWindow(
        "habbohelp_window",
        "",
        HabboWindowType.CONTAINER,
        HabboWindowStyle.NULL,
        HabboWindowParam.EXPAND_TO_ACCOMMODATE_CHILDREN | HabboWindowParam.INPUT_EVENT_PROCESSOR,
        new FlashRectangle(-300, 300, 10, 10),
        null,
      )),
      this._window == null)
    )
      return;
    this._window.buildFromXML(e.content);
    this._window.tags.push("habbo_help_window");
    this._window.background = true;
    this._window.color = 33554431;
    let t = this._window.findChildByTag("close");
    if (t != null) {
      t.procedure = this.onWindowClose;
    }
  }
  onWindowClose = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.hideWindow();
    }
  }, "onWindowClose");
};
