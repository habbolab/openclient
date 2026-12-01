var AvatarEffectExpiredMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AvatarEffectExpiredMessageEvent");
  }
  constructor(e) {
    super(e, AvatarEffectExpiredMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
