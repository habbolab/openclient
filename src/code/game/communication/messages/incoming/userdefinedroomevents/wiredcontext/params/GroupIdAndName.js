var GroupIdAndName = class {
  static {
    __name(this, "GroupIdAndName");
  }
  _id;
  _name;
  constructor(id, name) {
    this._id = id | 0;
    this._name = name == null ? null : String(name);
  }
  get id() {
    return this._id;
  }
  get name() {
    return this._name;
  }
};
