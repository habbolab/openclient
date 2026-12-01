var OfferingNodeView = class {
  constructor(e) {
    this._window = e;
  }
  static {
    __name(this, "OfferingNodeView");
  }
  _disposed = false;
  _tradeRequirementsModel = null;
  _parentView = null;
  _ruleNode = null;
  _i_ = 0;
  get disposed() {
    return this._disposed;
  }
  get window() {
    return this._window;
  }
  initialize(e, t, r, a) {
    this._tradeRequirementsModel = e;
    this._parentView = t;
    this._ruleNode = r;
    this._i_ = a;
    this.initializeUI();
  }
  recycle() {
    this._tradeRequirementsModel = null;
    this._parentView = null;
    this._ruleNode = null;
    this._i_ = 0;
  }
  dispose() {
    if (!this._disposed) {
      this._tradeRequirementsModel = null;
      this._parentView = null;
      this._window?.dispose();
      this._window = null;
      this._ruleNode = null;
      this._i_ = 0;
      this._disposed = true;
    }
  }
  initializeUI() {
    let e = this._ruleNode;
    if (
      !(this._window == null || e == null) &&
      (this.furniIcon != null && (this.furniIcon.visible = e.type === TradeRequirementNode.TYPE_FURNI),
      this.coinIcon != null && (this.coinIcon.visible = e.type === TradeRequirementNode.TYPE_COIN),
      this.andText != null && (this.andText.visible = this._i_ > 0),
      this.amountText != null &&
        ((this.amountText.visible = e.amount > 1), e.amount > 1 && (this.amountText.text = `${e.amount}x`)),
      e.type === TradeRequirementNode.TYPE_FURNI && e.itemType != null)
    ) {
      let t = this.furniIcon?.widget;
      if (t != null) {
        t.productInfo = new ChestItemTypeRenderableWrapper(e.itemType);
      }
    }
  }
  get andText() {
    return this._window?.findChildByName("and_text");
  }
  get amountText() {
    return this._window?.findChildByName("amount_text");
  }
  get furniIcon() {
    return this._window?.findChildByName("furni_icon");
  }
  get coinIcon() {
    return this._window?.findChildByName("coin_icon");
  }
};
