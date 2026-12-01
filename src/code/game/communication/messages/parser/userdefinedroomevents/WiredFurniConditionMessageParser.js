var WiredFurniConditionMessageParser = class {
  static {
    __name(this, "WiredFurniConditionMessageParser");
  }
  _def = null;
  flush() {
    this._def = null;
    return true;
  }
  parse(e) {
    this._def = new ConditionDefinition(e);
    return true;
  }
  get def() {
    return this._def;
  }
};
