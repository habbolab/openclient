var SpecialRoomEffectMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SpecialRoomEffectMessageEvent");
  }
  constructor(callback) {
    super(callback, SpecialRoomEffectMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
