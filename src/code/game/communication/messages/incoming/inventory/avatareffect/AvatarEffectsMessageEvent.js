var AvatarEffectsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AvatarEffectsMessageEvent");
  }
  constructor(callback) {
    super(callback, AvatarEffectsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
