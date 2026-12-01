var SimpleAlertView = class extends AlertView {
  static {
    __name(this, "SimpleAlertView");
  }
  _text;
  constructor(e, t, r) {
    super(e, "simple_alert", t);
    this._text = r;
  }
  setupContent(e) {
    let t = e.findChildByName("body_text");
    let r = e.findChildByName("ok");
    if (t != null) {
      t.text = this._text;
    }
    if (r != null) {
      r.procedure = this.onOk.bind(this);
    }
  }
  onOk(e, t) {
    if (e.type === WindowMouseEvent.CLICK) {
      this.dispose();
    }
  }
};
