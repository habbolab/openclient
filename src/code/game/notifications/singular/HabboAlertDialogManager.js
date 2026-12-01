var HabboAlertDialogManager = class HabboAlertDialogManager {
  static {
    __name(this, "HabboAlertDialogManager");
  }
  _windowManager;
  _localization;
  _habboHelp;
  constructor(e, t, r) {
    this._windowManager = e;
    this._localization = t;
    this._habboHelp = r;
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
  handleUserBannedMessage(e) {
    this.showModerationMessage(e, "");
  }
  handleHotelClosingMessage(e) {
    this._localization?.registerParameter("opening.hours.shutdown", "m", String(e));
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
    let a = new Date();
    a.setTime(a.getTime() + t * 1e3);
    let s = t > -1 ? a.toLocaleString() : "";
    let o = (() => {
      if (r.length > 0) return r.replace("{expiryDate}", s);
      let d = this._localization?.getLocalization("login.banned.until") ?? "";
      let c = this._localization?.getLocalization("login.banned.reason") ?? "";
      return `<b>${d}</b><br>${s}<br><b>${c}</b><br>${e}`;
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
