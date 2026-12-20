var RequestBadgeButtonElementHandler = class extends AbstractButtonElementHandler {
  static {
    __name(this, "RequestBadgeButtonElementHandler");
  }
  _badgeRequestCode = "";
  _isFloating = false;
  initialize(landingView, windowModel, r, genericWidget) {
    super.initialize(landingView, windowModel, r, genericWidget);
    this._badgeRequestCode = r[2] ?? "";
    this._isFloating = r[3] === "true";
  }
  isFloating(e) {
    return this._isFloating;
  }
  onClick() {
    this.landingView.requestBadge(this._badgeRequestCode);
    this.landingView.tracking?.trackGoogle("landingView", `click_requestbadge_${this._badgeRequestCode}`);
  }
};
