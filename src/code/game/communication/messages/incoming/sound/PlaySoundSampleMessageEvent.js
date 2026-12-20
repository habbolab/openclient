var PlaySoundSampleMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PlaySoundSampleMessageEvent");
  }
  constructor(callback) {
    super(callback, PlaySoundSampleMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: PlaySoundSampleMessageParser });
  }
};
