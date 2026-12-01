var TabButtonConfig = class {
  constructor(e, t, r, a) {
    this._tabId = e;
    this._assetUri = t;
    this._tooltipCaption = r;
    this._filteredVariablesProvider = a;
  }
  static {
    __name(this, "TabButtonConfig");
  }
  get tabId() {
    return this._tabId;
  }
  get assetUri() {
    return this._assetUri;
  }
  get tooltipCaption() {
    return this._tooltipCaption;
  }
  get filteredVariables() {
    return this._filteredVariablesProvider;
  }
};
