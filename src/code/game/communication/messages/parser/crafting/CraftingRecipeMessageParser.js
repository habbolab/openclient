var CraftingRecipeMessageParser = class {
  static {
    __name(this, "CraftingRecipeMessageParser");
  }
  _ingredients = [];
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._ingredients.push(new OutgoingIngredient(e));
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
