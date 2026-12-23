var WiredUISafetyWarningView = class WiredUISafetyWarningView {
  constructor(controller, onConfirm, isIgnoreWarning = false) {
    this._r3a0e42184da106 = isIgnoreWarning;
    this._roomEvents = controller;
    this._r99c4a6d22536b0 = onConfirm;
    let { assets, windowManager } = controller;
    let warningXml = assets.getAssetByName("wired_ui_safety_warning_xml").content;
    this._modalDialog = windowManager.buildModalDialogFromXML(warningXml);
    this._window = this._modalDialog.rootWindow;
    this._window.findChildByTag("close").visible = false;
    if (this._r3a0e42184da106) {
      this._window.caption = "${wired.ui.safety.ignore.title}";
      this.warningText.caption = "${wired.ui.safety.ignore.message}";
      this._r37af47399b9a47.caption = "${wired.ui.safety.ignore.note}";
      this.cancelButton.visible = true;
      this.cancelButton.addEventListener(WindowMouseEvent.CLICK, this.onCancel);
    }
    this._r37af47399b9a47.y = this.warningText.bottom + 10;
    this._rc00b2c0ed6ef83.y = this._r37af47399b9a47.bottom + 12;
    this.cancelButton.y = this._rc00b2c0ed6ef83.bottom + 6;
    this._window.height +=
      (this._r3a0e42184da106 ? this.cancelButton.bottom : this._rc00b2c0ed6ef83.bottom) +
      12 -
      this._window.content.height;
    this._window.center();
    this._window.activate();
    this._rc00b2c0ed6ef83.addEventListener(WindowMouseEvent.CLICK, this._r393724bfe530d8);
    this._rc00b2c0ed6ef83.disable();
    this._timer = new Timer(1e3, WiredUISafetyWarningView._r0b6e2d059f34e9);
    this._timer.addEventListener(TimerEvent.TIMER, this._re00b444b41f43e);
    this._re00b444b41f43e();
    this._timer.start();
  }
  static {
    __name(this, "WiredUISafetyWarningView");
  }
  static _r0b6e2d059f34e9 = 5;
  _roomEvents;
  _r99c4a6d22536b0;
  _modalDialog;
  _window;
  _timer;
  _re00b444b41f43e = __name(() => {
    let secondsLeft = WiredUISafetyWarningView._r0b6e2d059f34e9 - this._timer.currentCount;
    if (secondsLeft > 0) {
      this._rc00b2c0ed6ef83.caption = this._roomEvents.localization.getLocalizationWithParams(
        this._r3a0e42184da106 ? "wired.ui.safety.ignore.countdown" : "wired.ui.safety.countdown",
        "",
        "seconds",
        String(secondsLeft),
      );
    } else {
      this._rc00b2c0ed6ef83.caption = this._r3a0e42184da106
        ? "${wired.ui.safety.ignore.confirm}"
        : "${wired.ui.safety.acknowledge}";
      this._rc00b2c0ed6ef83.enable();
    }
  }, "_re00b444b41f43e");
  _r393724bfe530d8 = __name(() => {
    if (this._rc00b2c0ed6ef83.isEnabled()) {
      this._r99c4a6d22536b0();
      this.dispose();
    }
  }, "_r393724bfe530d8");
  onCancel = __name(() => {
    this.dispose();
  }, "onCancel");
  get disposed() {
    return this._modalDialog == null;
  }
  dispose() {
    if (!this.disposed) {
      this._timer.stop();
      this._timer.removeEventListener(TimerEvent.TIMER, this._re00b444b41f43e);
      this._rc00b2c0ed6ef83.removeEventListener(WindowMouseEvent.CLICK, this._r393724bfe530d8);
      this.cancelButton.removeEventListener(WindowMouseEvent.CLICK, this.onCancel);
      this._modalDialog.dispose();
      this._modalDialog = null;
      this._window = null;
      this._timer = null;
      this._r99c4a6d22536b0 = null;
      this._roomEvents = null;
    }
  }
  get warningText() {
    return this._window.findChildByName("warning_text");
  }
  get _r37af47399b9a47() {
    return this._window.findChildByName("session_note");
  }
  get cancelButton() {
    return this._window.findChildByName("cancel");
  }
  get _rc00b2c0ed6ef83() {
    return this._window.findChildByName("acknowledge");
  }
};
