var ResetUnseenItemIdsComposer = class {
  static {
    __name(this, "ResetUnseenItemIdsComposer");
  }
  _array = [];
  constructor(category, itemIds) {
    this._array.push(category);
    this._array.push(itemIds.length);
    this._array = this._array.concat(itemIds);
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
