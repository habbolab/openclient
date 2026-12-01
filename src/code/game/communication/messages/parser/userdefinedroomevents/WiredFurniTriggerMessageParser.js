var WiredFurniTriggerMessageParser = class {
  static {
    __name(this, "WiredFurniTriggerMessageParser");
  }
  _def = null;
  flush() {
    this._def = null;
    return true;
  }
  parse(e) {
    this._def = new TriggerDefinition(e);
    return true;
  }
  get def() {
    return this._def;
  }
};
