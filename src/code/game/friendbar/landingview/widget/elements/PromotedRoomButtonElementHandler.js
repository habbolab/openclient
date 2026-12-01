var PromotedRoomButtonElementHandler = class extends AbstractButtonElementHandler {
  static {
    __name(this, "PromotedRoomButtonElementHandler");
  }
  _categoryCode = "";
  initialize(e, t, r, a) {
    super.initialize(e, t, r, a);
    this._categoryCode = r[2] ?? "";
  }
  onClick() {
    this.landingView.goToRoom(this._categoryCode);
  }
};
