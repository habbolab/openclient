var ClubBuyConfirmationDialog = class {
  constructor(e, t, r) {
    this._controller = e;
    this._offer = t;
    this._pageId = r;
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
    let e = this._controller.localization;
    let t = this._controller.getPurse();
<<<<<<< ours
    let subscriptionType = (t?.hasClubLeft ?? false) && t?.isVIP ? "extension." : "subscription.";
    let periodUnit = this._offer.months === 0 ? "days" : "months";
    let localizationKey = `catalog.vip.buy.confirm.${subscriptionType}${periodUnit}`;
    let periodCount = this._offer.months === 0 ? this._offer.extraDays : this._offer.months;
    e?.registerParameter(localizationKey, `num_${periodUnit}`, String(periodCount));
||||||| old release
    let r = (t?.hasClubLeft ?? false) && t?.isVIP ? "extension." : "subscription.";
    let a = this._offer.months === 0 ? "days" : "months";
    let s = `catalog.vip.buy.confirm.${r}${a}`;
    let o = this._offer.months === 0 ? this._offer.extraDays : this._offer.months;
    e?.registerParameter(s, `num_${a}`, String(o));
=======
    let r = (t?.hasClubLeft ?? false) && t?.isVIP ? "extension." : "subscription.";
    let a = this._offer.months === 0 ? "days" : "months";
    let n = `catalog.vip.buy.confirm.${r}${a}`;
    let o = this._offer.months === 0 ? this._offer.extraDays : this._offer.months;
    e?.registerParameter(n, `num_${a}`, String(o));
>>>>>>> new release
    let d = this._view.findChildByName("subscription_name");
    if (d != null) {
<<<<<<< ours
      d.caption = e?.getLocalization(localizationKey) ?? "";
||||||| old release
      d.caption = e?.getLocalization(s) ?? "";
=======
      d.caption = e?.getLocalization(n) ?? "";
>>>>>>> new release
    }
    e?.registerParameter("catalog.vip.buy.confirm.end_date", "day", String(this._offer.day));
    e?.registerParameter("catalog.vip.buy.confirm.end_date", "month", String(this._offer.month));
    e?.registerParameter("catalog.vip.buy.confirm.end_date", "year", String(this._offer.year));
    let c = this._view.findChildByName("purchase_cost_box");
    if (c != null) {
      this._controller.catalog.utils.showPriceInContainer(c, this._offer);
    }
  }
  setDisclaimerAccepted(accepted) {
    let t = this._view?.findChildByName("select_button");
    if (t != null) {
      if (accepted) {
        t.enable();
      } else {
        t.disable();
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
