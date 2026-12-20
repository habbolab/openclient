var PlacePetMessageComposer = class {
  static {
    __name(this, "PlacePetMessageComposer");
  }
  constructor(petId, x, y) {
    this._petId = petId;
    this._x = x;
    this._y = y;
  }
  getMessageArray() {
    return [this._petId, this._x, this._y];
  }
  dispose() {}
};
