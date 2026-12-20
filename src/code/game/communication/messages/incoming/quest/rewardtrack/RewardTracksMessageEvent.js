var RewardTracksMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RewardTracksMessageEvent");
  }
  constructor(callback) {
    super(callback, RewardTracksMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
