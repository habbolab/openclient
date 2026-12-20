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
    let childByName2 = content?.findChildByName("promo_container");
    let childByName3 = content?.findChildByName("body_text");
    let promoTextWindow = content?.findChildByName("promo_text");
    if (childByName3 != null) {
      childByName3.caption = this._text;
    }
    if (promoTextWindow != null) {
      promoTextWindow.caption = this._promoText;
    }
    childByName?.addEventListener(WindowMouseEvent.CLICK, this.onOk);
    childByName2?.addEventListener(WindowMouseEvent.CLICK, this.onPromo);
  }
  onOk = __name((event) => {
    this.dispose();
  }, "onOk");
  onPromo = __name((event) => {
    this.navigator?.openCatalogClubPage("ClubPromoAlertView");
    this.dispose();
  }, "onPromo");
};
