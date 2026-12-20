var ClubPromoAlertView = class extends NavigatorAlertView {
  constructor(t, r, text, promoText) {
    super(t, "nav_promo_alert", r);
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
    let d = content?.findChildByName("promo_text");
    if (childByName3 != null) {
      childByName3.caption = this._text;
    }
    if (d != null) {
      d.caption = this._promoText;
    }
    childByName?.addEventListener(WindowMouseEvent.CLICK, this.onOk);
    childByName2?.addEventListener(WindowMouseEvent.CLICK, this.onPromo);
  }
  onOk = __name((t) => {
    this.dispose();
  }, "onOk");
  onPromo = __name((t) => {
    this.navigator?.openCatalogClubPage("ClubPromoAlertView");
    this.dispose();
  }, "onPromo");
};
