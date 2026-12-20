var WiredFurniAddonMessageParser = class {
  static {
    __name(this, "WiredFurniAddonMessageParser");
  }
  _def = null;
  flush() {
    this._def = null;
    return true;
  }
  parse(wrapper) {
    this._def = new AddonDefinition(wrapper);
    return true;
  }
  get def() {
    return this._def;
  }
};
