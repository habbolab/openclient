var TradeRequirement = class TradeRequirement {
  static {
    __name(this, "TradeRequirement");
  }
  static TYPE_ANY = 2;
  static TYPE_CREDIT_FURNI_ONLY = 0;
  static TYPE_NON_CREDIT_FURNI = 1;
  static TYPE_RULES = 4;
  _layoutType;
  _rules;
  _type;
  _youGetText;
  constructor(e) {
    this._type = e.readInteger();
    this._youGetText = e.readString();
    this._layoutType = e.readString();
    this._rules = this._type === TradeRequirement.TYPE_RULES ? new TradeRequirementRules(e) : null;
  }
  get type() {
    return this._type;
  }
  get youGetText() {
    return this._youGetText;
  }
  get layoutType() {
    return this._layoutType;
  }
  get rules() {
    return this._rules;
  }
  isPaymentOnly() {
    return this._type === TradeRequirement.TYPE_RULES
      ? this._rules?.youGetRule == null || this._rules.youGetRule.nodes.length === 0
      : true;
  }
};
