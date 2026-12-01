var UseProductItem = class {
  constructor(e, t, r, a, s, o = -1, d = false) {
    this._id = e;
    this._category = t;
    this._name = r;
    this._requestRoomObjectId = a;
    this._targetRoomObjectId = s;
    this._requestInventoryStripId = o;
    this._replace = d;
  }
  static {
    __name(this, "UseProductItem");
  }
  dispose() {}
  get id() {
    return this._id;
  }
  get category() {
    return this._category;
  }
  get name() {
    return this._name;
  }
  get requestRoomObjectId() {
    return this._requestRoomObjectId;
  }
  get targetRoomObjectId() {
    return this._targetRoomObjectId;
  }
  get requestInventoryStripId() {
    return this._requestInventoryStripId;
  }
  get replace() {
    return this._replace;
  }
};
