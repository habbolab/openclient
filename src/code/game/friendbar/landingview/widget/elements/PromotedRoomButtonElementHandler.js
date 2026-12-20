var PromotedRoomButtonElementHandler = class extends AbstractButtonElementHandler {
  static {
    __name(this, "PromotedRoomButtonElementHandler");
  }
  _categoryCode = "";
  initialize(landingView, windowModel, r, genericWidget) {
    super.initialize(landingView, windowModel, r, genericWidget);
    this._categoryCode = r[2] ?? "";
  }
  onClick() {
    this.landingView.goToRoom(this._categoryCode);
  }
};
