var CategoriesWithVisitorCountData = class {
  static {
    __name(this, "CategoriesWithVisitorCountData");
  }
  _categoryToCurrentUserCountMap = new HabboMap();
  _categoryToMaxUserCountMap = new HabboMap();
  _disposed = false;
  constructor(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      let categoryId = wrapper.readInteger();
      let currentUserCount = wrapper.readInteger();
      let maxUserCount = wrapper.readInteger();
      this._categoryToCurrentUserCountMap.add(categoryId, currentUserCount);
      this._categoryToMaxUserCountMap.add(categoryId, maxUserCount);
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
