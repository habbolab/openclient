var ProductData = class {
  constructor(e, t, r = "") {
    this._type = e;
    this._name = t;
    this._description = r;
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
