var AvatarEffectAddedMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AvatarEffectAddedMessageEvent");
  }
  constructor(callback) {
    super(callback, AvatarEffectAddedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
