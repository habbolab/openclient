var TradeRequirementRulesDefinition = class TradeRequirementRulesDefinition {
  static {
    __name(this, "TradeRequirementRulesDefinition");
  }
  _youGetRule;
  _youGiveRule;
  constructor(youGiveRule, youGetRule) {
    this._youGiveRule = youGiveRule;
    this._youGetRule = youGetRule;
  }
  static readFromMessage(wrapper) {
    let youGiveRule = null;
    let youGetRule = null;
    if (wrapper.readBoolean()) {
      youGiveRule = [];
      let count = wrapper.readInteger();
      for (let i = 0; i < count; i += 1) youGiveRule.push(TradeRequirementRule.readFromMessage(wrapper));
    }
    if (wrapper.readBoolean()) {
      youGetRule = TradeRequirementRule.readFromMessage(wrapper);
    }
    return new TradeRequirementRulesDefinition(youGiveRule, youGetRule);
  }
  get youGiveRule() {
    return this._youGiveRule;
  }
  get youGetRule() {
    return this._youGetRule;
  }
  addToComposer(composer) {
    composer.push(this._youGiveRule !== null);
    if (this._youGiveRule !== null) {
      composer.push(this._youGiveRule.length);
      for (let rule of this._youGiveRule) rule.addToComposer(composer);
    }
    composer.push(this._youGetRule !== null);
    if (this._youGetRule !== null) {
      this._youGetRule.addToComposer(composer);
    }
  }
  deepCopy() {
    let youGiveRule = null;
    let youGetRule = null;
    if (this._youGiveRule !== null) {
      youGiveRule = [];
      for (let rule of this._youGiveRule) youGiveRule.push(rule.deepCopy());
    }
    if (this._youGetRule !== null) {
      youGetRule = this._youGetRule.deepCopy();
    }
    return new TradeRequirementRulesDefinition(youGiveRule, youGetRule);
  }
};
