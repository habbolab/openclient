var DefaultCoreErrorReporter = class {
  static {
    __name(this, "DefaultCoreErrorReporter");
  }
  _reporterLogger = null;
  set errorLogger(reporterLogger) {
    this._reporterLogger = reporterLogger;
  }
  logError(e, t, r = -1, a = null) {
    let stack = a?.stack ?? "";
    if (t) {
      this._reporterLogger?.logCrash(e);
    } else {
      this._reporterLogger?.logError(e);
    }
  }
};
