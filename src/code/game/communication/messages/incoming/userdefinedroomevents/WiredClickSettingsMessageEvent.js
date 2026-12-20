var WiredClickSettingsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredClickSettingsMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredClickSettingsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
