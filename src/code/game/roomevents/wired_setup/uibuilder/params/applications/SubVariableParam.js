var SubVariableParam = class {
  constructor(e, t, r = false) {
    this._id = e;
    this._name = t;
    this._hasExtraText = r;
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
