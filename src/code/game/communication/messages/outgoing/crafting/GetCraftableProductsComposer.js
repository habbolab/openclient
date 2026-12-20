var GetCraftableProductsComposer = class {
  static {
    __name(this, "GetCraftableProductsComposer");
  }
  _array = [];
  constructor(craftingFurniId) {
    this._array.push(craftingFurniId);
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
