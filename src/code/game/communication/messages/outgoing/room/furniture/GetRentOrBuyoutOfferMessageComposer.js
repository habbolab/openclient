var GetRentOrBuyoutOfferMessageComposer = class {
  static {
    __name(this, "GetRentOrBuyoutOfferMessageComposer");
  }
  _data;
  constructor(isItem, offerName, r) {
    this._data = [isItem, offerName, r];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
