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
  showModeratorCaution(e, t = "") {
    this.showModerationMessage(e, t);
  }
  showModeratorMessage(e, t = "") {
    this.showModerationMessage(e, t, false);
  }
  handleUserBannedMessage(event) {
    this.showModerationMessage(event, "");
  }
  handleHotelClosingMessage(event) {
    this._localization?.registerParameter("opening.hours.shutdown", "m", String(event));
    this._windowManager?.simpleAlert("", "${opening.hours.title}", "${opening.hours.shutdown}");
  }
  handleHotelMaintenanceMessage(e, t) {
    this._localization?.registerParameter("maintenance.shutdown", "m", String(e));
    this._localization?.registerParameter("maintenance.shutdown", "d", String(t));
    this._windowManager?.simpleAlert("", "${opening.hours.title}", "${maintenance.shutdown}");
  }
  handleHotelClosedMessage(e, t, r) {
    if (r) {
      this._localization?.registerParameter(
        "opening.hours.disconnected",
        "h",
        HabboAlertDialogManager.getTimeZeroPadded(e),
      );
      this._localization?.registerParameter(
        "opening.hours.disconnected",
        "m",
        HabboAlertDialogManager.getTimeZeroPadded(t),
      );
      this._windowManager?.alert("${opening.hours.title}", "${opening.hours.disconnected}", 0, (a, s) => {
        a.dispose();
      });
      return;
    }
    this._localization?.registerParameter("opening.hours.closed", "h", HabboAlertDialogManager.getTimeZeroPadded(e));
    this._localization?.registerParameter("opening.hours.closed", "m", HabboAlertDialogManager.getTimeZeroPadded(t));
    this._windowManager?.alert("${opening.hours.title}", "${opening.hours.closed}", 0, (a, s) => {
      a.dispose();
    });
  }
  handleLoginFailedHotelClosedMessage(e, t) {
    this._localization?.registerParameter(
      "opening.hours.disconnected",
      "h",
      HabboAlertDialogManager.getTimeZeroPadded(e),
    );
    this._localization?.registerParameter(
      "opening.hours.disconnected",
      "m",
      HabboAlertDialogManager.getTimeZeroPadded(t),
    );
    this._windowManager?.alert("${opening.hours.title}", "${opening.hours.disconnected}", 0, (r, a) => {
      r.dispose();
    });
  }
  handleBanInfoMessage(e, t, r) {
    let date = new Date();
    date.setTime(date.getTime() + t * 1e3);
    let s = t > -1 ? date.toLocaleString() : "";
    let o = (() => {
      if (r.length > 0) return r.replace("{expiryDate}", s);
      let localization = this._localization?.getLocalization("login.banned.until") ?? "";
      let localization2 = this._localization?.getLocalization("login.banned.reason") ?? "";
      return `<b>${localization}</b><br>${s}<br><b>${localization2}</b><br>${e}`;
    })();
    this._windowManager?.simpleAlert("", "", o);
  }
  showModerationMessage(e, t, r = true) {
    let a = e.replace(/\\r/g, "\r");
    this._windowManager?.simpleAlert(
      "",
      "${mod.alert.title}",
      a,
      "${mod.alert.link}",
      t,
      null,
      AlertIllustrationEnum.FRANK_NEUTRAL,
      null,
      () => {
        if (r) {
          this._habboHelp?.showHabboWay();
        }
      },
    );
  }
  static getTimeZeroPadded(e) {
    return `0${e}`.slice(-2);
  }
};
