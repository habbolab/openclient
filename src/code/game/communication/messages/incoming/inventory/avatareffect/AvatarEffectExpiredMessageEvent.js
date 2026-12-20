var AvatarEffectExpiredMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AvatarEffectExpiredMessageEvent");
  }
  constructor(callback) {
    super(callback, AvatarEffectExpiredMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
