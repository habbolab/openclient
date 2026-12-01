var ClubPromoAlertView = class extends NavigatorAlertView {
  constructor(t, r, a, s) {
    super(t, "nav_promo_alert", r);
    this._text = a;
    this._promoText = s;
  }
  static {
    __name(this, "ClubPromoAlertView");
  }
  setupAlertWindow(t) {
    let r = t.content;
    let a = r?.findChildByName("ok");
    let s = r?.findChildByName("promo_container");
    let o = r?.findChildByName("body_text");
    let d = r?.findChildByName("promo_text");
    if (o != null) {
      o.caption = this._text;
    }
    if (d != null) {
      d.caption = this._promoText;
    }
    a?.addEventListener(WindowMouseEvent.CLICK, this.onOk);
    s?.addEventListener(WindowMouseEvent.CLICK, this.onPromo);
  }
  onOk = __name((t) => {
    this.dispose();
  }, "onOk");
  onPromo = __name((t) => {
    this.navigator?.openCatalogClubPage("ClubPromoAlertView");
    this.dispose();
  }, "onPromo");
};
