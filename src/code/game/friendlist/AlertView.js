var AlertView = class AlertView {
  static {
    __name(this, "AlertView");
  }
  static _alertsByXmlFileName = new globalThis.Map();
  _friendList;
  _alertWindow = null;
  _xmlFileName;
  _title;
  _disposed = false;
  constructor(e, t, r = null) {
    this._friendList = e;
    this._xmlFileName = t;
    this._title = r;
  }
  show() {
    let e = AlertView._alertsByXmlFileName.get(this._xmlFileName);
    e?.dispose();
    this._alertWindow = this.getAlert();
    if (this._title != null) {
      this._alertWindow.caption = this._title;
    }
    let t = this._alertWindow.content;
    let r = this._friendList?.view?.mainWindow ?? null;
    if (t != null) {
      this.setupContent(t);
    }
    let a = Util.getLocationRelativeTo(r, this._alertWindow.width, this._alertWindow.height);
    this._alertWindow.x = a.x;
    this._alertWindow.y = a.y;
    AlertView._alertsByXmlFileName.set(this._xmlFileName, this._alertWindow);
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      if (this._alertWindow != null) {
        this._alertWindow.destroy();
        this._alertWindow = null;
      }
      this._friendList = null;
    }
  }
  setupContent(e) {}
  onClose(e, t) {
    if (e.type === WindowMouseEvent.CLICK) {
      this.dispose();
    }
  }
  getAlert() {
    let e = this._friendList?.getXmlWindow(this._xmlFileName);
    if (e == null) throw new Error(`Missing alert xml window: ${this._xmlFileName}`);
    let t = e.findChildByTag("close");
    if (t != null) {
      t.procedure = this.onClose.bind(this);
    }
    return e;
  }
  get disposed() {
    return this._disposed;
  }
  get friendList() {
    return this._friendList;
  }
};
