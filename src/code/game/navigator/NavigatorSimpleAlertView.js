var NavigatorSimpleAlertView = class extends NavigatorAlertView {
  constructor(navigator, titleKey, text) {
    super(navigator, "nav_simple_alert", titleKey);
    this._text = text;
  }
  static {
    __name(this, "SimpleAlertView");
  }
  setupAlertWindow(window) {
    let content = window.content;
    let bodyText = content?.findChildByName("body_text");
    let childByName2 = content?.findChildByName("ok");
    if (bodyText != null) {
      bodyText.text = this._text;
    }
    childByName2?.addEventListener(WindowMouseEvent.CLICK, this.onOk);
    window.tags.push("SimpleAlertView");
  }
  onOk = __name((event) => {
    this.dispose();
  }, "onOk");
};
