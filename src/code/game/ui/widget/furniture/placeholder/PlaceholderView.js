var PlaceholderView = class {
  constructor(assetSource, windowManager) {
    this._assetSource = assetSource;
    this._windowManager = windowManager;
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
    let assetByName =
      this._assetSource?.getAssetByName("placeholder_xml") ?? this._assetSource?.getAssetByName("placeholder");
    if (
      assetByName?.content == null ||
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
    this._window.buildFromXML(assetByName.content);
    this._window.tags.push("habbo_help_window");
    this._window.background = true;
    this._window.color = 33554431;
    let childByTag = this._window.findChildByTag("close");
    if (childByTag != null) {
      childByTag.procedure = this.onWindowClose;
    }
  }
  onWindowClose = __name((windowEvent, windowModel) => {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this.hideWindow();
    }
  }, "onWindowClose");
};
