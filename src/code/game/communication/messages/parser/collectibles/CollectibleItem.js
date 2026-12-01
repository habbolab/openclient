var CollectibleItem = class extends CollectibleBaseItem {
  static {
    __name(this, "CollectibleItem");
  }
  _amount = 0;
  get amount() {
    return this._amount;
  }
  constructor(e) {
    super(e);
  }
  readAdditionalParams(e) {
    this._amount = e.readInteger();
  }
};
