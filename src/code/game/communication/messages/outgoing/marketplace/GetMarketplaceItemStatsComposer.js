var GetMarketplaceItemStatsComposer = class {
  static {
    __name(this, "GetMarketplaceItemStatsComposer");
  }
  static FURNITYPE_STUFF = 1;
  static FURNITYPE_WALL = 2;
  static CATEGORY_UNIQUE_LIMITED = 3;
  _array = [];
  constructor(e, t, r = null) {
    this._array.push(e);
    this._array.push(t);
    if (r != null && r.length > 0) {
      this._array.push(r);
    }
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
