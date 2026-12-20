var WiredLinkOpenMessageParser = class {
  static {
    __name(this, "WiredLinkOpenMessageParser");
  }
  _furniId = 0;
  flush() {
    this._furniId = 0;
    return true;
  }
  parse(wrapper) {
    this._furniId = wrapper.readInteger();
    return true;
  }
  get furniId() {
    return this._furniId;
  }
};
