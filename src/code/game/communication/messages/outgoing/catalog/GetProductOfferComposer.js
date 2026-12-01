var GetProductOfferComposer = class {
  static {
    __name(this, "GetProductOfferComposer");
  }
  _offerId;
  constructor(e) {
    this._offerId = e;
  }
  getMessageArray() {
    return [this._offerId];
  }
  dispose() {}
};
