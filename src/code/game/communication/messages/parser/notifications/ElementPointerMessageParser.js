var ElementPointerMessageParser = class {
  static {
    __name(this, "ElementPointerMessageParser");
  }
  _key = "";
  get key() {
    return this._key;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._key = wrapper.readString();
    return true;
  }
};
