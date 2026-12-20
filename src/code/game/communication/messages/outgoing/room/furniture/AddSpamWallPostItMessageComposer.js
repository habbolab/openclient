var AddSpamWallPostItMessageComposer = class {
  static {
    __name(this, "AddSpamWallPostItMessageComposer");
  }
  constructor(itemId, location, colorHex, message) {
    this._itemId = itemId;
    this._location = location;
    this._colorHex = colorHex;
    this._message = message;
  }
  getMessageArray() {
    return [this._itemId, this._location, this._colorHex, this._message];
  }
  dispose() {}
};
