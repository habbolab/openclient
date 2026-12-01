var WiredFurniAddonMessageParser = class {
  static {
    __name(this, "WiredFurniAddonMessageParser");
  }
  _def = null;
  flush() {
    this._def = null;
    return true;
  }
  parse(e) {
    this._def = new AddonDefinition(e);
    return true;
  }
  get def() {
    return this._def;
  }
};
