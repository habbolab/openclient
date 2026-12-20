var PlacePostItMessageComposer = class {
  static {
    __name(this, "PlacePostItMessageComposer");
  }
  constructor(itemId, location) {
    this._itemId = itemId;
    this._location = location;
  }
  getMessageArray() {
    return [this._itemId, this._location];
  }
  dispose() {}
};
