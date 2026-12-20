var ClubPromoAlertView = class extends NavigatorAlertView {
  constructor(navigator, title, text, promoText) {
    super(navigator, "nav_promo_alert", title);
    this._text = text;
    this._promoText = promoText;
  }
  static {
    __name(this, "ClubPromoAlertView");
  }
  setupAlertWindow(frameController) {
    let content = frameController.content;
    let childByName = content?.findChildByName("ok");
    let promoContainer = content?.findChildByName("promo_container");
    let bodyText = content?.findChildByName("body_text");
    let promoTextWindow = content?.findChildByName("promo_text");
    if (bodyText != null) {
      bodyText.caption = this._text;
    }
    if (promoTextWindow != null) {
      promoTextWindow.caption = this._promoText;
    }
    childByName?.addEventListener(WindowMouseEvent.CLICK, this.onOk);
    promoContainer?.addEventListener(WindowMouseEvent.CLICK, this.onPromo);
  }
  onOk = __name((event) => {
    this.dispose();
  }, "onOk");
  onPromo = __name((event) => {
    this.navigator?.openCatalogClubPage("ClubPromoAlertView");
    this.dispose();
  }, "onPromo");
};
