var ModeratorToolPreferencesEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ModeratorToolPreferencesEvent");
  }
  constructor(callback) {
    super(callback, ModeratorToolPreferencesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
