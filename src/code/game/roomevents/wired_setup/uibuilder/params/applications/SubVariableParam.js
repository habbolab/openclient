var SubVariableParam = class {
  constructor(id, name, hasExtraText = false) {
    this._id = id;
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
