var NavigatorAlertView = class NavigatorAlertView {
  constructor(navigator, xmlFileName, title = null) {
    this._navigator = navigator;
    this._xmlFileName = xmlFileName;
    this._title = title;
  }
  static {
    __name(this, "AlertView");
  }
  static _openAlertViews = new Map();
  _alertFrame = null;
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  get navigator() {
    return this._navigator;
  }
  show() {
    (NavigatorAlertView._openAlertViews.get(this._xmlFileName) ?? null)?.dispose();
    let alertWindow = this.getAlertWindow();
    if (alertWindow == null) return;
    this._alertFrame = alertWindow;
    if (this._title != null) {
      this._alertFrame.caption = this._title;
    }
    this.setupAlertWindow(this._alertFrame);
    let r = NavigatorUtil.getLocationRelativeTo(
      this._alertFrame.desktop,
      this._alertFrame.width,
      this._alertFrame.height,
    );
    this._alertFrame.x = r.x;
    this._alertFrame.y = r.y;
    NavigatorAlertView._openAlertViews.set(this._xmlFileName, this);
    this._alertFrame.activate();
  }
  dispose() {
    if (!this._disposed) {
      if (NavigatorAlertView._openAlertViews.get(this._xmlFileName) === this) {
        NavigatorAlertView._openAlertViews.set(this._xmlFileName, null);
      }
      this._disposed = true;
      this._alertFrame?.destroy();
      this._alertFrame = null;
      this._navigator = null;
    }
  }
  setupAlertWindow(e) {}
  onClose = __name((e) => {
    this.dispose();
  }, "onClose");
  getAlertWindow() {
    let xmlWindow = this._navigator?.getXmlWindow(this._xmlFileName, 2);
    xmlWindow?.findChildByTag("close")?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
    return xmlWindow;
  }
  static findAlertView(e) {
    for (let t of NavigatorAlertView._openAlertViews.values()) if (t?._alertFrame === e) return t;
    return null;
  }
};
