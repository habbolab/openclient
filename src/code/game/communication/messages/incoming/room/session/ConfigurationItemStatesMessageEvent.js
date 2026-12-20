var ConfigurationItemStatesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ConfigurationItemStatesMessageEvent");
  }
  constructor(callback) {
    super(callback, ConfigurationItemStatesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
