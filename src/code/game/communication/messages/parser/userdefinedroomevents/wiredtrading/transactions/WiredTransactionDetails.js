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
      let a = ChestItemType.readFromMessage(wrapper);
      let s = wrapper.readInteger();
      this._depositedFurnis.add(a, s);
    }
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let a = ChestItemType.readFromMessage(wrapper);
      let s = wrapper.readInteger();
      this._withdrawnFurnis.add(a, s);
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
