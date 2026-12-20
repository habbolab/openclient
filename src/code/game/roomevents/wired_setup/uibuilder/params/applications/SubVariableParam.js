var SubVariableParam = class {
  constructor(e, name, hasExtraText = false) {
    this._id = e;
    this._name = name;
    this._hasExtraText = hasExtraText;
  }
  static {
    __name(this, "SubVariableParam");
  }
  get id() {
    return this._id;
  }
  get name() {
    return this._name;
  }
  get hasExtraText() {
    return this._hasExtraText;
  }
};
