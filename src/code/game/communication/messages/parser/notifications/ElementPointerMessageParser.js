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
  parse(e) {
    this._key = e.readString();
    return true;
  }
};
