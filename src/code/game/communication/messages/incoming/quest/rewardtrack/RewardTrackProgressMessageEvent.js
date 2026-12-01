var RewardTrackProgressMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RewardTrackProgressMessageEvent");
  }
  constructor(e) {
    super(e, RewardTrackProgressMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
