var CraftingRecipeMessageParser = class {
  static {
    __name(this, "CraftingRecipeMessageParser");
  }
  _ingredients = [];
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._ingredients.push(new OutgoingIngredient(wrapper));
    return true;
  }
  flush() {
    this._ingredients = [];
    return true;
  }
  get ingredients() {
    return this._ingredients;
  }
};
