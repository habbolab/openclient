var BonusRareInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BonusRareInfoMessageEvent");
  }
  constructor(e) {
    super(e, BonusRareInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
