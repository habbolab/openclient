var ClubBuyConfirmationDialog = class {
  constructor(controller, offer, pageId) {
    this._controller = controller;
    this._offer = offer;
    this._pageId = pageId;
    this.showConfirmation();
  }
  static {
    __name(this, "ClubBuyConfirmationDialog");
  }
  _view = null;
  dispose() {
    this._controller = null;
    this._offer = null;
    this._view?.dispose();
    this._view = null;
  }
  showConfirmation() {
    if (
      this._offer == null ||
      this._controller?.catalog == null ||
      ((this._view = this._controller.catalog.utils.createWindow("club_buy_confirmation")), this._view == null)
    )
      return;
    this._view.procedure = this.windowEventHandler;
    this._view.center();
    if (this._controller.catalog.getBoolean("disclaimer.credit_spending.enabled")) {
      this.setDisclaimerAccepted(false);
    } else {
      this._view.findChildByName("disclaimer")?.dispose();
      this.setDisclaimerAccepted(true);
    }
    let localization = this._controller.localization;
    let purse = this._controller.getPurse();
    let subscriptionType = (purse?.hasClubLeft ?? false) && purse?.isVIP ? "extension." : "subscription.";
    let periodUnit = this._offer.months === 0 ? "days" : "months";
    let localizationKey = `catalog.vip.buy.confirm.${subscriptionType}${periodUnit}`;
    let periodCount = this._offer.months === 0 ? this._offer.extraDays : this._offer.months;
    localization?.registerParameter(localizationKey, `num_${periodUnit}`, String(periodCount));
    let subscriptionName = this._view.findChildByName("subscription_name");
    if (subscriptionName != null) {
      subscriptionName.caption = localization?.getLocalization(localizationKey) ?? "";
    }
    localization?.registerParameter("catalog.vip.buy.confirm.end_date", "day", String(this._offer.day));
    localization?.registerParameter("catalog.vip.buy.confirm.end_date", "month", String(this._offer.month));
    localization?.registerParameter("catalog.vip.buy.confirm.end_date", "year", String(this._offer.year));
    let purchaseCostBox = this._view.findChildByName("purchase_cost_box");
    if (purchaseCostBox != null) {
      this._controller.catalog.utils.showPriceInContainer(purchaseCostBox, this._offer);
    }
  }
  setDisclaimerAccepted(accepted) {
    let selectButton = this._view?.findChildByName("select_button");
    if (selectButton != null) {
      if (accepted) {
        selectButton.enable();
      } else {
        selectButton.disable();
      }
    }
  }
  windowEventHandler = __name((windowEvent, windowElement) => {
    let mouseEvent = windowEvent;
    let target = windowElement;
    if (!(
      mouseEvent == null ||
      target == null ||
      this._controller == null ||
      this._offer == null ||
      (mouseEvent.type !== WindowMouseEvent.CLICK && mouseEvent.type !== WindowMouseEvent.DOUBLE_CLICK)
    ))
      switch (target.name) {
        case "spending_disclaimer":
          this.setDisclaimerAccepted(target.isSelected);
          break;
        case "select_button":
          this._controller.catalog?.doNotCloseAfterVipPurchase();
          this._controller.confirmSelection(this._offer, this._pageId);
          break;
        case "header_button_close":
        case "cancel_button":
          this._controller.catalog?.forgetPageDuringVipPurchase();
          this._controller.closeConfirmation();
          break;
        default:
          break;
      }
  }, "windowEventHandler");
};
