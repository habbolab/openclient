var GetCraftingRecipeComposer = class {
  static {
    __name(this, "GetCraftingRecipeComposer");
  }
  _array = [];
  constructor(e) {
    this._array.push(e);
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
