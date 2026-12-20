var UpgradeChestResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UpgradeChestResultMessageEvent");
  }
  constructor(callback) {
    super(callback, UpgradeChestResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
