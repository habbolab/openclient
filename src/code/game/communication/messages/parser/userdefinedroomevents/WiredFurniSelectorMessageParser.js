var WiredFurniSelectorMessageParser = class {
  static {
    __name(this, "WiredFurniSelectorMessageParser");
  }
  _def = null;
  flush() {
    this._def = null;
    return true;
  }
  parse(wrapper) {
    this._def = new SelectorDefinition(wrapper);
    return true;
  }
  get def() {
    return this._def;
  }
};
