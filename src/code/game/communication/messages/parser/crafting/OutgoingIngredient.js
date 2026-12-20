var OutgoingIngredient = class {
  static {
    __name(this, "OutgoingIngredient");
  }
  _count;
  _furnitureClassName;
  constructor(wrapper) {
    this._count = wrapper.readInteger();
    this._furnitureClassName = wrapper.readString();
  }
  get count() {
    return this._count;
  }
  get furnitureClassName() {
    return this._furnitureClassName;
  }
};
