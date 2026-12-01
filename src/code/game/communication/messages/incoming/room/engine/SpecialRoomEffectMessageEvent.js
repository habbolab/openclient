var SpecialRoomEffectMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SpecialRoomEffectMessageEvent");
  }
  constructor(e) {
    super(e, SpecialRoomEffectMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
