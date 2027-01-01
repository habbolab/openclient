var DefaultCoreErrorReporter = class {
  static {
    __name(this, "DefaultCoreErrorReporter");
  }
  _reporterLogger = null;
  set errorLogger(reporterLogger) {
    this._reporterLogger = reporterLogger;
  }
  logError(message, critical, category = -1, error = null) {
    let stack = error?.stack ?? "";
    if (critical) {
      this._reporterLogger?._r2bd2679a6f2749(message);
    } else {
      this._reporterLogger?.logError(message);
    }
  }
};
