var ModeratorToolPreferencesEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ModeratorToolPreferencesEvent");
  }
  constructor(e) {
    super(e, ModeratorToolPreferencesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
