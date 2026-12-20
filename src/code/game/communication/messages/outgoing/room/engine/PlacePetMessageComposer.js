var PlacePetMessageComposer = class {
  static {
    __name(this, "PlacePetMessageComposer");
  }
  constructor(petId, t, r) {
    this._petId = petId;
    this._x = t;
    this._y = r;
  }
  getMessageArray() {
    return [this._petId, this._x, this._y];
  }
  dispose() {}
};
