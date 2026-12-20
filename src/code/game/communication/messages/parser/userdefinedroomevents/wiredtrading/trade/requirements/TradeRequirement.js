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
  constructor(wrapper) {
    this._type = wrapper.readInteger();
    this._youGetText = wrapper.readString();
    this._layoutType = wrapper.readString();
    this._rules = this._type === TradeRequirement.TYPE_RULES ? new TradeRequirementRules(wrapper) : null;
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
