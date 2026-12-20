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
    let t = null;
    let r = null;
    if (wrapper.readBoolean()) {
      t = [];
      let count = wrapper.readInteger();
      for (let i = 0; i < count; i += 1) t.push(TradeRequirementRule.readFromMessage(wrapper));
    }
    if (wrapper.readBoolean()) {
      r = TradeRequirementRule.readFromMessage(wrapper);
    }
    return new TradeRequirementRulesDefinition(t, r);
  }
  get youGiveRule() {
    return this._youGiveRule;
  }
  get youGetRule() {
    return this._youGetRule;
  }
  addToComposer(e) {
    e.push(this._youGiveRule !== null);
    if (this._youGiveRule !== null) {
      e.push(this._youGiveRule.length);
      for (let t of this._youGiveRule) t.addToComposer(e);
    }
    e.push(this._youGetRule !== null);
    if (this._youGetRule !== null) {
      this._youGetRule.addToComposer(e);
    }
  }
  deepCopy() {
    let e = null;
    let t = null;
    if (this._youGiveRule !== null) {
      e = [];
      for (let r of this._youGiveRule) e.push(r.deepCopy());
    }
    if (this._youGetRule !== null) {
      t = this._youGetRule.deepCopy();
    }
    return new TradeRequirementRulesDefinition(e, t);
  }
};
