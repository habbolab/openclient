var OpenedToWebPopup = class {
  static {
    __name(this, "OpenedToWebPopup");
  }
  _friendList;
  _alertWindow = null;
  _timer = null;
  constructor(friendList) {
    this._friendList = friendList;
  }
  show(x, y) {
    if (this._alertWindow != null) {
      this.close(null);
    }
    this._alertWindow = this.getOpenedToWebAlert();
    this._timer?.stop();
    this._timer = new Timer(2e3, 1);
    this._timer.addEventListener(TimerEvent.TIMER, this.close.bind(this));
    this._timer.start();
    this._alertWindow.x = x;
    this._alertWindow.y = y;
  }
  close(event) {
    this._alertWindow?.destroy();
    this._alertWindow = null;
  }
  getOpenedToWebAlert() {
    let xmlWindow = this._friendList.getXmlWindow("opened_to_web_popup");
    if (xmlWindow == null) throw new Error("Missing opened_to_web_popup xml window.");
    this._friendList.refreshButton(xmlWindow, "opened_to_web", true, null, 0);
    return xmlWindow;
  }
};
