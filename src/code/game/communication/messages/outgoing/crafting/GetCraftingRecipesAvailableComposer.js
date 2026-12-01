var GetCraftingRecipesAvailableComposer = class {
  static {
    __name(this, "GetCraftingRecipesAvailableComposer");
  }
  _array = [];
  constructor(e, t) {
    this._array.push(e);
    this._array.push(t.length);
    for (let r of t) this._array.push(r);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = [];
  }
};
