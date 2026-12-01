var AppealCfhMessageComposer = class {
  static {
    __name(this, "AppealCfhMessageComposer");
  }
  _cfhReportId;
  constructor(e) {
    this._cfhReportId = e;
  }
  getMessageArray() {
    return [this._cfhReportId];
  }
  dispose() {}
};
