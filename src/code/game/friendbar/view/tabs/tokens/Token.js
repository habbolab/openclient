var Token = class Token {
  constructor(e) {
    this._notification = e;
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
  static set WINDOWING(e) {
    this._WINDOW_MANAGER = e;
  }
  static set ASSETS(e) {
    this._ASSETS = e;
  }
  static set GAMES(e) {
    this._GAMES = e;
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
  prepare(e, t, r, a) {
    this._window = Token._WINDOW_MANAGER.buildFromXML(Token._ASSETS.getAssetByName(r)?.content);
    let s = this._window?.findChildByName(Token.TITLE);
    let o = this._window?.findChildByName(Token.MESSAGE);
    if (s != null) {
      s.caption = e;
    }
    if (o != null) {
      o.caption = t ?? "";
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
      let d = Token._WINDOW_MANAGER.createWindow(
        `BITMAP_${this.typeCode}`,
        "",
        WindowType.WINDOW_TYPE_STATIC_BITMAP_WRAPPER,
        WindowStyle.WINDOW_STYLE_DEFAULT,
        WindowParam.WINDOW_PARAM_NULL,
        Token.ICON_RECTANGLE,
      );
      if (d != null) {
        d.assetUri = a;
        this._icon.addChild(d);
      }
      if (Motions.getMotionByTarget(this._icon) == null) {
        Motions.runMotion(new DropBounce(this._icon, 600, 32));
      }
    }
  }
};
