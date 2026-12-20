var ProductData = class {
  constructor(type, name, description = "") {
    this._type = type;
    this._name = name;
    this._description = description;
  }
  static {
    __name(this, "ProductData");
  }
  get type() {
    return this._type;
  }
  get name() {
    return this._name;
  }
  get description() {
    return this._description;
  }
};
