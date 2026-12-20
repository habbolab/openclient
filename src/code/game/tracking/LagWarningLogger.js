var LagWarningLogger = class {
  static {
    __name(this, "LagWarningLogger");
  }
  _lastWarning = 0;
  _warningCount = 0;
  _habboTracking;
  constructor(habboTracking) {
    this._habboTracking = habboTracking;
  }
  chatLagDetected(currentTime) {
    if (!(!this.enabled || this.warningInterval <= 0)) {
      this._warningCount++;
      this.reportWarningsAsNeeded(currentTime);
    }
  }
  update(currentTime) {
    this.reportWarningsAsNeeded(currentTime);
  }
  reportWarningsAsNeeded(lastWarning) {
    if (
      this._warningCount !== 0 &&
      (this._lastWarning === 0 || lastWarning - this._lastWarning > this.warningInterval)
    ) {
      let lagWarningReportMessageComposer = new LagWarningReportMessageComposer(this._warningCount);
      this._habboTracking.send(lagWarningReportMessageComposer);
      this._lastWarning = lastWarning;
      this._warningCount = 0;
    }
  }
  get enabled() {
    return this._habboTracking.getBoolean("lagWarningLog.enabled");
  }
  get warningInterval() {
    return this._habboTracking.getInteger("lagWarningLog.interval.seconds", 10) * 1e3;
  }
};
