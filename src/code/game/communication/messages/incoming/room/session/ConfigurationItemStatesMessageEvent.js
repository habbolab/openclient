var ConfigurationItemStatesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ConfigurationItemStatesMessageEvent");
  }
  constructor(e) {
    super(e, ConfigurationItemStatesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
