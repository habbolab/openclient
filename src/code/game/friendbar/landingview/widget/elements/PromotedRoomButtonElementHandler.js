var PromotedRoomButtonElementHandler = class extends AbstractButtonElementHandler {
  static {
    __name(this, "PromotedRoomButtonElementHandler");
  }
  _categoryCode = "";
  initialize(landingView, windowModel, parts, genericWidget) {
    super.initialize(landingView, windowModel, parts, genericWidget);
    this._categoryCode = parts[2] ?? "";
  }
  onClick() {
    this.landingView.goToRoom(this._categoryCode);
  }
};
