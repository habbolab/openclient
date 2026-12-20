var AbstractTimerElementHandler = class {
  static {
    __name(this, "AbstractTimerElementHandler");
  }
  _landingView = null;
  _window = null;
  _isFloating = false;
  _timeRemainingKey = "";
  _expiredKey = "";
  get disposed() {
    return this._landingView == null;
  }
  get layoutName() {
    return "element_timer";
  }
  get landingView() {
    return this._landingView;
  }
  dispose() {
    this._landingView = null;
    this._window = null;
  }
  initialize(landingView, window, r, genericWidget) {
    this._landingView = landingView;
    this._window = window;
    this._isFloating = r[1] === "true";
    this._timeRemainingKey = r[4] ?? "";
    this._expiredKey = r[5] ?? "";
    this.setCaption(null);
    if (this._isFloating) {
      this._window.x = Number.parseInt(r[2] ?? "0");
      this._window.y = Number.parseInt(r[3] ?? "0");
    }
  }
  refresh() {}
  isFloating(e) {
    return this._isFloating;
  }
  setTimer(e) {
    let childByName = this._window?.findChildByName("countdown_widget");
    let widget = childByName?.widget;
    if (childByName != null) {
      childByName.visible = e > 0;
    }
    if (widget != null) {
      widget.seconds = e;
    }
    this.setCaption(e > 0 ? this._timeRemainingKey : this._expiredKey);
  }
  setCaption(e) {
    let childByName = this._window?.findChildByName("timer_caption_txt");
    let r = e != null && e !== "";
    if (childByName != null) {
      childByName.visible = r;
      if (r) {
        childByName.caption = "${" + e + "}";
      }
    }
  }
};
