var PlacePostItMessageComposer = class {
  static {
    __name(this, "PlacePostItMessageComposer");
  }
  constructor(e, t) {
    this._itemId = e;
    this._location = t;
  }
  getMessageArray() {
    return [this._itemId, this._location];
  }
  dispose() {}
};
