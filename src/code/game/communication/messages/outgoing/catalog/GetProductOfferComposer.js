var GetProductOfferComposer = class {
  static {
    __name(this, "GetProductOfferComposer");
  }
  _offerId;
  constructor(offerId) {
    this._offerId = offerId;
  }
  getMessageArray() {
    return [this._offerId];
  }
  dispose() {}
};
