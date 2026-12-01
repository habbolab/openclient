var TargetedOfferPurchaseConfirmationView = class extends OfferView {
  constructor(t, r, a) {
    super(t, r);
    this._quantity = a;
    let s = this._controller?.catalog.assets.getAssetByName("targeted_offer_purchase_confirmation_xml")?.content;
    if (
      s == null ||
      this._controller == null ||
      ((this._window = this._controller.catalog.windowManager.buildFromXML(s)),
      this._window == null || this._offer == null)
    )
      return;
    if (this._controller.catalog.getBoolean("disclaimer.credit_spending.enabled")) {
      this.setDisclaimerAccepted(false);
    } else {
      this._window.findChildByName("disclaimer")?.dispose();
      this.setDisclaimerAccepted(true);
    }
    let o = this._window.findChildByName("product_name");
    let d = this._window.findChildByName("purchase_cost_box");
    let c = this._window.findChildByName("quantity");
    if (o != null) {
      o.text = this.getLocalization(this._offer.title);
    }
    if (d != null) {
      this._controller.catalog.utils.showPriceInContainer(d, this._offer, this._quantity);
    }
    if (c != null && this._controller.catalog.multiplePurchaseEnabled && this._quantity > 1) {
      c.text = `X ${this._quantity}`;
    }
    this._window.procedure = this.onInput;
    this._window.center();
  }
  static {
    __name(this, "TargetedOfferPurchaseConfirmationView");
  }
  setDisclaimerAccepted(t) {
    let r = this._window?.findChildByName("select_button");
    if (r != null) {
      if (t) {
        r.enable();
      } else {
        r.disable();
      }
    }
  }
  onInput = __name((t, r) => {
    if (!(t.type !== WindowMouseEvent.DOWN || this._controller == null || this._offer == null))
      switch (r.name) {
        case "spending_disclaimer":
          this.setDisclaimerAccepted(r.isSelected);
          break;
        case "header_button_close":
        case "cancel_button":
          this._controller.maximizeOffer(this._offer);
          break;
        case "buy_button":
          this._controller.purchaseTargetedOffer(this._offer, this._quantity);
          break;
      }
  }, "onInput");
};
