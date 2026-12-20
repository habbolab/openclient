var TalentTrackLevelMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TalentTrackLevelMessageEvent");
  }
  constructor(callback) {
    super(callback, TalentTrackLevelMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
