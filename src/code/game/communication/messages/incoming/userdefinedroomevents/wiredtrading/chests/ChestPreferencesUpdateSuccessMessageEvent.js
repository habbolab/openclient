var ChestPreferencesUpdateSuccessMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ChestPreferencesUpdateSuccessMessageEvent");
  }
  constructor(e) {
    super(e, ChestPreferencesUpdateSuccessMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
