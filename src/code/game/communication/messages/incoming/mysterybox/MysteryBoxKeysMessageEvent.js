var MysteryBoxKeysMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MysteryBoxKeysMessageEvent");
  }
  constructor(e) {
    super(e, MysteryBoxKeysMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
