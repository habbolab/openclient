var AvatarEffectSelectedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AvatarEffectSelectedMessageEvent");
  }
  constructor(callback) {
    super(callback, AvatarEffectSelectedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
