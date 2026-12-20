var NavigatorSettingsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NavigatorSettingsEvent");
  }
  constructor(callback) {
    super(callback, NavigatorSettingsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
