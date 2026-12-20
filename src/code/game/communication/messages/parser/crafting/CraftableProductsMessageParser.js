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
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._recipeProductItems.push(new FurnitureProductItem(wrapper));
    count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._usableInventoryFurniClasses.push(wrapper.readString());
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
