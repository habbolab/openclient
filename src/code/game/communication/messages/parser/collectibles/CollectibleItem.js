var CollectibleItem = class extends CollectibleBaseItem {
  static {
    __name(this, "CollectibleItem");
  }
  get amount() {
    return this._amount;
  }
  constructor(wrapper) {
    super(wrapper);
  }
  readAdditionalParams(wrapper) {
    this._amount = wrapper.readInteger();
  }
};
