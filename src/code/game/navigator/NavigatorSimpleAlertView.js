var NavigatorSimpleAlertView = class extends NavigatorAlertView {
  constructor(t, r, a) {
    super(t, "nav_simple_alert", r);
    this._text = a;
  }
  static {
    __name(this, "SimpleAlertView");
  }
  setupAlertWindow(t) {
    let r = t.content;
    let a = r?.findChildByName("body_text");
    let s = r?.findChildByName("ok");
    if (a != null) {
      a.text = this._text;
    }
    s?.addEventListener(WindowMouseEvent.CLICK, this.onOk);
    t.tags.push("SimpleAlertView");
  }
  onOk = __name((t) => {
    this.dispose();
  }, "onOk");
};
