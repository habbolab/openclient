var BuyHabbiconMessageComposer = class {
  static {
    __name(this, "BuyHabbiconMessageComposer");
  }
  constructor(habbiconId) {
    this._habbiconId = habbiconId;
  }
  getMessageArray() {
    return [this._habbiconId];
  }
  dispose() {}
};
