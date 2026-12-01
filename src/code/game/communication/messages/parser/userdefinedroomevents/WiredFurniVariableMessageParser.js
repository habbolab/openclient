var WiredFurniVariableMessageParser = class {
  static {
    __name(this, "WiredFurniVariableMessageParser");
  }
  _def = null;
  flush() {
    this._def = null;
    return true;
  }
  parse(e) {
    this._def = new VariableDefinition(e);
    return true;
  }
  get def() {
    return this._def;
  }
};
