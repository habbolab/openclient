var CraftableProductsMessageParser = class {
  static {
    __name(this, "CraftableProductsMessageParser");
  }
  _recipeProductItems = [];
  _usableInventoryFurniClasses = [];
  flush() {
    this._recipeProductItems = [];
    this._usableInventoryFurniClasses = [];
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._recipeProductItems.push(new FurnitureProductItem(e));
    t = e.readInteger();
    for (let r = 0; r < t; r++) this._usableInventoryFurniClasses.push(e.readString());
    return true;
  }
  get recipeProductItems() {
    return this._recipeProductItems;
  }
  get usableInventoryFurniClasses() {
    return this._usableInventoryFurniClasses;
  }
  hasData() {
    return this._recipeProductItems.length > 0 || this._usableInventoryFurniClasses.length > 0;
  }
};
