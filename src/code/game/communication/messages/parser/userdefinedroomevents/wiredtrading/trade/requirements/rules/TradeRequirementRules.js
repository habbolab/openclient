var TradeRequirementRules = class {
  static {
    __name(this, "TradeRequirementRules");
  }
  _autoMultiplierMax;
  _definition;
  _multiplier;
  _type;
  constructor(wrapper) {
    this._definition = TradeRequirementRulesDefinition.readFromMessage(wrapper);
    this._type = wrapper.readInteger();
    let multiplier = 1;
    let autoMultiplierMax = 1;
    if (this._type === TradeRequirementRulesType.MULTIPLIER) {
      multiplier = wrapper.readInteger();
    } else {
      if (this._type === TradeRequirementRulesType.AUTO_MULTIPLIER) {
        autoMultiplierMax = wrapper.readInteger();
      }
    }
    this._multiplier = multiplier;
    this._autoMultiplierMax = autoMultiplierMax;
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
