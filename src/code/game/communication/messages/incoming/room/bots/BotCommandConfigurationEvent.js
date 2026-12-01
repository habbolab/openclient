var BotCommandConfigurationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BotCommandConfigurationEvent");
  }
  constructor(e) {
    super(e, BotCommandConfigurationParser);
  }
  getParser() {
    return this._parser;
  }
};
