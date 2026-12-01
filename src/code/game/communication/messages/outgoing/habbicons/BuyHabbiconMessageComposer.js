var BuyHabbiconMessageComposer = class {
  static {
    __name(this, "BuyHabbiconMessageComposer");
  }
  constructor(e) {
    this._habbiconId = e;
  }
  getMessageArray() {
    return [this._habbiconId];
  }
  dispose() {}
};
