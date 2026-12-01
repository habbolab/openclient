var TradeRequirementRules = class {
  static {
    __name(this, "TradeRequirementRules");
  }
  _autoMultiplierMax;
  _definition;
  _multiplier;
  _type;
  constructor(e) {
    this._definition = TradeRequirementRulesDefinition.readFromMessage(e);
    this._type = e.readInteger();
    let t = 1;
    let r = 1;
    if (this._type === TradeRequirementRulesType.MULTIPLIER) {
      t = e.readInteger();
    } else {
      if (this._type === TradeRequirementRulesType.AUTO_MULTIPLIER) {
        r = e.readInteger();
      }
    }
    this._multiplier = t;
    this._autoMultiplierMax = r;
  }
  get youGiveRule() {
    return this._definition.youGiveRule;
  }
  get youGetRule() {
    return this._definition.youGetRule;
  }
  get type() {
    return this._type;
  }
  get multiplier() {
    return this._multiplier;
  }
  get autoMultiplierMax() {
    return this._autoMultiplierMax;
  }
};
