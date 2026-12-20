var BonusRareInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "BonusRareInfoMessageEvent");
  }
  constructor(callback) {
    super(callback, BonusRareInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
