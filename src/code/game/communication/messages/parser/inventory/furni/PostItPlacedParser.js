var PostItPlacedParser = class {
  static {
    __name(this, "PostItPlacedParser");
  }
  _id = 0;
  _itemsLeft = 0;
  parse(e) {
    this._id = e.readInteger();
    this._itemsLeft = e.readInteger();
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
