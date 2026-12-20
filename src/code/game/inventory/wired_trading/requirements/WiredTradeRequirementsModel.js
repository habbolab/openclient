var WiredTradeRequirementsModel = class {
  constructor(tradingModel) {
    this._tradingModel = tradingModel;
    this._view = new WiredTradeRequirementsView(this);
  }
  static {
    __name(this, "WiredTradeRequirementsModel");
  }
  _disposed = false;
  _requirementWrapper = null;
  _view;
  get disposed() {
    return this._disposed;
  }
  get tradingModel() {
    if (this._tradingModel == null) throw new Error("WiredTradeRequirementsModel has been disposed.");
    return this._tradingModel;
  }
  get requirement() {
    return this._requirementWrapper?.requirements ?? null;
  }
  get view() {
    return this._view;
  }
  setRequirements(tradeRequirement, bubbleVisible) {
    this._requirementWrapper = new TradeRequirementWrapper(tradeRequirement);
    this._view?.requirementsUpdated(tradeRequirement, bubbleVisible);
  }
  requirementsStateUpdated() {
    this._view?.requirementsStateUpdated();
  }
  highlightRefresh() {
    this._view?.highlightRefresh();
  }
  canOfferFurni(groupItem) {
    return this._requirementWrapper == null
      ? true
      : groupItem.getTradeableCount(false) === 0
        ? false
        : this._requirementWrapper.type === TradeRequirement.TYPE_ANY
          ? true
          : this._requirementWrapper.type === TradeRequirement.TYPE_NON_CREDIT_FURNI
            ? groupItem.className.indexOf("CF_") !== 0
            : this._requirementWrapper.type === TradeRequirement.TYPE_CREDIT_FURNI_ONLY
              ? groupItem.className.indexOf("CF_") === 0
              : this._requirementWrapper.type === TradeRequirement.TYPE_RULES
                ? groupItem.className.indexOf("CF_") === 0
                  ? this._requirementWrapper.canOfferCreditFurni()
                  : this._requirementWrapper.canOfferNormalFurni(groupItem)
                : true;
  }
  dispose() {
    if (!this._disposed) {
      this._view?.dispose();
      this._view = null;
      this._tradingModel = null;
      this._requirementWrapper = null;
      this._disposed = true;
    }
  }
};
