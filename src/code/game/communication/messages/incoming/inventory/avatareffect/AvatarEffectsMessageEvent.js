var AvatarEffectsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AvatarEffectsMessageEvent");
  }
  constructor(e) {
    super(e, AvatarEffectsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
