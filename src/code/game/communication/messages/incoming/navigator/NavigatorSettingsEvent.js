var NavigatorSettingsEvent = class extends CoreMessageEvent {
  static {
    __name(this, "NavigatorSettingsEvent");
  }
  constructor(e) {
    super(e, NavigatorSettingsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
