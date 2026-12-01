var TradeRequirementRulesDefinition = class TradeRequirementRulesDefinition {
  static {
    __name(this, "TradeRequirementRulesDefinition");
  }
  _youGetRule;
  _youGiveRule;
  constructor(e, t) {
    this._youGiveRule = e;
    this._youGetRule = t;
  }
  static readFromMessage(e) {
    let t = null;
    let r = null;
    if (e.readBoolean()) {
      t = [];
      let a = e.readInteger();
      for (let s = 0; s < a; s += 1) t.push(TradeRequirementRule.readFromMessage(e));
    }
    if (e.readBoolean()) {
      r = TradeRequirementRule.readFromMessage(e);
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
