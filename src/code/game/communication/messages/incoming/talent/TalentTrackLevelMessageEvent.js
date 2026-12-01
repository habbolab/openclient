var TalentTrackLevelMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TalentTrackLevelMessageEvent");
  }
  constructor(e) {
    super(e, TalentTrackLevelMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
