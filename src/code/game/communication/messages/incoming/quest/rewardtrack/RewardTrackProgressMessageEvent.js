var RewardTrackProgressMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RewardTrackProgressMessageEvent");
  }
  constructor(callback) {
    super(callback, RewardTrackProgressMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
