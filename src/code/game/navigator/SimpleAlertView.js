var SimpleAlertView = class extends AlertView {
  static {
    __name(this, "SimpleAlertView");
  }
  _text;
  constructor(navigator, titleKey, text) {
    super(navigator, "simple_alert", titleKey);
    this._text = text;
  }
  setupContent(content) {
    let childByName = content.findChildByName("body_text");
    let childByName2 = content.findChildByName("ok");
    if (childByName != null) {
      childByName.text = this._text;
    }
    if (childByName2 != null) {
      childByName2.procedure = this.onOk.bind(this);
    }
  }
  onOk(event, window) {
    if (event.type === WindowMouseEvent.CLICK) {
      this.dispose();
    }
  }
};
