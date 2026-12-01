var WiredPermissionsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredPermissionsEvent");
  }
  constructor(e) {
    super(e, WiredPermissionsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
