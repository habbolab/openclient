var FurniSlotItem = class {
  static {
    __name(this, "FurniSlotItem");
  }
  _id = 0;
  _category;
  _typeId;
  _xxxExtra;
  constructor(e, t, r = 0, a = null) {
    this._id = e;
    this._category = t;
    this._typeId = r;
    this._xxxExtra = a;
  }
  get id() {
    return this._id;
  }
  set id(e) {
    this._id = e;
  }
  get category() {
    return this._category;
  }
  get typeId() {
    return this._typeId;
  }
  get xxxExtra() {
    return this._xxxExtra;
  }
};
