var TradeRequirementRule = class TradeRequirementRule {
  static {
    __name(this, "TradeRequirementRule");
  }
  _nodes;
  constructor(nodes) {
    this._nodes = nodes;
  }
  static readFromMessage(wrapper) {
    let nodes = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i += 1) nodes.push(TradeRequirementNode.readFromMessage(wrapper));
    return new TradeRequirementRule(nodes);
  }
  get nodes() {
    return this._nodes;
  }
  addToComposer(composer) {
    composer.push(this._nodes.length);
    for (let node of this._nodes) node.addToComposer(composer);
  }
  deepCopy() {
    let nodes = [];
    for (let node of this._nodes) nodes.push(node.deepCopy());
    return new TradeRequirementRule(nodes);
  }
};
