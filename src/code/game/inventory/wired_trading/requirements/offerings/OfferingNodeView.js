var OfferingNodeView = class {
  constructor(window) {
    this._window = window;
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
  initialize(tradeRequirementsModel, parentView, ruleNode, index) {
    this._tradeRequirementsModel = tradeRequirementsModel;
    this._parentView = parentView;
    this._ruleNode = ruleNode;
    this._i_ = index;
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
    let ruleNode = this._ruleNode;
    if (
      !(this._window == null || ruleNode == null) &&
      (this.furniIcon != null && (this.furniIcon.visible = ruleNode.type === TradeRequirementNode.TYPE_FURNI),
      this.coinIcon != null && (this.coinIcon.visible = ruleNode.type === TradeRequirementNode.TYPE_COIN),
      this.andText != null && (this.andText.visible = this._i_ > 0),
      this.amountText != null &&
        ((this.amountText.visible = ruleNode.amount > 1),
        ruleNode.amount > 1 && (this.amountText.text = `${ruleNode.amount}x`)),
      ruleNode.type === TradeRequirementNode.TYPE_FURNI && ruleNode.itemType != null)
    ) {
      let widget = this.furniIcon?.widget;
      if (widget != null) {
        widget.productInfo = new ChestItemTypeRenderableWrapper(ruleNode.itemType);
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
