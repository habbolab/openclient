var AvatarEffectAddedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AvatarEffectAddedMessageEvent");
  }
  constructor(e) {
    super(e, AvatarEffectAddedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
