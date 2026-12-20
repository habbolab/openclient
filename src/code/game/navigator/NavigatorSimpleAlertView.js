var NavigatorSimpleAlertView = class extends NavigatorAlertView {
  constructor(t, r, text) {
    super(t, "nav_simple_alert", r);
    this._text = text;
  }
  static {
    __name(this, "SimpleAlertView");
  }
  setupAlertWindow(t) {
    let content = t.content;
    let childByName = content?.findChildByName("body_text");
    let childByName2 = content?.findChildByName("ok");
    if (childByName != null) {
      childByName.text = this._text;
    }
    childByName2?.addEventListener(WindowMouseEvent.CLICK, this.onOk);
    t.tags.push("SimpleAlertView");
  }
  onOk = __name((t) => {
    this.dispose();
  }, "onOk");
};
