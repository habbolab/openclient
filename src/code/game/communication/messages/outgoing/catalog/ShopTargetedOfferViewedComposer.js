var ShopTargetedOfferViewedComposer = class {
  static {
    __name(this, "ShopTargetedOfferViewedComposer");
  }
  _data = [];
  constructor(offerId, state) {
    this._data.push(offerId);
    this._data.push(state);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
