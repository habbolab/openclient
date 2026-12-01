var AvatarEffectMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AvatarEffectMessageEvent");
  }
  constructor(e) {
    super(e, AvatarEffectMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
