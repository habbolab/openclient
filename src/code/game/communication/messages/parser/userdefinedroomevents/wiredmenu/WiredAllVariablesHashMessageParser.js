var WiredAllVariablesHashMessageParser = class {
  static {
    __name(this, "WiredAllVariablesHashMessageParser");
  }
  _hash = 0;
  flush() {
    this._hash = 0;
    return true;
  }
  parse(wrapper) {
    this._hash = wrapper.readInteger();
    return true;
  }
  get allVariablesHash() {
    return this._hash;
  }
};
