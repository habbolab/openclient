var WiredFurniActionMessageParser = class {
  static {
    __name(this, "WiredFurniActionMessageParser");
  }
  _def = null;
  flush() {
    this._def = null;
    return true;
  }
  parse(e) {
    this._def = new ActionDefinition(e);
    return true;
  }
  get def() {
    return this._def;
  }
};
