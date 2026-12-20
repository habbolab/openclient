var SimpleAlertView = class extends AlertView {
  static {
    __name(this, "SimpleAlertView");
  }
  _text;
  constructor(e, t, text) {
    super(e, "simple_alert", t);
    this._text = text;
  }
  setupContent(e) {
    let childByName = e.findChildByName("body_text");
    let childByName2 = e.findChildByName("ok");
    if (childByName != null) {
      childByName.text = this._text;
    }
    if (childByName2 != null) {
      childByName2.procedure = this.onOk.bind(this);
    }
  }
  onOk(e, t) {
    if (e.type === WindowMouseEvent.CLICK) {
      this.dispose();
    }
  }
};
