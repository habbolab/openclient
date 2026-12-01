var BuyHabbiconCollectionMessageComposer = class {
  static {
    __name(this, "BuyHabbiconCollectionMessageComposer");
  }
  constructor(e) {
    this._collectionId = e;
  }
  getMessageArray() {
    return [this._collectionId];
  }
  dispose() {}
};
