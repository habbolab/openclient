var AvatarEffectMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AvatarEffectMessageEvent");
  }
  constructor(callback) {
    super(callback, AvatarEffectMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
