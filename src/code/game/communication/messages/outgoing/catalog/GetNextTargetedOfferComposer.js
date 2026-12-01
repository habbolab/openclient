var GetNextTargetedOfferComposer = class {
  static {
    __name(this, "GetNextTargetedOfferComposer");
  }
  _data = [];
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
