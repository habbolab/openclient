var GetCraftingRecipeComposer = class {
  static {
    __name(this, "GetCraftingRecipeComposer");
  }
  _array = [];
  constructor(craftingRecipeCode) {
    this._array.push(craftingRecipeCode);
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
