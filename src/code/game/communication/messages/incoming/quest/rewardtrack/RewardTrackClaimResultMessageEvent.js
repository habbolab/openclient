var RewardTrackClaimResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RewardTrackClaimResultMessageEvent");
  }
  constructor(e) {
    super(e, RewardTrackClaimResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
