var AppealCfhMessageComposer = class {
  static {
    __name(this, "AppealCfhMessageComposer");
  }
  _cfhReportId;
  constructor(cfhReportId) {
    this._cfhReportId = cfhReportId;
  }
  getMessageArray() {
    return [this._cfhReportId];
  }
  dispose() {}
};
