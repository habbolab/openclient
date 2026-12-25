var GetTargetedOfferComposer = class {
  static {
    __name(this, "GetTargetedOfferComposer");
  }
  _data = [];
  constructor(offerId) {
    this._data.push(offerId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
