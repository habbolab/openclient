var ChestPreferencesUpdateSuccessMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ChestPreferencesUpdateSuccessMessageEvent");
  }
  constructor(callback) {
    super(callback, ChestPreferencesUpdateSuccessMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
