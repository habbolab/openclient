var CollectibleItem = class extends CollectibleBaseItem {
  static {
    __name(this, "CollectibleItem");
  }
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
