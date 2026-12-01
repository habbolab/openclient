var TradeRequirementRule = class TradeRequirementRule {
  static {
    __name(this, "TradeRequirementRule");
  }
  _nodes;
  constructor(e) {
    this._nodes = e;
  }
  static readFromMessage(e) {
    let t = [];
    let r = e.readInteger();
    for (let a = 0; a < r; a += 1) t.push(TradeRequirementNode.readFromMessage(e));
    return new TradeRequirementRule(t);
  }
  get nodes() {
    return this._nodes;
  }
  addToComposer(e) {
    e.push(this._nodes.length);
    for (let t of this._nodes) t.addToComposer(e);
  }
  deepCopy() {
    let e = [];
    for (let t of this._nodes) e.push(t.deepCopy());
    return new TradeRequirementRule(e);
  }
};
