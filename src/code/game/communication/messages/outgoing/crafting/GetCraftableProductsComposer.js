var GetCraftableProductsComposer = class {
  static {
    __name(this, "GetCraftableProductsComposer");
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
