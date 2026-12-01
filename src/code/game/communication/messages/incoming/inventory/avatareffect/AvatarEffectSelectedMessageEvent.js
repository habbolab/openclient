var AvatarEffectSelectedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AvatarEffectSelectedMessageEvent");
  }
  constructor(e) {
    super(e, AvatarEffectSelectedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
