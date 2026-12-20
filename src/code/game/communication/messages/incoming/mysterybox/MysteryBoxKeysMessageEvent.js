var MysteryBoxKeysMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MysteryBoxKeysMessageEvent");
  }
  constructor(callback) {
    super(callback, MysteryBoxKeysMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
