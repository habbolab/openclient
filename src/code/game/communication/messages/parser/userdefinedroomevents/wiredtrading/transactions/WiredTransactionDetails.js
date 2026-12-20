var WiredTransactionDetails = class {
  static {
    __name(this, "WiredTransactionDetails");
  }
  _chestIds;
  _depositedFurnis;
  _isIncompleteData;
  _transactionInfo;
  _withdrawnFurnis;
  constructor(wrapper) {
    this._transactionInfo = new WiredTransactionInfo(wrapper);
    this._chestIds = [];
    this._depositedFurnis = new HabboMap();
    this._withdrawnFurnis = new HabboMap();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._chestIds.push(wrapper.readInteger());
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let itemType = ChestItemType.readFromMessage(wrapper);
      let amount = wrapper.readInteger();
      this._depositedFurnis.add(itemType, amount);
    }
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let itemType = ChestItemType.readFromMessage(wrapper);
      let amount = wrapper.readInteger();
      this._withdrawnFurnis.add(itemType, amount);
    }
    this._isIncompleteData = wrapper.readBoolean();
  }
  get transactionInfo() {
    return this._transactionInfo;
  }
  get chestIds() {
    return this._chestIds;
  }
  get depositedFurnis() {
    return this._depositedFurnis;
  }
  get withdrawnFurnis() {
    return this._withdrawnFurnis;
  }
  get isIncompleteData() {
    return this._isIncompleteData;
  }
};
