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
  initialize(landingView, window, params, genericWidget) {
    this._landingView = landingView;
    this._window = window;
    this._isFloating = params[1] === "true";
    this._timeRemainingKey = params[4] ?? "";
    this._expiredKey = params[5] ?? "";
    this.setCaption(null);
    if (this._isFloating) {
      this._window.x = Number.parseInt(params[2] ?? "0");
      this._window.y = Number.parseInt(params[3] ?? "0");
    }
  }
  refresh() {}
  isFloating(isWideSlot) {
    return this._isFloating;
  }
  setTimer(seconds) {
    let countdownWidget = this._window?.findChildByName("countdown_widget");
    let widget = countdownWidget?.widget;
    if (countdownWidget != null) {
      countdownWidget.visible = seconds > 0;
    }
    if (widget != null) {
      widget.seconds = seconds;
    }
    this.setCaption(seconds > 0 ? this._timeRemainingKey : this._expiredKey);
  }
  setCaption(captionKey) {
    let timerCaptionText = this._window?.findChildByName("timer_caption_txt");
    let hasCaption = captionKey != null && captionKey !== "";
    if (timerCaptionText != null) {
      timerCaptionText.visible = hasCaption;
      if (hasCaption) {
        timerCaptionText.caption = "${" + captionKey + "}";
      }
    }
  }
};
