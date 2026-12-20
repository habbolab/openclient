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
    let bodyText = content.findChildByName("body_text");
    let okButton = content.findChildByName("ok");
    if (bodyText != null) {
      bodyText.text = this._text;
    }
    if (okButton != null) {
      okButton.procedure = this.onOk.bind(this);
    }
  }
  onOk(event, window) {
    if (event.type === WindowMouseEvent.CLICK) {
      this.dispose();
    }
  }
};
