var TransactionChestItemWrapper = class TransactionChestItemWrapper {
  constructor(e) {
    this._type = e;
  }
  static {
    __name(this, "TransactionChestItemWrapper");
  }
  static EMPTY_STUFF_DATA = new EmptyStuffData();
  get type() {
    return this._type;
  }
  get specialType() {
    return FurniCategory.DEFAULT;
  }
  get stuffData() {
    return TransactionChestItemWrapper.EMPTY_STUFF_DATA;
  }
};
