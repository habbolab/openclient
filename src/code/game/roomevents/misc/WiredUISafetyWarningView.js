var WiredUISafetyWarningView = class WiredUISafetyWarningView {
  static {
    __name(this, "WiredUISafetyWarningView");
  }
  static _r0b6e2d059f34e9 = 5;
  _controller;
  _modalDialog;
  _window;
  _timer;
  constructor(controller) {
    this._controller = controller;
    let { assets: roomEvents, windowManager: roomEvents2 } = controller.roomEvents;
    let content = roomEvents.getAssetByName("wired_ui_safety_warning_xml").content;
    this._modalDialog = roomEvents2.buildModalDialogFromXML(content);
    this._window = this._modalDialog.rootWindow;
    this._window.findChildByTag("close").visible = false;
    this._r37af47399b9a47.y = this.warningText.bottom + 10;
    this._rc00b2c0ed6ef83.y = this._r37af47399b9a47.bottom + 12;
    this._window.height += this._rc00b2c0ed6ef83.bottom + 12 - this._window.content.height;
    this._window.center();
    this._window.activate();
    this._rc00b2c0ed6ef83.addEventListener(WindowMouseEvent.CLICK, this._r393724bfe530d8);
    this._rc00b2c0ed6ef83.disable();
    this._timer = new Timer(1e3, WiredUISafetyWarningView._r0b6e2d059f34e9);
    this._timer.addEventListener(TimerEvent.TIMER, this._re00b444b41f43e);
    this._re00b444b41f43e();
    this._timer.start();
  }
  _re00b444b41f43e = __name(() => {
    let secondsLeft = WiredUISafetyWarningView._r0b6e2d059f34e9 - this._timer.currentCount;
    if (secondsLeft > 0) {
      this._rc00b2c0ed6ef83.caption = this._controller.roomEvents.localization.getLocalizationWithParams(
        "wired.ui.safety.countdown",
        "",
        "seconds",
        String(secondsLeft),
      );
    } else {
      this._rc00b2c0ed6ef83.caption = "${wired.ui.safety.acknowledge}";
      this._rc00b2c0ed6ef83.enable();
    }
  }, "_re00b444b41f43e");
  _r393724bfe530d8 = __name(() => {
    if (this._rc00b2c0ed6ef83.isEnabled()) {
      this._controller._rbbde012525ef32();
    }
  }, "_r393724bfe530d8");
  get disposed() {
    return this._modalDialog == null;
  }
  dispose() {
    if (!this.disposed) {
      this._timer.stop();
      this._timer.removeEventListener(TimerEvent.TIMER, this._re00b444b41f43e);
      this._rc00b2c0ed6ef83.removeEventListener(WindowMouseEvent.CLICK, this._r393724bfe530d8);
      this._modalDialog.dispose();
      this._modalDialog = null;
      this._window = null;
      this._timer = null;
      this._controller = null;
    }
  }
  get warningText() {
    return this._window.findChildByName("warning_text");
  }
  get _r37af47399b9a47() {
    return this._window.findChildByName("session_note");
  }
  get _rc00b2c0ed6ef83() {
    return this._window.findChildByName("acknowledge");
  }
};
