var WiredPermissionsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredPermissionsEvent");
  }
  constructor(callback) {
    super(callback, WiredPermissionsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
