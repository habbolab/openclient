var PlacePetMessageComposer = class {
  static {
    __name(this, "PlacePetMessageComposer");
  }
  constructor(e, t, r) {
    this._petId = e;
    this._x = t;
    this._y = r;
  }
  getMessageArray() {
    return [this._petId, this._x, this._y];
  }
  dispose() {}
};
