var AbstractButtonElementHandler = class {
  static {
    __name(this, "AbstractButtonElementHandler");
  }
  _landingView = null;
  _window = null;
  get disposed() {
    return this._landingView == null;
  }
  get layoutName() {
    return "element_button";
  }
  get landingView() {
    return this._landingView;
  }
  get window() {
    return this._window;
  }
  dispose() {
    this._landingView = null;
    this._window = null;
  }
  initialize(landingView, window, r, genericWidget) {
    this._landingView = landingView;
    this._window = window;
    window.procedure = this.onButton;
    window.caption = "${" + (r[1] ?? "") + "}";
  }
  refresh() {}
  onClick() {}
  onButton = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      this.onClick();
    }
  }, "onButton");
};
