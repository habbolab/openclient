var UpgradeChestResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UpgradeChestResultMessageEvent");
  }
  constructor(e) {
    super(e, UpgradeChestResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
