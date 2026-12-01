var CategoriesWithVisitorCountData = class {
  static {
    __name(this, "CategoriesWithVisitorCountData");
  }
  _categoryToCurrentUserCountMap = new HabboMap();
  _categoryToMaxUserCountMap = new HabboMap();
  _disposed = false;
  constructor(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      let a = e.readInteger();
      let s = e.readInteger();
      let o = e.readInteger();
      this._categoryToCurrentUserCountMap.add(a, s);
      this._categoryToMaxUserCountMap.add(a, o);
    }
  }
  get disposed() {
    return this._disposed;
  }
  get categoryToCurrentUserCountMap() {
    return this._categoryToCurrentUserCountMap;
  }
  get categoryToMaxUserCountMap() {
    return this._categoryToMaxUserCountMap;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._categoryToCurrentUserCountMap = null;
      this._categoryToMaxUserCountMap = null;
    }
  }
};
