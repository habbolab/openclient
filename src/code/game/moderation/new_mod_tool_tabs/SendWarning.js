var SendWarning = class SendWarning extends AbstractModToolTab {
  static {
    __name(this, "SendWarning");
  }
  static A = 50;
  static B = 40;
  _shortWarningAlertShown = false;
  _longWarningAlertShown = false;
  constructor(newModerationTool, window) {
    super(newModerationTool, window);
    this.sendWarningButton.addEventListener(WindowMouseEvent.CLICK, this.onSendWarningClick);
  }
  onSendWarningClick = __name(() => {
    if (this.warningInput.length < SendWarning.A) {
      this.tool.windowManager.alert(
        "${moderation.warning.send.warn_title}",
        this.tool.localizationManager.getLocalizationWithParams(
          "moderation.warning.send.validation_short",
          "",
          "x",
          `${SendWarning.A}`,
        ),
        0,
        this.onAlertConfirm,
      );
      this._shortWarningAlertShown = true;
    } else {
      if (this.warningInput.length > SendWarning.B) {
        this.tool.windowManager.alert(
          "${moderation.warning.send.warn_title}",
          this.tool.localizationManager.getLocalizationWithParams(
            "moderation.warning.send.validation_long",
            "",
            "x",
            `${SendWarning.B}`,
          ),
          0,
          this.onAlertConfirm,
        );
        this._longWarningAlertShown = true;
      }
    }
  }, "onSendWarningClick");
  onAlertConfirm = __name((alert, event) => {
    alert.dispose();
    if (this._shortWarningAlertShown && this._longWarningAlertShown) {
      this.tool.setToolCompletion(2);
    }
  }, "onAlertConfirm");
  get warningInput() {
    return this.window.findChildByName("warning_input");
  }
  get sendWarningButton() {
    return this.window.findChildByName("send_warning_btn");
  }
};
