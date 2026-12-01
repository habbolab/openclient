var WiredClickSettingsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredClickSettingsMessageEvent");
  }
  constructor(e) {
    super(e, WiredClickSettingsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
