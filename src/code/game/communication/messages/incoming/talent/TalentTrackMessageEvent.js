var TalentTrackMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "TalentTrackMessageEvent");
  }
  constructor(callback) {
    super(callback, TalentTrackMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
