var DefaultCoreErrorReporter = class {
  static {
    __name(this, "DefaultCoreErrorReporter");
  }
  _reporterLogger = null;
  set errorLogger(e) {
    this._reporterLogger = e;
  }
  logError(e, t, r = -1, a = null) {
    let s = a?.stack ?? "";
    if (t) {
      this._reporterLogger?.logCrash(e);
    } else {
      this._reporterLogger?.logError(e);
    }
  }
};
