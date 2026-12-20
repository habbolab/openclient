var CraftComposer = class {
  static {
    __name(this, "CraftComposer");
  }
  _array = [];
  constructor(craftingFurniId, craftingRecipeCode) {
    this._array.push(craftingFurniId);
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
