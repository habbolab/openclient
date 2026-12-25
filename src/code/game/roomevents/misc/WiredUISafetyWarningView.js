var WiredUISafetyWarningView = class WiredUISafetyWarningView {
  constructor(controller, onConfirm, isIgnoreWarning = false) {
    this._isIgnoreWarning = isIgnoreWarning;
    this._roomEvents = controller;
    this._onConfirm = onConfirm;
    let { assets, windowManager } = controller;
    let warningXml = assets.getAssetByName("wired_ui_safety_warning_xml").content;
    this._modalDialog = windowManager.buildModalDialogFromXML(warningXml);
    this._window = this._modalDialog.rootWindow;
    this._window.findChildByTag("close").visible = false;
    if (this._isIgnoreWarning) {
      this._window.caption = "${wired.ui.safety.ignore.title}";
      this.warningText.caption = "${wired.ui.safety.ignore.message}";
      this.sessionNote.caption = "${wired.ui.safety.ignore.note}";
      this.cancelButton.visible = true;
      this.cancelButton.addEventListener(WindowMouseEvent.CLICK, this.onCancel);
    }
    this.sessionNote.y = this.warningText.bottom + 10;
    this.acknowledgeButton.y = this.sessionNote.bottom + 12;
    this.cancelButton.y = this.acknowledgeButton.bottom + 6;
    this._window.height +=
      (this._isIgnoreWarning ? this.cancelButton.bottom : this.acknowledgeButton.bottom) +
      12 -
      this._window.content.height;
    this._window.center();
    this._window.activate();
    this.acknowledgeButton.addEventListener(WindowMouseEvent.CLICK, this.onAcknowledgeClick);
    this.acknowledgeButton.disable();
    this._timer = new Timer(1e3, WiredUISafetyWarningView.COUNTDOWN_SECONDS);
    this._timer.addEventListener(TimerEvent.TIMER, this.onCountdownTimer);
    this.onCountdownTimer();
    this._timer.start();
  }
  static {
    __name(this, "WiredUISafetyWarningView");
  }
  static COUNTDOWN_SECONDS = 5;
  _roomEvents;
  _onConfirm;
  _modalDialog;
  _window;
  _timer;
  onCountdownTimer = __name(() => {
    let secondsLeft = WiredUISafetyWarningView.COUNTDOWN_SECONDS - this._timer.currentCount;
    if (secondsLeft > 0) {
      this.acknowledgeButton.caption = this._roomEvents.localization.getLocalizationWithParams(
        this._isIgnoreWarning ? "wired.ui.safety.ignore.countdown" : "wired.ui.safety.countdown",
        "",
        "seconds",
        String(secondsLeft),
      );
    } else {
      this.acknowledgeButton.caption = this._isIgnoreWarning
        ? "${wired.ui.safety.ignore.confirm}"
        : "${wired.ui.safety.acknowledge}";
      this.acknowledgeButton.enable();
    }
  }, "onCountdownTimer");
  onAcknowledgeClick = __name(() => {
    if (this.acknowledgeButton.isEnabled()) {
      this._onConfirm();
      this.dispose();
    }
  }, "onAcknowledgeClick");
  onCancel = __name(() => {
    this.dispose();
  }, "onCancel");
  get disposed() {
    return this._modalDialog == null;
  }
  dispose() {
    if (!this.disposed) {
      this._timer.stop();
      this._timer.removeEventListener(TimerEvent.TIMER, this.onCountdownTimer);
      this.acknowledgeButton.removeEventListener(WindowMouseEvent.CLICK, this.onAcknowledgeClick);
      this.cancelButton.removeEventListener(WindowMouseEvent.CLICK, this.onCancel);
      this._modalDialog.dispose();
      this._modalDialog = null;
      this._window = null;
      this._timer = null;
      this._onConfirm = null;
      this._roomEvents = null;
    }
  }
  get warningText() {
    return this._window.findChildByName("warning_text");
  }
  get sessionNote() {
    return this._window.findChildByName("session_note");
  }
  get cancelButton() {
    return this._window.findChildByName("cancel");
  }
  get acknowledgeButton() {
    return this._window.findChildByName("acknowledge");
  }
};
