var InternalLinkButtonElementHandler = class extends AbstractButtonElementHandler {
  static {
    __name(this, "InternalLinkButtonElementHandler");
  }
  _link = "";
  initialize(landingView, windowModel, parts, genericWidget) {
    super.initialize(landingView, windowModel, parts, genericWidget);
    this._link = parts[2] ?? "";
  }
  onClick() {
    if (this._link.length > 0) {
      this.landingView.context.createLinkEvent(this._link);
    }
  }
};
