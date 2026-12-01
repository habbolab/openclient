var LagWarningLogger = class {
  static {
    __name(this, "LagWarningLogger");
  }
  _lastWarning = 0;
  _warningCount = 0;
  _habboTracking;
  constructor(e) {
    this._habboTracking = e;
  }
  chatLagDetected(e) {
    if (!(!this.enabled || this.warningInterval <= 0)) {
      this._warningCount++;
      this.reportWarningsAsNeeded(e);
    }
  }
  update(e) {
    this.reportWarningsAsNeeded(e);
  }
  reportWarningsAsNeeded(e) {
    if (this._warningCount !== 0 && (this._lastWarning === 0 || e - this._lastWarning > this.warningInterval)) {
      let t = new LagWarningReportMessageComposer(this._warningCount);
      this._habboTracking.send(t);
      this._lastWarning = e;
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
