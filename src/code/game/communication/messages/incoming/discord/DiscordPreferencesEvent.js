var DiscordPreferencesEvent = class extends CoreMessageEvent {
  static {
    __name(this, "DiscordPreferencesEvent");
  }
  constructor(callback) {
    super(callback, DiscordPreferencesParser);
  }
  get preferences() {
    return this._parser.preferences;
  }
  getParser() {
    return this._parser;
  }
};
