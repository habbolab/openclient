var PerkAllowancesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PerkAllowancesMessageEvent");
  }
  constructor(e) {
    super(e, PerkAllowancesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
