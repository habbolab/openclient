var FurnitureProductItem = class {
  static {
    __name(this, "FurnitureProductItem");
  }
  _recipeCode;
  _productCode;
  _furnitureClassName;
  constructor(e) {
    this._recipeCode = e.readString();
    this._productCode = e.readString();
    this._furnitureClassName = e.readString();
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
