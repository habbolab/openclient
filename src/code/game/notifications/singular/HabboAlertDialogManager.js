var HabboAlertDialogManager = class HabboAlertDialogManager {
  static {
    __name(this, "HabboAlertDialogManager");
  }
  _windowManager;
  _localization;
  _habboHelp;
  constructor(windowManager, localization, habboHelp) {
    this._windowManager = windowManager;
    this._localization = localization;
    this._habboHelp = habboHelp;
  }
  dispose() {
    this._windowManager = null;
    this._localization = null;
    this._habboHelp = null;
  }
  showModeratorCaution(message, linkUrl = "") {
    this.showModerationMessage(message, linkUrl);
  }
  showModeratorMessage(message, linkUrl = "") {
    this.showModerationMessage(message, linkUrl, false);
  }
  handleUserBannedMessage(event) {
    this.showModerationMessage(event, "");
  }
  handleHotelClosingMessage(event) {
    this._localization?.registerParameter("opening.hours.shutdown", "m", String(event));
    this._windowManager?.simpleAlert("", "${opening.hours.title}", "${opening.hours.shutdown}");
  }
  handleHotelMaintenanceMessage(minutes, duration) {
    this._localization?.registerParameter("maintenance.shutdown", "m", String(minutes));
    this._localization?.registerParameter("maintenance.shutdown", "d", String(duration));
    this._windowManager?.simpleAlert("", "${opening.hours.title}", "${maintenance.shutdown}");
  }
  handleHotelClosedMessage(hours, minutes, isDisconnected) {
    if (isDisconnected) {
      this._localization?.registerParameter(
        "opening.hours.disconnected",
        "h",
        HabboAlertDialogManager.getTimeZeroPadded(hours),
      );
      this._localization?.registerParameter(
        "opening.hours.disconnected",
        "m",
        HabboAlertDialogManager.getTimeZeroPadded(minutes),
      );
      this._windowManager?.alert("${opening.hours.title}", "${opening.hours.disconnected}", 0, (alert, event) => {
        alert.dispose();
      });
      return;
    }
    this._localization?.registerParameter(
      "opening.hours.closed",
      "h",
      HabboAlertDialogManager.getTimeZeroPadded(hours),
    );
    this._localization?.registerParameter(
      "opening.hours.closed",
      "m",
      HabboAlertDialogManager.getTimeZeroPadded(minutes),
    );
    this._windowManager?.alert("${opening.hours.title}", "${opening.hours.closed}", 0, (alert, event) => {
      alert.dispose();
    });
  }
  handleLoginFailedHotelClosedMessage(hours, minutes) {
    this._localization?.registerParameter(
      "opening.hours.disconnected",
      "h",
      HabboAlertDialogManager.getTimeZeroPadded(hours),
    );
    this._localization?.registerParameter(
      "opening.hours.disconnected",
      "m",
      HabboAlertDialogManager.getTimeZeroPadded(minutes),
    );
    this._windowManager?.alert("${opening.hours.title}", "${opening.hours.disconnected}", 0, (alert, event) => {
      alert.dispose();
    });
  }
  handleBanInfoMessage(reason, secondsRemaining, messageTemplate) {
    let date = new Date();
    date.setTime(date.getTime() + secondsRemaining * 1e3);
    let expiryDate = secondsRemaining > -1 ? date.toLocaleString() : "";
    let banMessage = (() => {
      if (messageTemplate.length > 0) return messageTemplate.replace("{expiryDate}", expiryDate);
      let localization = this._localization?.getLocalization("login.banned.until") ?? "";
      let localization2 = this._localization?.getLocalization("login.banned.reason") ?? "";
      return `<b>${localization}</b><br>${expiryDate}<br><b>${localization2}</b><br>${reason}`;
    })();
    this._windowManager?.simpleAlert("", "", banMessage);
  }
  showModerationMessage(message, linkUrl, showHabboWay = true) {
    let formattedMessage = message.replace(/\\r/g, "\r");
    this._windowManager?.simpleAlert(
      "",
      "${mod.alert.title}",
      formattedMessage,
      "${mod.alert.link}",
      linkUrl,
      null,
      AlertIllustrationEnum.FRANK_NEUTRAL,
      null,
      () => {
        if (showHabboWay) {
          this._habboHelp?.showHabboWay();
        }
      },
    );
  }
  static getTimeZeroPadded(value) {
    return `0${value}`.slice(-2);
  }
};
