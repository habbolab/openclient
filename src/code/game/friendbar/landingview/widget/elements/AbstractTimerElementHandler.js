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
  initialize(e, t, r, a) {
    this._landingView = e;
    this._window = t;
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
    let t = this._window?.findChildByName("countdown_widget");
    let r = t?.widget;
    if (t != null) {
      t.visible = e > 0;
    }
    if (r != null) {
      r.seconds = e;
    }
    this.setCaption(e > 0 ? this._timeRemainingKey : this._expiredKey);
  }
  setCaption(e) {
    let t = this._window?.findChildByName("timer_caption_txt");
    let r = e != null && e !== "";
    if (t != null) {
      t.visible = r;
      if (r) {
        t.caption = "${" + e + "}";
      }
    }
  }
};
