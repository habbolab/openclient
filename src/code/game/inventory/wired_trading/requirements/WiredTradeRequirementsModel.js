var WiredTradeRequirementsModel = class {
  constructor(e) {
    this._tradingModel = e;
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
  setRequirements(e, t) {
    this._requirementWrapper = new TradeRequirementWrapper(e);
    this._view?.requirementsUpdated(e, t);
  }
  requirementsStateUpdated() {
    this._view?.requirementsStateUpdated();
  }
  highlightRefresh() {
    this._view?.highlightRefresh();
  }
  canOfferFurni(e) {
    return this._requirementWrapper == null
      ? true
      : e.getTradeableCount(false) === 0
        ? false
        : this._requirementWrapper.type === TradeRequirement.TYPE_ANY
          ? true
          : this._requirementWrapper.type === TradeRequirement.TYPE_NON_CREDIT_FURNI
            ? e.className.indexOf("CF_") !== 0
            : this._requirementWrapper.type === TradeRequirement.TYPE_CREDIT_FURNI_ONLY
              ? e.className.indexOf("CF_") === 0
              : this._requirementWrapper.type === TradeRequirement.TYPE_RULES
                ? e.className.indexOf("CF_") === 0
                  ? this._requirementWrapper.canOfferCreditFurni()
                  : this._requirementWrapper.canOfferNormalFurni(e)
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
