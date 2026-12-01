var TalentTrackMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TalentTrackMessageEvent");
  }
  constructor(e) {
    super(e, TalentTrackMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
