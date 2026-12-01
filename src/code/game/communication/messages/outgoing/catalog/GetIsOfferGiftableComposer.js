var GetIsOfferGiftableComposer = class {
  static {
    __name(this, "GetIsOfferGiftableComposer");
  }
  _data = [];
  constructor(e) {
    this._data.push(e);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {}
};
