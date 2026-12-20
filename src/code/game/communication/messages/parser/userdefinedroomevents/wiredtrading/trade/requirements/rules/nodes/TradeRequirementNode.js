var TradeRequirementNode = class TradeRequirementNode {
  static {
    __name(this, "TradeRequirementNode");
  }
  static TYPE_COIN = 0;
  static TYPE_FURNI = 1;
  _amount;
  _itemType;
  _type;
  constructor(type, amount, chestItemType = null) {
    this._type = type;
    this._amount = amount;
    this._itemType = this._type === TradeRequirementNode.TYPE_FURNI ? chestItemType : null;
  }
  static readFromMessage(wrapper) {
    let t = wrapper.readByte();
    let r = wrapper.readInteger();
    let a = t === TradeRequirementNode.TYPE_FURNI ? ChestItemType.readFromMessage(wrapper) : null;
    return new TradeRequirementNode(t, r, a);
  }
  get type() {
    return this._type;
  }
  get amount() {
    return this._amount;
  }
  get itemType() {
    return this._itemType;
  }
  addToComposer(e) {
    e.push(new Byte(this._type));
    e.push(this._amount);
    if (this._type === TradeRequirementNode.TYPE_FURNI) {
      this._itemType?.addToComposer(e);
    }
  }
  deepCopy() {
    return new TradeRequirementNode(this._type, this._amount, this._itemType);
  }
};
