var MakeOfferMessageComposer = class {
  static {
    __name(this, "MakeOfferMessageComposer");
  }
  static OFFER_ITEM_TYPE_FLOOR = 1;
  static OFFER_ITEM_TYPE_WALL = 2;
  _array = [];
  constructor(e, t, r) {
    this._array.push(e);
    this._array.push(t);
    if (r == null) {
      this._array.push(0);
      return;
    }
    this._array.push(r.length);
    for (let a of r) this._array.push(a);
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
