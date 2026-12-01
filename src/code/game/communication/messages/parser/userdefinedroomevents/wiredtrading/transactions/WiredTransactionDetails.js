var WiredTransactionDetails = class {
  static {
    __name(this, "WiredTransactionDetails");
  }
  _chestIds;
  _depositedFurnis;
  _isIncompleteData;
  _transactionInfo;
  _withdrawnFurnis;
  constructor(e) {
    this._transactionInfo = new WiredTransactionInfo(e);
    this._chestIds = [];
    this._depositedFurnis = new HabboMap();
    this._withdrawnFurnis = new HabboMap();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._chestIds.push(e.readInteger());
    t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = ChestItemType.readFromMessage(e);
      let s = e.readInteger();
      this._depositedFurnis.add(a, s);
    }
    t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = ChestItemType.readFromMessage(e);
      let s = e.readInteger();
      this._withdrawnFurnis.add(a, s);
    }
    this._isIncompleteData = e.readBoolean();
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
