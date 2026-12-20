var WiredFurniActionMessageParser = class {
  static {
    __name(this, "WiredFurniActionMessageParser");
  }
  _def = null;
  flush() {
    this._def = null;
    return true;
  }
  parse(wrapper) {
    this._def = new ActionDefinition(wrapper);
    return true;
  }
  get def() {
    return this._def;
  }
};
