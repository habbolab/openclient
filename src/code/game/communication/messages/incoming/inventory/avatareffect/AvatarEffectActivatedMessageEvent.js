var AvatarEffectActivatedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AvatarEffectActivatedMessageEvent");
  }
  constructor(callback) {
    super(callback, AvatarEffectActivatedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
