var CraftSecretComposer = class {
  static {
    __name(this, "CraftSecretComposer");
  }
  _array = [];
  constructor(craftingFurniId, selectedIngredients) {
    this._array.push(craftingFurniId);
    this._array.push(selectedIngredients.length);
    for (let ingredient of selectedIngredients) this._array.push(ingredient);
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
