var OutgoingIngredient = class {
  static {
    __name(this, "OutgoingIngredient");
  }
  _count;
  _furnitureClassName;
  constructor(e) {
    this._count = e.readInteger();
    this._furnitureClassName = e.readString();
  }
  get count() {
    return this._count;
  }
  get furnitureClassName() {
    return this._furnitureClassName;
  }
};
