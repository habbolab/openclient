var TextElementHandler = class {
  static {
    __name(this, "TextElementHandler");
  }
  _window = null;
  initialize(landingView, window, parts, genericWidget) {
    this._window = window;
    this.localizationKey = parts[1] ?? "";
    if (parts.length > 2) {
      this._window.width = Number.parseInt(parts[2]);
    }
    if (parts.length > 3 && parts[3] === "true") {
      this._window.border = true;
    }
  }
  refresh() {}
  set localizationKey(localizationKey) {
    if (this._window != null) {
      this._window.caption = "${" + localizationKey + "}";
    }
  }
};
