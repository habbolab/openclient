var PerkAllowancesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PerkAllowancesMessageEvent");
  }
  constructor(callback) {
    super(callback, PerkAllowancesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
