var WiredFurniSelectorMessageParser = class {
  static {
    __name(this, "WiredFurniSelectorMessageParser");
  }
  _def = null;
  flush() {
    this._def = null;
    return true;
  }
  parse(e) {
    this._def = new SelectorDefinition(e);
    return true;
  }
  get def() {
    return this._def;
  }
};
