var TradeRequirementRule = class TradeRequirementRule {
  static {
    __name(this, "TradeRequirementRule");
  }
  _nodes;
  constructor(nodes) {
    this._nodes = nodes;
  }
  static readFromMessage(wrapper) {
    let t = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i += 1) t.push(TradeRequirementNode.readFromMessage(wrapper));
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
