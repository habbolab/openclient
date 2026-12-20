var TextElementHandler = class {
  static {
    __name(this, "TextElementHandler");
  }
  _window = null;
  initialize(landingView, window, r, genericWidget) {
    this._window = window;
    this.localizationKey = r[1] ?? "";
    if (r.length > 2) {
      this._window.width = Number.parseInt(r[2]);
    }
    if (r.length > 3 && r[3] === "true") {
      this._window.border = true;
    }
  }
  refresh() {}
  set localizationKey(e) {
    if (this._window != null) {
      this._window.caption = "${" + e + "}";
    }
  }
};
