var SetTargetedOfferStateComposer = class {
  static {
    __name(this, "SetTargetedOfferStateComposer");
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
