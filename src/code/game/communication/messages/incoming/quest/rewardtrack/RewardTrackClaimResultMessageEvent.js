var RewardTrackClaimResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RewardTrackClaimResultMessageEvent");
  }
  constructor(callback) {
    super(callback, RewardTrackClaimResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
