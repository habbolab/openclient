var PostItPlacedParser = class {
  static {
    __name(this, "PostItPlacedParser");
  }
  _id = 0;
  _itemsLeft = 0;
  parse(wrapper) {
    this._id = wrapper.readInteger();
    this._itemsLeft = wrapper.readInteger();
    return true;
  }
  flush() {
    return true;
  }
  get id() {
    return this._id;
  }
  get itemsLeft() {
    return this._itemsLeft;
  }
};
