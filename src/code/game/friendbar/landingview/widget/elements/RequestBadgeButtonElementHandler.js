var RequestBadgeButtonElementHandler = class extends AbstractButtonElementHandler {
  static {
    __name(this, "RequestBadgeButtonElementHandler");
  }
  _badgeRequestCode = "";
  _isFloating = false;
  initialize(e, t, r, a) {
    super.initialize(e, t, r, a);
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
