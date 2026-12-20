var WiredFurniTriggerMessageParser = class {
  static {
    __name(this, "WiredFurniTriggerMessageParser");
  }
  _def = null;
  flush() {
    this._def = null;
    return true;
  }
  parse(wrapper) {
    this._def = new TriggerDefinition(wrapper);
    return true;
  }
  get def() {
    return this._def;
  }
};
