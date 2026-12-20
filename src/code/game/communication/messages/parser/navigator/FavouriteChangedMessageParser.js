var FavouriteChangedMessageParser = class {
  static {
    __name(this, "FavouriteChangedMessageParser");
  }
  _flatId = 0;
  _added = false;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._flatId = wrapper.readInteger();
    this._added = wrapper.readBoolean();
    return true;
  }
  get flatId() {
    return this._flatId;
  }
  get added() {
    return this._added;
  }
};
