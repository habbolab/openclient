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
    let r = (t?.hasClubLeft ?? false) && t?.isVIP ? "extension." : "subscription.";
    let a = this._offer.months === 0 ? "days" : "months";
    let s = `catalog.vip.buy.confirm.${r}${a}`;
    let o = this._offer.months === 0 ? this._offer.extraDays : this._offer.months;
    e?.registerParameter(s, `num_${a}`, String(o));
    let d = this._view.findChildByName("subscription_name");
    if (d != null) {
      d.caption = e?.getLocalization(s) ?? "";
    }
    e?.registerParameter("catalog.vip.buy.confirm.end_date", "day", String(this._offer.day));
    e?.registerParameter("catalog.vip.buy.confirm.end_date", "month", String(this._offer.month));
    e?.registerParameter("catalog.vip.buy.confirm.end_date", "year", String(this._offer.year));
    let c = this._view.findChildByName("purchase_cost_box");
    if (c != null) {
      this._controller.catalog.utils.showPriceInContainer(c, this._offer);
    }
  }
  setDisclaimerAccepted(e) {
    let t = this._view?.findChildByName("select_button");
    if (t != null) {
      if (e) {
        t.enable();
      } else {
        t.disable();
      }
    }
  }
  windowEventHandler = __name((e, t) => {
    let r = e;
    let a = t;
    if (!(
      r == null ||
      a == null ||
      this._controller == null ||
      this._offer == null ||
      (r.type !== WindowMouseEvent.CLICK && r.type !== WindowMouseEvent.DOUBLE_CLICK)
    ))
      switch (a.name) {
        case "spending_disclaimer":
          this.setDisclaimerAccepted(a.isSelected);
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
