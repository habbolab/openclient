var GetIsOfferGiftableComposer = class {
  static {
    __name(this, "GetIsOfferGiftableComposer");
  }
  _data = [];
  constructor(offerId) {
    this._data.push(offerId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {}
};
