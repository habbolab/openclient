var PlaySoundSampleMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PlaySoundSampleMessageEvent");
  }
  constructor(e) {
    super(e, PlaySoundSampleMessageParser);
  }
  getParser() {
    return TypeCast.as({ value: this._parser, classType: PlaySoundSampleMessageParser });
  }
};
