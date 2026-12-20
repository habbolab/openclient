var GetMarketplaceItemStatsComposer = class {
  static {
    __name(this, "GetMarketplaceItemStatsComposer");
  }
  static FURNITYPE_STUFF = 1;
  static FURNITYPE_WALL = 2;
  static CATEGORY_UNIQUE_LIMITED = 3;
  _array = [];
  constructor(category, furniId, extraData = null) {
    this._array.push(category);
    this._array.push(furniId);
    if (extraData != null && extraData.length > 0) {
      this._array.push(extraData);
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
