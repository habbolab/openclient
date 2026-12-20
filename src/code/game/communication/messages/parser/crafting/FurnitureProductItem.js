var FurnitureProductItem = class {
  static {
    __name(this, "FurnitureProductItem");
  }
  _recipeCode;
  _productCode;
  _furnitureClassName;
  constructor(wrapper) {
    this._recipeCode = wrapper.readString();
    this._productCode = wrapper.readString();
    this._furnitureClassName = wrapper.readString();
  }
  get recipeCode() {
    return this._recipeCode;
  }
  get productCode() {
    return this._productCode;
  }
  get furnitureClassName() {
    return this._furnitureClassName;
  }
};
