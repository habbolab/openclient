var LagWarningReportMessageComposer = class {
  static {
    __name(this, "LagWarningReportMessageComposer");
  }
  _warningCount;
  constructor(warningCount) {
    this._warningCount = warningCount;
  }
  getMessageArray() {
    return [this._warningCount];
  }
  dispose() {}
};
