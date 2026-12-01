var EventCategory = class {
  static {
    __name(this, "EventCategory");
  }
  _categoryId;
  _categoryName;
  _visible;
  constructor(e) {
    this._categoryId = e.readInteger();
    this._categoryName = e.readString();
    this._visible = e.readBoolean();
  }
  get categoryId() {
    return this._categoryId;
  }
  get categoryName() {
    return this._categoryName;
  }
  get visible() {
    return this._visible;
  }
};
