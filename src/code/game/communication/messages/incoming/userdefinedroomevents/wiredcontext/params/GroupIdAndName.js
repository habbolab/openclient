var GroupIdAndName = class {
  static {
    __name(this, "GroupIdAndName");
  }
  _id;
  _name;
  constructor(e, t) {
    this._id = e | 0;
    this._name = t == null ? null : String(t);
  }
  get id() {
    return this._id;
  }
  get name() {
    return this._name;
  }
};
