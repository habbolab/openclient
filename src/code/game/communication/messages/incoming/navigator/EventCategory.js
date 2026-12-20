var EventCategory = class {
  static {
    __name(this, "EventCategory");
  }
  _categoryId;
  _categoryName;
  _visible;
  constructor(wrapper) {
    this._categoryId = wrapper.readInteger();
    this._categoryName = wrapper.readString();
    this._visible = wrapper.readBoolean();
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
