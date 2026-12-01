var AvatarEffectActivatedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AvatarEffectActivatedMessageEvent");
  }
  constructor(e) {
    super(e, AvatarEffectActivatedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
