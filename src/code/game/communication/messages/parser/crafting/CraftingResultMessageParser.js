var CraftingResultMessageParser = class {
  static {
    __name(this, "CraftingResultMessageParser");
  }
  _success = false;
  _productData = null;
  parse(wrapper) {
    this._success = wrapper.readBoolean();
    if (this._success) {
      this._productData = new FurnitureProductItem(wrapper);
    }
    return true;
  }
  flush() {
    this._success = false;
    this._productData = null;
    return true;
  }
  get success() {
    return this._success;
  }
  get productData() {
    return this._productData;
  }
};
