var BuyVipButtonElementHandler = class extends AbstractButtonElementHandler {
  static {
    __name(this, "BuyVipButtonElementHandler");
  }
  onClick() {
    this.landingView.catalog?.openClubCenter();
  }
};
