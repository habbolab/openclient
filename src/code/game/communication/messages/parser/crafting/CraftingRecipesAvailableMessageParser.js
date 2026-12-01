var CraftingRecipesAvailableMessageParser = class {
  static {
    __name(this, "CraftingRecipesAvailableMessageParser");
  }
  _recipeComplete = false;
  _count = 0;
  parse(e) {
    this._count = e.readInteger();
    this._recipeComplete = e.readBoolean();
    return true;
  }
  flush() {
    this._count = 0;
    this._recipeComplete = false;
    return true;
  }
  get count() {
    return this._count;
  }
  get recipeComplete() {
    return this._recipeComplete;
  }
};
