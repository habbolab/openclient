var FurniSlotItem = class {
  static {
    __name(this, "FurniSlotItem");
  }
  _id = 0;
  _category;
  _typeId;
  _xxxExtra;
  constructor(e, category, typeId = 0, xxxExtra = null) {
    this._id = e;
    this._category = category;
    this._typeId = typeId;
    this._xxxExtra = xxxExtra;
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
