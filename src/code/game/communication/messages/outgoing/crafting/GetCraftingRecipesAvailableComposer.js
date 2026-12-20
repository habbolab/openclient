var GetCraftingRecipesAvailableComposer = class {
  static {
    __name(this, "GetCraftingRecipesAvailableComposer");
  }
  _array = [];
  constructor(craftingFurniId, ingredients) {
    this._array.push(craftingFurniId);
    this._array.push(ingredients.length);
    for (let ingredient of ingredients) this._array.push(ingredient);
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
