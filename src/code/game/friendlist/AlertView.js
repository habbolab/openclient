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
  constructor(friendList, xmlFileName, title = null) {
    this._friendList = friendList;
    this._xmlFileName = xmlFileName;
    this._title = title;
  }
  show() {
    let previousAlert = AlertView._alertsByXmlFileName.get(this._xmlFileName);
    previousAlert?.dispose();
    this._alertWindow = this.getAlert();
    if (this._title != null) {
      this._alertWindow.caption = this._title;
    }
    let content = this._alertWindow.content;
    let mainWindow = this._friendList?.view?.mainWindow ?? null;
    if (content != null) {
      this.setupContent(content);
    }
    let location = Util.getLocationRelativeTo(mainWindow, this._alertWindow.width, this._alertWindow.height);
    this._alertWindow.x = location.x;
    this._alertWindow.y = location.y;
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
  setupContent(content) {}
  onClose(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      this.dispose();
    }
  }
  getAlert() {
    let xmlWindow = this._friendList?.getXmlWindow(this._xmlFileName);
    if (xmlWindow == null) throw new Error(`Missing alert xml window: ${this._xmlFileName}`);
    let childByTag = xmlWindow.findChildByTag("close");
    if (childByTag != null) {
      childByTag.procedure = this.onClose.bind(this);
    }
    return xmlWindow;
  }
  get disposed() {
    return this._disposed;
  }
  get friendList() {
    return this._friendList;
  }
};
