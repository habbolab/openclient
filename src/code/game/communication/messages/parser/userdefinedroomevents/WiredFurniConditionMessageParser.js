var WiredFurniConditionMessageParser = class {
  static {
    __name(this, "WiredFurniConditionMessageParser");
  }
  _def = null;
  flush() {
    this._def = null;
    return true;
  }
  parse(wrapper) {
    this._def = new ConditionDefinition(wrapper);
    return true;
  }
  get def() {
    return this._def;
  }
};
