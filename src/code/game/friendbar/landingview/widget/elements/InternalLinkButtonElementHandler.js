var InternalLinkButtonElementHandler = class extends AbstractButtonElementHandler {
  static {
    __name(this, "InternalLinkButtonElementHandler");
  }
  _link = "";
  initialize(landingView, windowModel, r, genericWidget) {
    super.initialize(landingView, windowModel, r, genericWidget);
    this._link = r[2] ?? "";
  }
  onClick() {
    if (this._link.length > 0) {
      this.landingView.context.createLinkEvent(this._link);
    }
  }
};
