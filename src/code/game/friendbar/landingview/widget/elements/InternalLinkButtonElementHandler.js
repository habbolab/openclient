var InternalLinkButtonElementHandler = class extends AbstractButtonElementHandler {
  static {
    __name(this, "InternalLinkButtonElementHandler");
  }
  _link = "";
  initialize(e, t, r, a) {
    super.initialize(e, t, r, a);
    this._link = r[2] ?? "";
  }
  onClick() {
    if (this._link.length > 0) {
      this.landingView.context.createLinkEvent(this._link);
    }
  }
};
