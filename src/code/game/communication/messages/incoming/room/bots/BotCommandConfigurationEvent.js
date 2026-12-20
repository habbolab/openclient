var BotCommandConfigurationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BotCommandConfigurationEvent");
  }
  constructor(callback) {
    super(callback, BotCommandConfigurationParser);
  }
  getParser() {
    return this._parser;
  }
};
