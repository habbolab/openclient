var RewardTracksMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RewardTracksMessageEvent");
  }
  constructor(e) {
    super(e, RewardTracksMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
