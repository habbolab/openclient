var RequestBadgeButtonElementHandler = class extends AbstractButtonElementHandler {
  static {
    __name(this, "RequestBadgeButtonElementHandler");
  }
  _badgeRequestCode = "";
  _isFloating = false;
  initialize(landingView, windowModel, parts, genericWidget) {
    super.initialize(landingView, windowModel, parts, genericWidget);
    this._badgeRequestCode = parts[2] ?? "";
    this._isFloating = parts[3] === "true";
  }
  isFloating(isWideSlot) {
    return this._isFloating;
  }
  onClick() {
    this.landingView.requestBadge(this._badgeRequestCode);
    this.landingView.tracking?.trackGoogle("landingView", `click_requestbadge_${this._badgeRequestCode}`);
  }
};
