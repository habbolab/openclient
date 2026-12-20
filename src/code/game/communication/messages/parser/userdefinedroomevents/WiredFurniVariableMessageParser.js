var WiredFurniVariableMessageParser = class {
  static {
    __name(this, "WiredFurniVariableMessageParser");
  }
  _def = null;
  flush() {
    this._def = null;
    return true;
  }
  parse(wrapper) {
    this._def = new VariableDefinition(wrapper);
    return true;
  }
  get def() {
    return this._def;
  }
};
