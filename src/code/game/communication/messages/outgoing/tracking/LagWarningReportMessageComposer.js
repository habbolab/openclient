var LagWarningReportMessageComposer = class {
  static {
    __name(this, "LagWarningReportMessageComposer");
  }
  _warningCount;
  constructor(e) {
    this._warningCount = e;
  }
  getMessageArray() {
    return [this._warningCount];
  }
  dispose() {}
};
