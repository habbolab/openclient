var BuyHabbiconCollectionMessageComposer = class {
  static {
    __name(this, "BuyHabbiconCollectionMessageComposer");
  }
  constructor(collectionId) {
    this._collectionId = collectionId;
  }
  getMessageArray() {
    return [this._collectionId];
  }
  dispose() {}
};
