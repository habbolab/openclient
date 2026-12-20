var TabButtonConfig = class {
  constructor(tabId, assetUri, tooltipCaption, filteredVariablesProvider) {
    this._tabId = tabId;
    this._assetUri = assetUri;
    this._tooltipCaption = tooltipCaption;
    this._filteredVariablesProvider = filteredVariablesProvider;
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
