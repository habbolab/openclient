var Token = class Token {
  constructor(notification) {
    this._notification = notification;
  }
  static {
    __name(this, "Token");
  }
  static TITLE = "title";
  static MESSAGE = "message";
  static ICON_RECTANGLE = new FlashRectangle(0, 0, 25, 25);
  static _WINDOW_MANAGER;
  static _ASSETS;
  static _GAMES;
  static set WINDOWING(WINDOW_MANAGER) {
    this._WINDOW_MANAGER = WINDOW_MANAGER;
  }
  static set ASSETS(ASSETS) {
    this._ASSETS = ASSETS;
  }
  static set GAMES(GAMES) {
    this._GAMES = GAMES;
  }
  _icon = null;
  _window = null;
  _disposed = false;
  get typeCode() {
    return this._notification.typeCode;
  }
  get viewOnce() {
    return this._notification.viewOnce;
  }
  get notification() {
    return this._notification;
  }
  get iconElement() {
    return this._icon;
  }
  get windowElement() {
    return this._window;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    this._window?.dispose();
    this._window = null;
    this._icon?.dispose();
    this._icon = null;
    this._notification = null;
    this._disposed = true;
  }
  prepare(title, message, assetName, iconAssetUri) {
    this._window = Token._WINDOW_MANAGER.buildFromXML(Token._ASSETS.getAssetByName(assetName)?.content);
    let childByName = this._window?.findChildByName(Token.TITLE);
    let childByName2 = this._window?.findChildByName(Token.MESSAGE);
    if (childByName != null) {
      childByName.caption = title;
    }
    if (childByName2 != null) {
      childByName2.caption = message ?? "";
    }
    this._icon = Token._WINDOW_MANAGER.createWindow(
      `ICON_${this.typeCode}`,
      "",
      WindowType.WINDOW_TYPE_REGION,
      WindowStyle.WINDOW_STYLE_DEFAULT,
      WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR,
      Token.ICON_RECTANGLE,
    );
    if (this._icon != null) {
      this._icon.mouseThreshold = 0;
      let window = Token._WINDOW_MANAGER.createWindow(
        `BITMAP_${this.typeCode}`,
        "",
        WindowType.WINDOW_TYPE_STATIC_BITMAP_WRAPPER,
        WindowStyle.WINDOW_STYLE_DEFAULT,
        WindowParam.WINDOW_PARAM_NULL,
        Token.ICON_RECTANGLE,
      );
      if (window != null) {
        window.assetUri = iconAssetUri;
        this._icon.addChild(window);
      }
      if (Motions.getMotionByTarget(this._icon) == null) {
        Motions.runMotion(new DropBounce(this._icon, 600, 32));
      }
    }
  }
};
