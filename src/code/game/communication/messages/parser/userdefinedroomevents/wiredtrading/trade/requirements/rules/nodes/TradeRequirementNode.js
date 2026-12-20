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
    let type = wrapper.readByte();
    let amount = wrapper.readInteger();
    let chestItemType = type === TradeRequirementNode.TYPE_FURNI ? ChestItemType.readFromMessage(wrapper) : null;
    return new TradeRequirementNode(type, amount, chestItemType);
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
  addToComposer(composer) {
    composer.push(new Byte(this._type));
    composer.push(this._amount);
    if (this._type === TradeRequirementNode.TYPE_FURNI) {
      this._itemType?.addToComposer(composer);
    }
  }
  deepCopy() {
    return new TradeRequirementNode(this._type, this._amount, this._itemType);
  }
};
