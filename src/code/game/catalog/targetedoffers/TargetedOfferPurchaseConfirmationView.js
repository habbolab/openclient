var TargetedOfferPurchaseConfirmationView = class extends OfferView {
  constructor(offerController, targetedOffer, quantity) {
    super(offerController, targetedOffer);
    this._quantity = quantity;
    let content = this._controller?.catalog.assets.getAssetByName("targeted_offer_purchase_confirmation_xml")?.content;
    if (
      content == null ||
      this._controller == null ||
      ((this._window = this._controller.catalog.windowManager.buildFromXML(content)),
      this._window == null || this._offer == null)
    )
      return;
    if (this._controller.catalog.getBoolean("disclaimer.credit_spending.enabled")) {
      this.setDisclaimerAccepted(false);
    } else {
      this._window.findChildByName("disclaimer")?.dispose();
      this.setDisclaimerAccepted(true);
    }
    let productName = this._window.findChildByName("product_name");
    let purchaseCostBox = this._window.findChildByName("purchase_cost_box");
    let quantityText = this._window.findChildByName("quantity");
    if (productName != null) {
      productName.text = this.getLocalization(this._offer.title);
    }
    if (purchaseCostBox != null) {
      this._controller.catalog.utils.showPriceInContainer(purchaseCostBox, this._offer, this._quantity);
    }
    if (quantityText != null && this._controller.catalog.multiplePurchaseEnabled && this._quantity > 1) {
      quantityText.text = `X ${this._quantity}`;
    }
    this._window.procedure = this.onInput;
    this._window.center();
  }
  static {
    __name(this, "TargetedOfferPurchaseConfirmationView");
  }
  setDisclaimerAccepted(accepted) {
    let selectButton = this._window?.findChildByName("select_button");
    if (selectButton != null) {
      if (accepted) {
        selectButton.enable();
      } else {
        selectButton.disable();
      }
    }
  }
  onInput = __name((event, target) => {
    if (!(event.type !== WindowMouseEvent.DOWN || this._controller == null || this._offer == null))
      switch (target.name) {
        case "spending_disclaimer":
          this.setDisclaimerAccepted(target.isSelected);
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
