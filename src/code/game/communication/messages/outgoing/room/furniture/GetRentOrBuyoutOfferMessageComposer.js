var GetRentOrBuyoutOfferMessageComposer = class {
  static {
    __name(this, "GetRentOrBuyoutOfferMessageComposer");
  }
  _data;
  constructor(isItem, offerName, isBuyout) {
    this._data = [isItem, offerName, isBuyout];
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
